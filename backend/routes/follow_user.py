import azure.functions as func

from shared_code.helper_functions import followUser

bp = func.Blueprint()


@bp.route(
    route="api/user/follow",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def follow_user(req: func.HttpRequest) -> func.HttpResponse:
    return followUser(req)
