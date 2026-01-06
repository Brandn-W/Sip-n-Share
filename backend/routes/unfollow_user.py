import azure.functions as func

from shared_code.helper_functions import unfollowUser

bp = func.Blueprint()


@bp.route(
    route="api/user/unfollow",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def unfollow_user(req: func.HttpRequest) -> func.HttpResponse:
    return unfollowUser(req)
