import json
import logging
import os

import azure.functions as func

from backend.shared_code.helper_functions import Relation, getFromTableByFilter

bp = func.Blueprint()


@bp.route(
    route="user/login",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def login(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_dict = req.get_json()
        username = req_dict.get("username")
        password = req_dict.get("password")
        query_dict = {
            "username": (Relation.EQ, username),
            "password": (Relation.EQ, password),
        }
        query_results_all = getFromTableByFilter(
            os.environ["UserContainerName"], query_dict
        )
        if len(query_results_all) == 1:
            logging.info("Successfully logged in.")
            user = query_results_all[0]
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK", "body": user}),
                mimetype="application/json",
            )
        else:
            logging.info("Login error.")
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Username or password incorrect"}
                ),
                mimetype="application/json",
            )
    except Exception as e:
        logging.info("oopsie")
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )
