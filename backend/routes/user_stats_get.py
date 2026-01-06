"""
Azure Function for getting user statistics (follower and following counts).

This endpoint retrieves the number of followers and following for a specified user.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import FollowsContainerProxy

bp = func.Blueprint()


@bp.route(route="api/user/stats", methods=["GET"])
def get_user_stats(req: func.HttpRequest) -> func.HttpResponse:
    """
    Get user statistics including follower and following counts.

    Query Parameters:
        username (str): The username of the user to fetch stats for

    Returns:
        HttpResponse: JSON response with followerCount and followingCount
    """
    try:
        # Get username from query parameters
        username = req.params.get("username")

        if not username:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "username parameter is required"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Query follower count (users following this user)
        follower_query = "SELECT VALUE COUNT(1) FROM c WHERE c.following = @username"
        follower_params = [{"name": "@username", "value": username}]

        follower_result = list(
            FollowsContainerProxy.query_items(
                query=follower_query,
                parameters=follower_params,
                enable_cross_partition_query=True,
            )
        )
        follower_count = follower_result[0] if follower_result else 0

        # Query following count (users this user is following)
        following_query = "SELECT VALUE COUNT(1) FROM c WHERE c.follower = @username"
        following_params = [{"name": "@username", "value": username}]

        following_result = list(
            FollowsContainerProxy.query_items(
                query=following_query,
                parameters=following_params,
                enable_cross_partition_query=True,
            )
        )
        following_count = following_result[0] if following_result else 0

        stats = {
            "followerCount": follower_count,
            "followingCount": following_count,
        }

        logging.info(
            f"Successfully fetched stats for user: {username} "
            f"(followers: {follower_count}, following: {following_count})"
        )
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": stats}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error fetching user stats: {str(e)}", exc_info=True)
        return func.HttpResponse(
            body=json.dumps(
                {"result": False, "msg": f"Failed to fetch user stats: {str(e)}"}
            ),
            mimetype="application/json",
            status_code=500,
        )
