import json
import logging

import azure.functions as func

from backend.shared_code.helper_functions import (
    createPostBody,
    format_translations,
    hasUniqueUsername,
    translate_text,
    unsupported_language,
)
from backend.shared_code.shared_definitions import PostContainerProxy

bp = func.Blueprint()


# does not handle media JSON yet.
@bp.route(
    route="post/create",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def create(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        if not (20 <= len(req_body["text"]) < 50000):
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Post less than 20 characters or more than 50000 characters",
                    }
                ),
                mimetype="application/json",
            )
        strings = req_body["text"].split()
        if not len(strings) < 1000:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Post over the word limit (1000)"}
                ),
                mimetype="application/json",
            )
        response = translate_text(req_body["text"])
        logging.info(response.json())
        translation_result = response.json()[0]
        logging.info(translation_result)
        if unsupported_language(translation_result["detectedLanguage"]):
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Unsupported language"}),
                mimetype="application/json",
            )
        logging.info("formatting translations...")
        translations = format_translations(
            req_body["text"],
            translation_result["detectedLanguage"],
            translation_result["translations"],
        )
        usernameExists = not hasUniqueUsername(req_body["username"])
        if usernameExists:
            post_json = createPostBody(req_body["username"], translations)
            PostContainerProxy.create_item(
                body=post_json, enable_automatic_id_generation=True
            )
            logging.info("post insertion successful.")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK"}),
                mimetype="application/json",
            )
        else:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Player does not exist"}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )
