import datetime
import json
import logging
from enum import Enum

import azure.functions as func
import requests
from azure.ai.contentsafety import ContentSafetyClient
from azure.ai.contentsafety.models import AnalyzeTextOptions, TextCategory
from azure.core.credentials import AzureKeyCredential
from azure.core.exceptions import HttpResponseError

from lib.cosmos import (
    CommentLikesContainerProxy,
    CommentsContainerProxy,
    FollowsContainerProxy,
    PostBookmarksContainerProxy,
    PostContainerProxy,
    PostLikesContainerProxy,
    TasteProfilesContainerProxy,
    UserContainerProxy,
)
from lib.creds import get_secret
from lib.errors import InvalidPasswordError, InvalidUsernameError
from lib.translation import supported_languages, translation_headers, translation_params


class Relation(Enum):
    LT = 1
    LEQ = 2
    EQ = 3
    GT = 4
    GEQ = 5
    NEQ = 6


def hasUniqueUsername(username: str) -> bool:
    try:
        query_dict = {"username": (Relation.EQ, username)}
        query_results_all = getFromTableByFilter(
            get_secret("UserContainerName", "users"), query_dict
        )
        logging.info(query_results_all)
        return len(query_results_all) == 0
    except Exception as e:
        logging.info("Something went wrong.")
        logging.error(e)
        return False


def promptExists(prompts: dict) -> bool:
    try:
        query_dict = {"texts": (Relation.EQ, prompts)}
        query_results_all = getFromTableByFilter(
            get_secret("PostContainerName", "posts"), query_dict
        )
        logging.info(query_results_all)
        return len(query_results_all) > 0
    except Exception as e:
        logging.info("Something went wrong.")
        logging.error(e)
        return False


def getRelationString(relationType: Relation) -> str:
    match relationType:
        case Relation.LT:
            return "<"
        case Relation.LEQ:
            return "<="
        case Relation.EQ:
            return "="
        case Relation.GT:
            return ">"
        case Relation.GEQ:
            return ">="
        case Relation.NEQ:
            return "<>"


def getValueString(value):
    if isinstance(value, str):
        return f'"{value}"'
    else:
        return value


def buildQuery(table: str, query_filter: dict) -> str:
    query = f"SELECT * FROM {table} t"
    logging.info(query_filter)
    logging.info(len(query_filter))
    if len(query_filter) > 0:
        query += " WHERE "
        for param in query_filter.keys():
            query += f" t.{param} {getRelationString(query_filter[param][0])} {getValueString(query_filter[param][1])}"
            query += " AND "
    query = query.removesuffix(" AND ")
    logging.info(query)
    return query


def getProxy(table: str):
    if table == get_secret("PostContainerName", "posts"):
        return PostContainerProxy
    if table == get_secret("UserContainerName", "users"):
        return UserContainerProxy
    if table == get_secret("CommentsContainerName", "comments"):
        return CommentsContainerProxy
    if table == get_secret("CommentLikesContainerName", "commentLiks"):
        return CommentLikesContainerProxy
    if table == get_secret("PostLikesContainerName", "postLikes"):
        return PostLikesContainerProxy
    if table == get_secret("TasteProfilesContainerName", "tasteProfiles"):
        return TasteProfilesContainerProxy
    if table == get_secret("PostBookmarksContainerName", "postBookmarks"):
        return PostBookmarksContainerProxy


def getFromTableByFilter(table: str, query_filter: dict):
    try:
        query_results_all = []
        containerProxy = getProxy(table)
        logging.info(f"container: {containerProxy}")
        for queried_item in containerProxy.query_items(
            query=buildQuery(table, query_filter),
            enable_cross_partition_query=True,
        ):
            # logging.info(json.dumps(queried_item, indent=True))
            query_results_all.append(json.loads(json.dumps(queried_item, indent=True)))
        return query_results_all
    except Exception as e:
        logging.warning(e)
        return []


def getGeneralQuery(query: str):
    query_results_all = []
    logging.info(query)
    for queried_item in PostContainerProxy.query_items(
        query=query,
        enable_cross_partition_query=True,
    ):
        print(json.dumps(queried_item, indent=True))
        query_results_all.append(json.loads(json.dumps(queried_item, indent=True)))
    return query_results_all


def format_translations(text, detectedLanguage, translations):
    formatted_translations = []
    for translation in translations:
        if translation["to"] != detectedLanguage["language"]:
            formatted_translations.append(
                {"language": translation["to"], "text": translation["text"]}
            )
        else:
            formatted_translations.append({"language": translation["to"], "text": text})
    return formatted_translations


def remove_duplicates(xs: list):
    seen = dict()
    y = []
    for x in xs:
        if not seen.get(x):
            seen[x] = True
            y.append(x)
    return y


def unsupported_language(translation: dict) -> bool:
    return (
        translation["score"] < 0.2 or translation["language"] not in supported_languages
    )


def getModerationInfo(prompt):
    key = get_secret("ContentSafetyKey", "content-safety-key")
    endpoint = get_secret("ContentSafetyEndpoint", "content-safety-endpoint")
    client = ContentSafetyClient(endpoint, AzureKeyCredential(key))
    logging.info(f"all texts: {prompt['texts']}")
    prompt_text = prompt["texts"][0]["text"]  # moderating only English text. Yay!
    logging.info(f"moderating text: {prompt_text}")
    request = AnalyzeTextOptions(text=prompt_text)
    # Analyze text
    try:
        response = client.analyze_text(request)
    except HttpResponseError as e:
        logging.error(f"Text analysis failed. {e}")
        raise
    except Exception as e:
        logging.error(f"Some error occured. {e}")
        raise

    logging.info(f"response: {response}")

    for responseCategory in response.categories_analysis:
        match responseCategory.category:
            case TextCategory.HATE:
                hate_result = responseCategory
            case TextCategory.SELF_HARM:
                self_harm_result = responseCategory
            case TextCategory.SEXUAL:
                sexual_result = responseCategory
            case TextCategory.VIOLENCE:
                violence_result = responseCategory

    avg = (
        violence_result.severity
        + sexual_result.severity
        + self_harm_result.severity
        + hate_result.severity
    ) / 4
    logging.info(f"avg: {avg}")
    return (avg > 2, avg)


def getSQLArrayString(xs: str) -> str:
    logging.info(xs)
    # xs = xs.split(",")
    final = "["
    for x in xs:
        final += f'"{x}"'
        final += ","
    final = final.removesuffix(",")
    final += "]"
    return final


def translate_text(text: str):
    body = [{"text": text}]
    logging.info(f"[translate text] params: {translation_params}")
    logging.info(f"[translate text] headers: {translation_headers}")
    logging.info(f"[translate text] body: {body}")
    return requests.post(
        get_secret("TranslationEndpoint", "translation-endpoint"),
        params=translation_params,
        headers=translation_headers,
        json=body,
    )


def valid_details(username, password):
    if not (5 <= len(username) < 13):
        raise InvalidUsernameError()

    if not (8 <= len(password) < 13):
        raise InvalidPasswordError()

    return True


def createUserBody(username: str, password: str):
    body = {
        "username": username,
        "password": password,
        "displayName": username,
        "bio": "Hey! I am new to SipNShare!",
        "avatarURL": "https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817",
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
    }
    return body


def createPostBody(username: str, translations):
    body = {
        "username": username,
        "texts": translations,
        "mediaJSON": [],
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
    }
    return body


def createCommentBody(username: str, post, repliesTo, translations):
    body = {
        "username": username,
        "texts": translations,
        "postId": post,
        "repliesTo": repliesTo,
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
    }
    return body


def createLikeBody(liked, username, liking):
    body = {
        "username": username,
        f"{liking}Id": liked,
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
    }
    return body


def createTasteProfileBody(
    username: str,
    recipe_id: str,
    recipe_name: str,
    recipe_category: str,
    rating: int,
    notes: str,
    date_tried: str,
    flavor_tags: list,
):
    """
    Create a taste profile document body for Cosmos DB.

    Args:
        username: User's username
        recipe_id: Unique identifier for the recipe
        recipe_name: Name of the drink/recipe
        recipe_category: Category (e.g., "Cocktail", "Mocktail")
        rating: Rating from 1-5 stars
        notes: User's tasting notes
        date_tried: ISO 8601 date string when drink was tried
        flavor_tags: List of flavor descriptors

    Returns:
        Dictionary representing the taste profile document
    """
    body = {
        "username": username,
        "recipeId": recipe_id,
        "recipeName": recipe_name,
        "recipeCategory": recipe_category,
        "rating": rating,
        "notes": notes,
        "dateTried": date_tried,
        "flavorTags": flavor_tags,
        "createdAt": datetime.datetime.now().isoformat(),
    }
    return body


def createComment(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        if not (5 <= len(req_body["text"]) < 50000):
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Prompt less than 20 characters or more than 50000 characters",
                    }
                ),
                mimetype="application/json",
            )
        strings = req_body["text"].split()
        if not len(strings) < 1000:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Prompt over the string limit (1000)"}
                ),
                mimetype="application/json",
            )
        response = translate_text(req_body["text"])
        translation_result = response.json()[0]
        logging.info(translation_result)
        if unsupported_language(translation_result["detectedLanguage"]):
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Unsupported language"}),
                mimetype="application/json",
            )
        logging.info("formatting translations...")
        translations = format_translations(
            req_body["text"],
            translation_result["detectedLanguage"],
            translation_result["translations"],
        )
        usernameExists = not hasUniqueUsername(req_body["username"])
        if usernameExists:
            post_json = createCommentBody(
                req_body["username"],
                req_body["post"],
                req_body["repliesTo"],
                translations,
            )
            CommentsContainerProxy.create_item(
                body=post_json, enable_automatic_id_generation=True
            )
            logging.info("post commenting successful.")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK"}),
                mimetype="application/json",
            )
        else:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Player does not exist"}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


def get_comment_like_count(comment_id: str) -> int:
    """Count the number of likes for a specific comment."""
    try:
        query = f"SELECT VALUE COUNT(1) FROM c WHERE c.commentId = '{comment_id}'"
        result = list(
            CommentLikesContainerProxy.query_items(
                query=query,
                enable_cross_partition_query=True,
            )
        )
        return result[0] if result else 0
    except Exception as e:
        logging.warning(f"Failed to count likes for comment {comment_id}: {e}")
        return 0


def check_user_liked_comment(comment_id: str, username: str) -> bool:
    """Check if a specific user has liked a specific comment."""
    try:
        query = f"SELECT VALUE COUNT(1) FROM c WHERE c.commentId = '{comment_id}' AND c.username = '{username}'"
        result = list(
            CommentLikesContainerProxy.query_items(
                query=query,
                enable_cross_partition_query=True,
            )
        )
        return result[0] > 0 if result else False
    except Exception as e:
        logging.warning(
            f"Failed to check if user {username} liked comment {comment_id}: {e}"
        )
        return False


def getCommentsByPost(req: func.HttpRequest) -> func.HttpResponse:
    try:
        post_id = req.params.get("postId")
        viewer_username = req.params.get("viewerUsername", "")

        if not post_id:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Missing post ID parameter"}),
                mimetype="application/json",
                status_code=400,
            )

        query_dict = {"postId": (Relation.EQ, post_id)}

        comments = getFromTableByFilter(
            get_secret("CommentsContainerName", "comments"), query_dict
        )

        # Add likesCount and isLiked status for each comment
        for comment in comments:
            comment["likesCount"] = get_comment_like_count(comment.get("id"))
            if viewer_username:
                comment["isLiked"] = check_user_liked_comment(
                    comment.get("id"), viewer_username
                )
            else:
                comment["isLiked"] = False

        logging.info(f"Comments for post {post_id}: {json.dumps(comments, indent=2)}")

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": comments}),
            mimetype="application/json",
            status_code=200,
        )
    except Exception as e:
        logging.error(f"Error fetching comments: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )


def like(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        postToLike = req_body.get("postToLike")
        commentToLike = req_body.get("commentToLike")

        # If they are both null, return an error
        # If neither of them are null, return an error
        if (postToLike is None and commentToLike is None) or (
            postToLike is not None and commentToLike is not None
        ):
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Invalid like subject"}),
                mimetype="application/json",
            )
        elif postToLike is not None:
            proxy = PostLikesContainerProxy
            liked = postToLike
            liking = "post"
            container_name = get_secret("PostLikesContainerName", "postLikes")
        elif commentToLike is not None:
            proxy = CommentLikesContainerProxy
            liked = commentToLike
            liking = "comment"
            container_name = get_secret("CommentLikesContainerName", "commentLiks")

        # Verify user exists
        usernameExists = not hasUniqueUsername(req_body["username"])
        if not usernameExists:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Player does not exist"}),
                mimetype="application/json",
            )

        # Check if like already exists (for toggle behavior)
        query_dict = {
            "username": (Relation.EQ, req_body["username"]),
            f"{liking}Id": (Relation.EQ, liked),
        }
        existing_likes = getFromTableByFilter(container_name, query_dict)

        if len(existing_likes) > 0:
            # Unlike - remove the like
            like_id = existing_likes[0]["id"]
            proxy.delete_item(item=like_id, partition_key=req_body["username"])
            logging.info(f"{liking} unliking successful.")
            return func.HttpResponse(
                body=json.dumps(
                    {"result": True, "msg": "Like removed", "liked": False}
                ),
                mimetype="application/json",
            )
        else:
            # Like - create the like
            like_json = createLikeBody(liked, req_body["username"], liking)
            proxy.create_item(body=like_json, enable_automatic_id_generation=True)
            logging.info(f"{liking} upvoting successful.")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "Like added", "liked": True}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


def deleteRepliesRecursive(replies):
    for reply in replies:
        deleteCommentById(reply['id'])
        repliesR = getRepliesById(reply['id'])
        deleteRepliesRecursive(repliesR)


def deleteComment(req):
    try:
        req_body = req.get_json()
        id = req_body.get("id")
        username = req_body.get("username")
        if (id is None or username is None):
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Invalid delete subject"}),
                mimetype="application/json",
                status_code=404,
            )
        query_dict = {
            "id": (Relation.EQ, id),
            "username": (Relation.EQ, username)
        }
        container_name = get_secret("CommentsContainerName", "comments")
        comments = getFromTableByFilter(container_name, query_dict)
        if len(comments) > 0:
            comment = comments[0]
            CommentsContainerProxy.delete_item(item=comment, partition_key = comment['username'])
            replies = getRepliesById(id)
            deleteRepliesRecursive(replies)
        else:
            return func.HttpResponse(
            body=json.dumps({"result": False, "msg": "Bad Request: Either the id or username is invalid."}),
            mimetype="application/json",
            status_code=400,
        )
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK"}),
            mimetype="application/json",
            status_code=200
        )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


def deleteCommentById(id):
    query_dict = {
            "id": (Relation.EQ, id),
        }
    container_name = get_secret("CommentsContainerName", "comments")
    comments = getFromTableByFilter(container_name, query_dict)
    if len(comments) > 0:
        comment = comments[0]
        CommentsContainerProxy.delete_item(item=comment, partition_key = comment['username'])
        deleteCommentLikesByCommentId(comment['id'])
        

def deleteCommentLikesByCommentId(id):
    query_dict = {
            "commentId": (Relation.EQ, id),
        }
    container_name = get_secret("CommentLikesContainerName", "commentLikes")
    commentLikes = getFromTableByFilter(container_name, query_dict)
    if len(commentLikes) > 0:
        like = commentLikes[0]
        CommentsContainerProxy.delete_item(item=like, partition_key = like['username'])

def getRepliesById(id):
    query_dict_2 = {
        "repliesTo" : (Relation.EQ, id)
    }
    container_name = get_secret("CommentsContainerName", "comments")
    replies = getFromTableByFilter(container_name, query_dict_2)
    return replies
    


def createBookmarkBody(postId, username):
    """Create bookmark document structure."""
    body = {
        "username": username,
        "postId": postId,
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
    }
    return body


def toggleBookmark(req: func.HttpRequest) -> func.HttpResponse:
    """Toggle bookmark status for a post."""
    try:
        req_body = req.get_json()
        postId = req_body.get("postId")
        username = req_body.get("username")

        if not postId or not username:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Missing postId or username"}),
                mimetype="application/json",
                status_code=400,
            )

        # Verify user exists
        usernameExists = not hasUniqueUsername(username)
        if not usernameExists:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "User does not exist"}),
                mimetype="application/json",
                status_code=400,
            )

        # Check if bookmark already exists
        query_dict = {
            "username": (Relation.EQ, username),
            "postId": (Relation.EQ, postId),
        }
        existing_bookmarks = getFromTableByFilter(
            get_secret("PostBookmarksContainerName", "postBookmarks"), query_dict
        )

        if len(existing_bookmarks) > 0:
            # Unbookmark - remove it
            bookmark_id = existing_bookmarks[0]["id"]
            PostBookmarksContainerProxy.delete_item(
                item=bookmark_id, partition_key=username
            )
            logging.info(f"Removed bookmark for post {postId} by user {username}")
            return func.HttpResponse(
                body=json.dumps(
                    {"result": True, "msg": "Bookmark removed", "bookmarked": False}
                ),
                mimetype="application/json",
            )
        else:
            # Bookmark - create it
            bookmark_json = createBookmarkBody(postId, username)
            PostBookmarksContainerProxy.create_item(
                body=bookmark_json, enable_automatic_id_generation=True
            )
            logging.info(f"Created bookmark for post {postId} by user {username}")
            return func.HttpResponse(
                body=json.dumps(
                    {"result": True, "msg": "Bookmark added", "bookmarked": True}
                ),
                mimetype="application/json",
            )

    except Exception as e:
        logging.error(f"Error toggling bookmark: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )


def checkUserExist(username: str) -> bool:
    query = f"SELECT * FROM c WHERE c.username = '{username}'"
    results = list(
        UserContainerProxy.query_items(query=query, enable_cross_partition_query=True)
    )
    return len(results) > 0


def checkFollowExist(follower: str, following: str) -> bool:
    query = f"SELECT * FROM c WHERE c.follower = '{follower}' AND c.following = '{following}'"
    results = list(
        FollowsContainerProxy.query_items(
            query=query, enable_cross_partition_query=True
        )
    )
    return len(results) > 0


def createFollowBody(follower: str, following: str) -> dict:
    body = {
        "follower": follower,
        "following": following,
        "createdAt": datetime.datetime.now().isoformat(),
    }
    return body


def followUser(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        loggedInUser = req_body.get("loggedInUser")
        userToFollow = req_body.get("userToFollow")

        if loggedInUser is None or userToFollow is None:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Missing fields in input"}),
                mimetype="application/json",
                status_code=400,
            )

        if not (checkUserExist(loggedInUser) and checkUserExist(userToFollow)):
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "One or both users do not exist"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        if loggedInUser == userToFollow:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "User tried to follow themselves"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        if checkFollowExist(loggedInUser, userToFollow):
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "User already follows the other user"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        follow_json = createFollowBody(loggedInUser, userToFollow)
        FollowsContainerProxy.create_item(
            body=follow_json, enable_automatic_id_generation=True
        )
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "Follow relationship created"}),
            mimetype="application/json",
            status_code=200,
        )
    except Exception as e:
        logging.error(f"Error following user: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )


def unfollowUser(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        loggedInUser = req_body.get("loggedInUser")
        userToUnfollow = req_body.get("userToUnfollow")

        if loggedInUser is None or userToUnfollow is None:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Missing fields in input"}),
                mimetype="application/json",
                status_code=400,
            )

        if not (checkUserExist(loggedInUser) and checkUserExist(userToUnfollow)):
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "One or both users do not exist"}
                ),
                mimetype="application/json",
                status_code=400,
            )
        if not checkFollowExist(loggedInUser, userToUnfollow):
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "User does not follow the other user"}
                ),
                mimetype="application/json",
                status_code=400,
            )
        query = f"SELECT * FROM c WHERE c.follower = '{loggedInUser}' AND c.following = '{userToUnfollow}'"
        results = list(
            FollowsContainerProxy.query_items(
                query=query, enable_cross_partition_query=True
            )
        )
        if len(results) > 0:
            follow_id = results[0]["id"]
            FollowsContainerProxy.delete_item(
                item=follow_id, partition_key=loggedInUser
            )

            logging.info(
                f"User {loggedInUser} successfully unfollowed {userToUnfollow}"
            )

            return func.HttpResponse(
                body=json.dumps(
                    {"result": True, "msg": "Relationship removed from container"}
                ),
                mimetype="application/json",
                status_code=200,
            )
        else:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Follow relationship not found"}
                ),
                mimetype="application/json",
                status_code=400,
            )
    except Exception as e:
        logging.error(f"Error unfollowing user: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )


def getUsers(req: func.HttpRequest) -> func.HttpResponse:
    try:
        search_query = req.params.get("search")
        current_username = req.params.get("username")
        following_set = set()
        if current_username:
            follow_query = (
                f"SELECT c.following FROM c WHERE c.follower = '{current_username}'"
            )
            follow_result = list(
                FollowsContainerProxy.query_items(
                    query=follow_query, enable_cross_partition_query=True
                )
            )
            following_set = {item["following"] for item in follow_result}
        results = []
        # if search query present, finding a specific person
        if search_query:
            query = f"SELECT TOP 20 * FROM c WHERE CONTAINS(LOWER(c.username), '{search_query.lower()}') OR CONTAINS(LOWER(c.displayName), '{search_query.lower()}')"
            results = list(
                UserContainerProxy.query_items(
                    query=query, enable_cross_partition_query=True
                )
            )
        # if no search query, find people user is already following
        elif current_username and len(following_set) > 0:
            usernames = "', '".join(following_set)
            query = f"SELECT * FROM c WHERE c.username IN ('{usernames}')"
            results = list(
                UserContainerProxy.query_items(
                    query=query, enable_cross_partition_query=True
                )
            )
        users_list = []
        # adding a isFollowing tag for results to update the UI button element
        for user in results:
            if user["username"] in following_set:
                user["isFollowing"] = True
            else:
                user["isFollowing"] = False
            users_list.append(user)
        return func.HttpResponse(
            body=json.dumps({"result": True, "users": users_list}),
            mimetype="application/json",
            status_code=200,
        )
    except Exception as e:
        logging.error(f"Error fetching users: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
