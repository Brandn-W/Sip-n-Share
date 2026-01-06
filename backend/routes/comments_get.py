import azure.functions as func

from shared_code.helper_functions import getCommentsByPost

bp = func.Blueprint()


@bp.route(
    route="post/comments",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_post_comments(req: func.HttpRequest) -> func.HttpResponse:
    return getCommentsByPost(req)
