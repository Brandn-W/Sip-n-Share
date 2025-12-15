import json
import logging

import azure.functions as func

from lib.creds import get_secret
from shared_code.helper_functions import Relation, getFromTableByFilter
from shared_code.shared_definitions import UserContainerProxy

bp = func.Blueprint()


@bp.route(
    route="user/update",
    methods=[func.HttpMethod.PUT],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def update(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body: dict[str, str] = req.get_json()
        logging.info(req.get_json())
        username = req_body.get("username")
        displayName = req_body.get("displayName")
        bio = req_body.get("bio")
        avatar = req_body.get("avatar")
        query_dict = {"username": (Relation.EQ, username)}
        query_results_all = getFromTableByFilter(
            get_secret("UserContainerName", "users"), query_dict
        )
        if len(query_results_all) == 1:
            user = query_results_all[0]
            if displayName is not None and len(displayName) > 0:
                user["displayName"] = displayName
            if bio is not None and len(bio) > 0:
                user["bio"] = bio
            if avatar is not None and len(avatar) > 0:
                user["avatar"] = avatar
            logging.info(user)
            UserContainerProxy.upsert_item(body=user)
            logging.info("update successful")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK"}),
                mimetype="application/json",
            )
        elif len(query_results_all) == 0:
            logging.info("Nonexistent user!")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "User does not exist"}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )
