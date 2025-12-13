import logging

import azure.functions as func

from shared_code.helper_functions import *
from shared_code.shared_definitions import *

bp = func.Blueprint()


def like(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        postToLike = req_body.get("postToLike")
        commentToLike = req_body.get("commentToLike")

        # If they are both null, return an error
        # If neither of them are null, return an error
        if (postToLike is None and commentToLike is None) or (
            postToLike is not None and commentToLike is not None
        ):
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Invalid like subject"}),
                mimetype="application/json",
            )
        elif postToLike is not None:
            proxy = PostLikesContainerProxy
            liked = postToLike
            liking = "post"
        elif commentToLike is not None:
            proxy = CommentLikesContainerProxy
            liked = commentToLike
            liking = "comment"
        # For the non-null of the two, select its container proxy
        usernameExists = not hasUniqueUsername(req_body["username"])
        if usernameExists:
            like_json = createLikeBody(liked, req_body["username"], liking)
            proxy.create_item(body=like_json, enable_automatic_id_generation=True)
            logging.info(f"{liking} upvoting successful.")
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
    route="post/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvotePost(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)


@bp.route(
    route="comment/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvoteComment(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)
