"""
Azure Function for deleting a single post by ID.

This endpoint deletes a specific post by its unique ID.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import PostContainerProxy, PostLikesContainerProxy, CommentsContainerProxy, CommentLikesContainerProxy, PostBookmarksContainerProxy

from lib.creds import get_secret
from shared_code.helper_functions import Relation, getFromTableByFilter
bp = func.Blueprint()


def delete_post_data(id: str, idType: str, container_name: str, container: any) -> list[str]:
    """Delete data for a post."""
    try:
        logging.info("Deleting post data fr...")
        query_dict = {
            idType: (Relation.EQ, id)
        }
        result = getFromTableByFilter(container_name, query_dict)
        ids = []
        for data in result:
            logging.info(f"Item: {data}")
            container.delete_item(item=data, partition_key=data["username"])
            ids.append(data["id"])
        logging.info(ids)
        return ids
    except Exception as e:
        logging.warning(f"Failed to delete data for object {id}: {e}")
        return []
    
def delete_post_likes(id: str):
    logging.info(f"Deleting likes for post with id: {id}")
    return delete_post_data(id, "postId", get_secret("PostLikesContainerName", "postLikes"), PostLikesContainerProxy) if id is not None else None

def delete_post_bookmarks(id: str):
    logging.info(f"Deleting likes for post with id: {id}")
    return delete_post_data(id, "postId", get_secret("PostBookmarksContainerName", "postBookmarks"), PostBookmarksContainerProxy) if id is not None else None


def delete_post_comments(id: str):
    return delete_post_data(id, "postId", get_secret("CommentsContainerName", "comments"), CommentsContainerProxy) if id is None else []

def delete_comment_likes(ids: list[str]):
    for id in ids:
        delete_post_data(id, "commentId", get_secret("CommentLikesContainerName", "commentLikes"), CommentLikesContainerProxy)

@bp.route(
    route="post/delete",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def delete_post(req: func.HttpRequest) -> func.HttpResponse:
    """
    Delete a single post by its ID.

    Query Parameters:
        postId: str (required) - The post ID to delete

    Returns:
        HTTP 200: {result: true, msg: "OK", body: post_object}
        HTTP 400: {result: false, msg: error_message}
        HTTP 404: {result: false, msg: "Post not found"}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get postId from query parameters
        req_body = req.get_json()
        post_id = req_body.get("postId")
        username = req_body.get("username")
        if not post_id:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'postId' query parameter"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query Cosmos DB for the specific post

        logging.info(f"Fetching post with ID: {post_id} and username {username}")
        query_dict = {
            "username": (Relation.EQ, username),
            "id": (Relation.EQ, post_id)
        }
        container_name = get_secret("PostContainerName", "posts")
        logging.info(f"Container name: {container_name}")
        posts = getFromTableByFilter(container_name, query_dict)
        logging.info(posts)
        if len(posts) == 0:
            logging.info(f"Post not found with ID: {post_id}")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Post not found"}),
                mimetype="application/json",
                status_code=404,
            )

        # Delete like and comment entries associated with this post
        post = posts[0]
        logging.info(post)
        delete_post_likes(post.get("id"))
        delete_post_bookmarks(post.get("id"))
        ids = delete_post_comments(post.get("id"))
        delete_comment_likes(ids)
        PostContainerProxy.delete_item(item=post, partition_key=post["username"])
        logging.info(f"Successfully deleted post with ID: {post_id}")

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK"}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error deleting post: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )