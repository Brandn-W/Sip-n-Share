import azure.functions as func

from backend.shared_code.helper_functions import createComment

bp = func.Blueprint()


@bp.route(
    route="post/comment",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def createPostComment(req: func.HttpRequest) -> func.HttpResponse:
    return createComment(req)
