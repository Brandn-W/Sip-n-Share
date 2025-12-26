import json
import logging

import azure.functions as func

from lib.acs import get_acs_token

bp = func.Blueprint()


@bp.route(route="acs-token", auth_level=func.AuthLevel.ANONYMOUS)
def acs_token(req: func.HttpRequest) -> func.HttpResponse:
    logging.info(f"Request: {req.route_params}")
    acs_token_response = get_acs_token(req.route_params.get("acs_user_id"))
    return func.HttpResponse(
        json.dumps(acs_token_response), status_code=200, mimetype="application/json"
    )
