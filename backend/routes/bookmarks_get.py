"""
Azure Function for retrieving user bookmarks.

This endpoint fetches all bookmarked posts for a specific user.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import PostBookmarksContainerProxy, PostContainerProxy

bp = func.Blueprint()


@bp.route(
    route="api/bookmarks",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_user_bookmarks(req: func.HttpRequest) -> func.HttpResponse:
    """Get all bookmarked posts for a user."""
    try:
        username = req.params.get("username")

        if not username:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'username' query parameter"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query bookmarks
        bookmark_query = (
            f"SELECT * FROM c WHERE c.username = '{username}' ORDER BY c.createdAt DESC"
        )

        bookmarks = []
        for item in PostBookmarksContainerProxy.query_items(
            query=bookmark_query,
            enable_cross_partition_query=True,
        ):
            bookmarks.append(json.loads(json.dumps(item)))

        if len(bookmarks) == 0:
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK", "body": []}),
                mimetype="application/json",
            )

        # Fetch actual posts
        post_ids = [b["postId"] for b in bookmarks]
        post_ids_str = ", ".join([f"'{pid}'" for pid in post_ids])
        posts_query = f"SELECT * FROM c WHERE c.id IN ({post_ids_str})"

        posts = []
        for item in PostContainerProxy.query_items(
            query=posts_query,
            enable_cross_partition_query=True,
        ):
            posts.append(json.loads(json.dumps(item)))

        # Sort by bookmark creation time
        bookmark_order = {b["postId"]: i for i, b in enumerate(bookmarks)}
        posts.sort(key=lambda p: bookmark_order.get(p["id"], float("inf")))

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": posts}),
            mimetype="application/json",
        )

    except Exception as e:
        logging.error(f"Error fetching bookmarks: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
