import json
import logging

import azure.functions as func

from backend.shared_code.helper_functions import (
    createUserBody,
    hasUniqueUsername,
    valid_details,
)
from backend.shared_code.shared_definitions import (
    InvalidPasswordError,
    InvalidUsernameError,
    UserContainerProxy,
)

bp = func.Blueprint()


@bp.route(
    route="user/register",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def register(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_dict = req.get_json()
        username = req_dict.get("username")
        password = req_dict.get("password")
        uniqueUsername = hasUniqueUsername(username)
        if uniqueUsername and valid_details(username, password):
            initialUserBody = createUserBody(username, password)
            UserContainerProxy.create_item(
                body=initialUserBody, enable_automatic_id_generation=True
            )
            logging.info("Successfully registered.")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK", "body": initialUserBody}),
                mimetype="application/json",
            )
        elif not uniqueUsername:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Username already exists"}),
                mimetype="application/json",
            )
        else:
            logging.info("Registration error.")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Regitration Error"}),
                mimetype="application/json",
            )
    except InvalidUsernameError:
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "Username less than 5 characters or more than 12 characters",
                }
            ),
            mimetype="application/json",
        )
    except InvalidPasswordError:
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "Password less than 8 characters or more than 12 characters",
                }
            ),
            mimetype="application/json",
        )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )
