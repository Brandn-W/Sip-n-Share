"""
Azure Function for retrieving user posts.

This endpoint fetches all posts created by a specific user.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import PostContainerProxy

bp = func.Blueprint()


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

    Returns:
        HTTP 200: {result: true, msg: "OK", body: [posts]}
        HTTP 400: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get username from query parameters
        username = req.params.get("username")

        if not username:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'username' query parameter"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query Cosmos DB for posts by this user
        query = f"SELECT * FROM c WHERE c.username = '{username}' ORDER BY c.createdAt DESC"

        logging.info(f"Fetching posts for user: {username}")

        posts = []
        for queried_item in PostContainerProxy.query_items(
            query=query,
            enable_cross_partition_query=True,
        ):
            posts.append(json.loads(json.dumps(queried_item)))

        logging.info(f"Found {len(posts)} posts for user: {username}")

        return func.HttpResponse(
            body=json.dumps(
                {"result": True, "msg": "OK", "body": posts}
            ),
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