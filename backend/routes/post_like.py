import azure.functions as func

from backend.shared_code.helper_functions import like

bp = func.Blueprint()


@bp.route(
    route="post/like",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upvotePost(req: func.HttpRequest) -> func.HttpResponse:
    return like(req)
