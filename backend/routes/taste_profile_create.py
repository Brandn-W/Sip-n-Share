"""
Azure Function for creating taste profiles.

This endpoint allows users to log their drink tasting experiences with
ratings, notes, and flavor tags.
"""

import json
import logging

import azure.functions as func

from lib.cosmos import TasteProfilesContainerProxy
from shared_code.helper_functions import createTasteProfileBody, hasUniqueUsername

bp = func.Blueprint()


@bp.route(
    route="api/taste/profile",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def create_taste_profile(req: func.HttpRequest) -> func.HttpResponse:
    """
    Create a new taste profile entry for a user.

    Request Body:
        {
            "username": str,
            "recipeId": str,
            "recipeName": str,
            "recipeCategory": str,
            "rating": int (1-5),
            "notes": str,
            "dateTried": str (ISO 8601),
            "flavorTags": list[str]
        }

    Returns:
        HTTP 200: {result: true, msg: "OK", body: created_profile}
        HTTP 200: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        req_body = req.get_json()

        # Validate required fields
        required_fields = [
            "username",
            "recipeId",
            "recipeName",
            "recipeCategory",
            "rating",
            "notes",
            "dateTried",
            "flavorTags",
        ]

        for field in required_fields:
            if field not in req_body:
                return func.HttpResponse(
                    body=json.dumps(
                        {"result": False, "msg": f"Missing required field: {field}"}
                    ),
                    mimetype="application/json",
                )

        # Validate rating range
        rating = req_body["rating"]
        if not isinstance(rating, int) or rating < 1 or rating > 5:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Rating must be between 1 and 5"}
                ),
                mimetype="application/json",
            )

        # Validate flavor tags is a list
        if not isinstance(req_body["flavorTags"], list):
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "flavorTags must be an array"}
                ),
                mimetype="application/json",
            )

        # Check if user exists
        username_exists = not hasUniqueUsername(req_body["username"])
        if not username_exists:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "User does not exist"}),
                mimetype="application/json",
            )

        # Create taste profile document
        profile_json = createTasteProfileBody(
            req_body["username"],
            req_body["recipeId"],
            req_body["recipeName"],
            req_body["recipeCategory"],
            req_body["rating"],
            req_body["notes"],
            req_body["dateTried"],
            req_body["flavorTags"],
        )

        # Insert into Cosmos DB with auto-generated ID
        created_item = TasteProfilesContainerProxy.create_item(
            body=profile_json, enable_automatic_id_generation=True
        )

        logging.info("Taste profile created successfully.")
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": created_item}),
            mimetype="application/json",
        )

    except Exception as e:
        logging.error(f"Error creating taste profile: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
