"""
Azure Function for getting user profile information.

This endpoint retrieves public profile data for a specified user,
excluding sensitive information like passwords.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import UserContainerProxy

bp = func.Blueprint()


@bp.route(route="api/user/profile", methods=["GET"])
def get_user_profile(req: func.HttpRequest) -> func.HttpResponse:
    """
    Get user profile information by username.

    Query Parameters:
        username (str): The username of the user to fetch

    Returns:
        HttpResponse: JSON response with user profile data (excluding password)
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

        # Query user from Cosmos DB
        query = "SELECT c.id, c.username, c.displayName, c.bio, c.avatarURL, c.createdAt FROM c WHERE c.username = @username"
        parameters = [{"name": "@username", "value": username}]

        users = list(
            UserContainerProxy.query_items(
                query=query, parameters=parameters, enable_cross_partition_query=True
            )
        )

        if not users:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": f"User '{username}' not found"}
                ),
                mimetype="application/json",
                status_code=404,
            )

        user_profile = users[0]

        logging.info(f"Successfully fetched profile for user: {username}")
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": user_profile}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error fetching user profile: {str(e)}", exc_info=True)
        return func.HttpResponse(
            body=json.dumps(
                {"result": False, "msg": f"Failed to fetch user profile: {str(e)}"}
            ),
            mimetype="application/json",
            status_code=500,
        )
