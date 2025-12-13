import logging

import azure.functions as func
from shared_code.helper_functions import *
from shared_code.shared_definitions import *
bp = func.Blueprint()





def createComment(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        if not (20 <= len(req_body["text"]) < 50000):
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Prompt less than 20 characters or more than 120 characters",
                    }
                ),
                mimetype="application/json",
            )
        strings = req_body["text"].split()
        if not len(strings) < 1000:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Prompt over the string limit (1000)"}
                ),
                mimetype="application/json",
            )
        response = translate_text(req_body["text"])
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
            post_json = createCommentBody(
                req_body["username"],
                req_body["post"],
                req_body["repliesTo"],
                translations,
            )
            CommentsContainerProxy.create_item(
                body=post_json, enable_automatic_id_generation=True
            )
            logging.info("post commenting successful.")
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
    

@bp.route(
    route="post/comment",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def createPostComment(req: func.HttpRequest) -> func.HttpResponse:
    return createComment(req)


@bp.route(
    route="comment/reply",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def createCommentReply(req: func.HttpRequest) -> func.HttpResponse:
    return createComment(req)