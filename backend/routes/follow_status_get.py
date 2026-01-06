"""
Azure Function for checking follow status between two users.

This endpoint checks if one user is following another user.
"""

import json
import logging

import azure.functions as func

from shared_code.helper_functions import checkFollowExist

bp = func.Blueprint()


@bp.route(route="api/user/follow-status", methods=["GET"])
def get_follow_status(req: func.HttpRequest) -> func.HttpResponse:
    """
    Check if viewerUsername is following profileUsername.

    Query Parameters:
        viewerUsername (str): The username of the viewer (logged-in user)
        profileUsername (str): The username of the profile being viewed

    Returns:
        HttpResponse: JSON response with isFollowing boolean
    """
    try:
        # Get parameters from query string
        viewer_username = req.params.get("viewerUsername")
        profile_username = req.params.get("profileUsername")

        if not viewer_username or not profile_username:
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Both viewerUsername and profileUsername parameters are required",
                    }
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Use existing checkFollowExist helper function
        is_following = checkFollowExist(viewer_username, profile_username)

        result = {"isFollowing": is_following}

        logging.info(
            f"Follow status check: {viewer_username} following {profile_username} = {is_following}"
        )
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": result}),
            mimetype="application/json",
            status_code=200,
        )

    except Exception as e:
        logging.error(f"Error checking follow status: {str(e)}", exc_info=True)
        return func.HttpResponse(
            body=json.dumps(
                {"result": False, "msg": f"Failed to check follow status: {str(e)}"}
            ),
            mimetype="application/json",
            status_code=500,
        )
