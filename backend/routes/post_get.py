"""
Azure Function for retrieving a single post by ID.

This endpoint fetches a specific post by its unique ID.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import PostContainerProxy

bp = func.Blueprint()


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

    Returns:
        HTTP 200: {result: true, msg: "OK", body: post_object}
        HTTP 400: {result: false, msg: error_message}
        HTTP 404: {result: false, msg: "Post not found"}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get postId from query parameters
        post_id = req.params.get("postId")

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

        logging.info(f"Successfully fetched post with ID: {post_id}")

        return func.HttpResponse(
            body=json.dumps(
                {"result": True, "msg": "OK", "body": posts[0]}
            ),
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
