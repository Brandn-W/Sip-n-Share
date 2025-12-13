import logging

import azure.functions as func

from shared_code.helper_functions import *
from shared_code.shared_definitions import *

bp = func.Blueprint()

@bp.route(
    route="comment/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvoteComment(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)
