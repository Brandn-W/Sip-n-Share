import azure.functions as func

from shared_code.helper_functions import toggleBookmark

bp = func.Blueprint()


@bp.route(
    route="post/bookmark",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def bookmarkPost(req: func.HttpRequest) -> func.HttpResponse:
    """Toggle bookmark status for a post."""
    return toggleBookmark(req)
