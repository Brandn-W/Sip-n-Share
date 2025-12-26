"""
Azure Function for retrieving user posts.

This endpoint fetches all posts created by a specific user.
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
    route="api/posts",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_user_posts(req: func.HttpRequest) -> func.HttpResponse:
    """
    Get all posts for a specific user.

    Query Parameters:
        username: str (required) - The username to fetch posts for
        viewerUsername: str (optional) - The username of the viewer to check if they liked each post

    Returns:
        HTTP 200: {result: true, msg: "OK", body: [posts]}
        HTTP 400: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get username from query parameters
        username = req.params.get("username")
        viewer_username = req.params.get("viewerUsername", "")

        if not username:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'username' query parameter"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query Cosmos DB for posts by this user
        query = (
            f"SELECT * FROM c WHERE c.username = '{username}' ORDER BY c.createdAt DESC"
        )

        logging.info(f"Fetching posts for user: {username}")

        posts = []
        for queried_item in PostContainerProxy.query_items(
            query=query,
            enable_cross_partition_query=True,
        ):
            posts.append(json.loads(json.dumps(queried_item)))

        # Update like counts and isLiked status for each post
        for post in posts:
            post["likesCount"] = get_post_like_count(post.get("id"))
            if viewer_username:
                post["isLiked"] = check_user_liked_post(post.get("id"), viewer_username)
            else:
                post["isLiked"] = False

        logging.info(f"Found {len(posts)} posts for user: {username}")

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": posts}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error fetching user posts: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
