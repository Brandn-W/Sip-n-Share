import azure.functions as func

from shared_code.helper_functions import getUsers

bp = func.Blueprint()


@bp.route(
    route="api/user/search",
    methods=[func.HttpMethod.GET],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_users(req: func.HttpRequest) -> func.HttpResponse:
    return getUsers(req)
