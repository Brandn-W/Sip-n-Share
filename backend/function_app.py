import datetime
import json
import logging

import azure.functions as func
from shared_code.helper_functions import *
from shared_code.shared_definitions import *

app = func.FunctionApp()


@app.route(
    route="user/register",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def register(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_dict = req.get_json()
        username = req_dict.get("username")
        password = req_dict.get("password")
        uniqueUsername = hasUniqueUsername(username)
        if uniqueUsername and valid_details(username, password):
            initialUserBody = createUserBody(username, password)
            UserContainerProxy.create_item(
                body=initialUserBody, enable_automatic_id_generation=True
            )
            logging.info("Successfully registered.")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK", "body": initialUserBody}),
                mimetype="application/json",
            )
        elif not uniqueUsername:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Username already exists"}),
                mimetype="application/json",
            )
        else:
            logging.info("Registration error.")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Regitration Error"}),
                mimetype="application/json",
            )
    except InvalidUsernameError:
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "Username less than 5 characters or more than 12 characters",
                }
            ),
            mimetype="application/json",
        )
    except InvalidPasswordError:
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "Password less than 8 characters or more than 12 characters",
                }
            ),
            mimetype="application/json",
        )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


@app.route(
    route="user/login",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def login(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_dict = req.get_json()
        username = req_dict.get("username")
        password = req_dict.get("password")
        query_dict = {
            "username": (Relation.EQ, username),
            "password": (Relation.EQ, password),
        }
        query_results_all = getFromTableByFilter(
            os.environ["UserContainerName"], query_dict
        )
        if len(query_results_all) == 1:
            logging.info("Successfully logged in.")
            user = query_results_all[0]
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK", "body": user}),
                mimetype="application/json",
            )
        else:
            logging.info("Login error.")
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Username or password incorrect"}
                ),
                mimetype="application/json",
            )
    except Exception as e:
        logging.info("oopsie")
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


@app.route(
    route="user/update",
    methods=[func.HttpMethod.PUT],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def update(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body: dict[str, str] = req.get_json()
        logging.info(req.get_json())
        username = req_body.get("username")
        displayName = req_body.get("displayName")
        bio = req_body.get("bio")
        avatar = req_body.get("avatar")
        query_dict = {"username": (Relation.EQ, username)}
        query_results_all = getFromTableByFilter(
            os.environ["UserContainerName"], query_dict
        )
        if len(query_results_all) == 1:
            user = query_results_all[0]
            if displayName is not None and len(displayName) > 0:
                user["displayName"] = displayName
            if bio is not None and len(bio) > 0:
                user["bio"] = bio
            if avatar is not None and len(avatar) > 0:
                user["avatar"] = avatar
            logging.info(user)
            UserContainerProxy.upsert_item(body=user)
            logging.info("update successful")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK"}),
                mimetype="application/json",
            )
        elif len(query_results_all) == 0:
            logging.info("Nonexistent user!")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "User does not exist"}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )


# does not handle media JSON yet.
@app.route(
    route="post/create",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def create(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        if not (20 <= len(req_body["text"]) < 50000):
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Post less than 20 characters or more than 50000 characters",
                    }
                ),
                mimetype="application/json",
            )
        strings = req_body["text"].split()
        if not len(strings) < 1000:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Post over the word limit (1000)"}
                ),
                mimetype="application/json",
            )
        response = translate_text(req_body["text"])
        logging.info(response.json())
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
            post_json = createPostBody(req_body["username"], translations)
            PostContainerProxy.create_item(
                body=post_json, enable_automatic_id_generation=True
            )
            logging.info("post insertion successful.")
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


def createComment(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        if not (20 <= len(req_body["text"]) < 50000):
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Prompt less than 20 characters or more than 120 characters",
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


@app.route(
    route="post/comment",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def createPostComment(req: func.HttpRequest) -> func.HttpResponse:
    return createComment(req)


@app.route(
    route="comment/reply",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def createCommentReply(req: func.HttpRequest) -> func.HttpResponse:
    return createComment(req)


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
        elif commentToLike is not None:
            proxy = CommentLikesContainerProxy
            liked = commentToLike
            liking = "comment"
        # For the non-null of the two, select its container proxy
        usernameExists = not hasUniqueUsername(req_body["username"])
        if usernameExists:
            like_json = createLikeBody(liked, req_body["username"], liking)
            proxy.create_item(body=like_json, enable_automatic_id_generation=True)
            logging.info(f"{liking} upvoting successful.")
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


@app.route(
    route="post/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvotePost(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)


@app.route(
    route="comment/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvoteComment(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)


@app.function_name(name="welcome")
@app.cosmos_db_trigger(
    arg_name="documents",
    container_name=os.environ["UserContainerName"],
    database_name=os.environ["DatabaseName"],
    connection="AzureCosmosDBConnectionString",
    create_lease_container_if_not_exists=True,
    lease_container_name="leases",
)
def welcome(documents: func.DocumentList) -> None:
    logging.info("Python CosmosDB triggered.")
