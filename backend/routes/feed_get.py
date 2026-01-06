"""
Azure Function for retrieving the feed of all posts.

This endpoint fetches all posts for the user's feed.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import (
    FollowsContainerProxy,
    PostBookmarksContainerProxy,
    PostContainerProxy,
    PostLikesContainerProxy,
)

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


def check_user_bookmarked_post(post_id: str, username: str) -> bool:
    """Check if a specific user has bookmarked a specific post."""
    try:
        query = f"SELECT VALUE COUNT(1) FROM c WHERE c.postId = '{post_id}' AND c.username = '{username}'"
        result = list(
            PostBookmarksContainerProxy.query_items(
                query=query,
                enable_cross_partition_query=True,
            )
        )
        return result[0] > 0 if result else False
    except Exception as e:
        logging.warning(
            f"Failed to check if user {username} bookmarked post {post_id}: {e}"
        )
        return False


@bp.route(
    route="api/feed",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_feed(req: func.HttpRequest) -> func.HttpResponse:
    """
    Get all posts for the feed.

    Query Parameters:
        limit: int (optional) - Maximum number of posts to return (default: 50)
        cursor: int (optional) - Offset for pagination (default: 0)
        search: str (optional) - Search query to filter posts
        username: str (optional) - Username to check if they liked each post
        feedType: str (optional) - Type of feed: "following" or "explore" (default: "explore")

    Returns:
        HTTP 200: {posts: [posts], nextCursor: int|null, hasMore: bool}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Get query parameters
        limit = int(req.params.get("limit", "50"))
        cursor = int(req.params.get("cursor", "0"))
        search_query = req.params.get("search", "")
        username = req.params.get("username", "")
        feed_type = req.params.get("feedType", "explore")

        # Build query based on feed type
        if feed_type == "following" and username:
            # Get list of users the current user follows
            follows_query = f"SELECT c.following FROM c WHERE c.follower = '{username}'"
            followed_users = []
            try:
                for item in FollowsContainerProxy.query_items(
                    query=follows_query,
                    enable_cross_partition_query=True,
                ):
                    followed_users.append(item["following"])
            except Exception as e:
                logging.warning(f"Failed to fetch followed users: {e}")

            # Include user's own posts
            followed_users.append(username)

            # Build IN clause for filtering
            usernames_str = ", ".join([f"'{u}'" for u in followed_users])
            query = f"SELECT * FROM c WHERE c.username IN ({usernames_str}) ORDER BY c.createdAt DESC"
        else:
            # Explore feed: get all posts
            query = "SELECT * FROM c ORDER BY c.createdAt DESC"

        logging.info(
            f"Fetching feed with limit={limit}, cursor={cursor}, search='{search_query}'"
        )

        all_posts = []
        for queried_item in PostContainerProxy.query_items(
            query=query,
            enable_cross_partition_query=True,
        ):
            all_posts.append(json.loads(json.dumps(queried_item)))

        # Apply search filter if provided
        if search_query:
            filtered_posts = []
            for post in all_posts:
                # Search in username
                if search_query.lower() in post.get("username", "").lower():
                    filtered_posts.append(post)
                    continue
                # Search in title (English text)
                for title in post.get("title", []):
                    if (
                        title.get("language") == "en"
                        and search_query.lower() in title.get("text", "").lower()
                    ):
                        filtered_posts.append(post)
                        break
            all_posts = filtered_posts

        # Apply pagination
        total_posts = len(all_posts)
        posts = all_posts[cursor : cursor + limit]
        has_more = cursor + limit < total_posts
        next_cursor = cursor + limit if has_more else None

        # Update like counts and isLiked status for each post
        for post in posts:
            post["likesCount"] = get_post_like_count(post.get("id"))
            if username:
                post["isLiked"] = check_user_liked_post(post.get("id"), username)
                post["isBookmarked"] = check_user_bookmarked_post(
                    post.get("id"), username
                )
            else:
                post["isLiked"] = False
                post["isBookmarked"] = False

        logging.info(f"Found {len(posts)} posts for feed (total: {total_posts})")

        return func.HttpResponse(
            body=json.dumps(
                {"posts": posts, "nextCursor": next_cursor, "hasMore": has_more}
            ),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error fetching feed: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
