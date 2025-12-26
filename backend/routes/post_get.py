"""
Azure Function for retrieving a single post by ID.

This endpoint fetches a specific post by its unique ID.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import PostContainerProxy, PostLikesContainerProxy

bp = func.Blueprint()


def get_post_like_count(post_id: str) -> int:
    """Count the number of likes for a specific post."""
    try:
        query = f"SELECT VALUE COUNT(1) FROM c WHERE c.postId = '{post_id}'"
        result = list(
            PostLikesContainerProxy.query_items(
                query=query,
                enable_cross_partition_query=True,
            )
        )
        return result[0] if result else 0
    except Exception as e:
        logging.warning(f"Failed to count likes for post {post_id}: {e}")
        return 0


def check_user_liked_post(post_id: str, username: str) -> bool:
    """Check if a specific user has liked a specific post."""
    try:
        query = f"SELECT VALUE COUNT(1) FROM c WHERE c.postId = '{post_id}' AND c.username = '{username}'"
        result = list(
            PostLikesContainerProxy.query_items(
                query=query,
                enable_cross_partition_query=True,
            )
        )
        return result[0] > 0 if result else False
    except Exception as e:
        logging.warning(f"Failed to check if user {username} liked post {post_id}: {e}")
        return False


@bp.route(
    route="api/post",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_single_post(req: func.HttpRequest) -> func.HttpResponse:
    """
    Get a single post by its ID.

    Query Parameters:
        postId: str (required) - The post ID to fetch
        username: str (optional) - The username of the viewer to check if they liked the post

    Returns:
        HTTP 200: {result: true, msg: "OK", body: post_object}
        HTTP 400: {result: false, msg: error_message}
        HTTP 404: {result: false, msg: "Post not found"}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get postId from query parameters
        post_id = req.params.get("postId")
        username = req.params.get("username", "")

        if not post_id:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'postId' query parameter"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query Cosmos DB for the specific post
        query = f"SELECT * FROM c WHERE c.id = '{post_id}'"

        logging.info(f"Fetching post with ID: {post_id}")

        posts = []
        for queried_item in PostContainerProxy.query_items(
            query=query,
            enable_cross_partition_query=True,
        ):
            posts.append(json.loads(json.dumps(queried_item)))

        if len(posts) == 0:
            logging.info(f"Post not found with ID: {post_id}")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Post not found"}),
                mimetype="application/json",
                status_code=404,
            )

        # Update like count and isLiked status for the post
        post = posts[0]
        post["likesCount"] = get_post_like_count(post.get("id"))
        if username:
            post["isLiked"] = check_user_liked_post(post.get("id"), username)
        else:
            post["isLiked"] = False

        logging.info(f"Successfully fetched post with ID: {post_id}")

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": post}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error fetching post: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
