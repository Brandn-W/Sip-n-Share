"""
Azure Function for retrieving taste profiles.

This endpoint fetches all taste profile entries for a specific user,
ordered by date tried (most recent first).
"""

import json
import logging

import azure.functions as func

from lib.creds import get_secret
from shared_code.helper_functions import Relation, getFromTableByFilter

bp = func.Blueprint()


@bp.route(
    route="api/taste/profiles",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_taste_profiles(req: func.HttpRequest) -> func.HttpResponse:
    """
    Retrieve all taste profiles for a user.

    Query Parameters:
        username (str): The username to fetch profiles for

    Returns:
        HTTP 200: {result: true, msg: "OK", body: [profiles]}
        HTTP 200: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        # Extract username from query parameters
        username = req.params.get("username")

        if not username:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Username query parameter is required"}
                ),
                mimetype="application/json",
            )

        # Query all taste profiles for the user
        query_dict = {"username": (Relation.EQ, username)}
        profiles = getFromTableByFilter(
            get_secret("TasteProfilesContainerName", "tasteProfiles"), query_dict
        )

        # Sort by dateTried descending (most recent first)
        # Cosmos DB queries would require ORDER BY clause, so we sort client-side
        profiles.sort(key=lambda x: x.get("dateTried", ""), reverse=True)

        logging.info(f"Retrieved {len(profiles)} taste profiles for user: {username}")
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": profiles}),
            mimetype="application/json",
        )

    except Exception as e:
        logging.error(f"Error retrieving taste profiles: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
