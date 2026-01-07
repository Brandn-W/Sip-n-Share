import azure.functions as func

from shared_code.helper_functions import deleteComment

bp = func.Blueprint()


@bp.route(
    route="comment/delete",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def commentDelete(req: func.HttpRequest) -> func.HttpResponse:
    return deleteComment(req)
    
    # get post with this id, delete it
    # for each post that has this as their repliesTo, delete those, then recursively delete the posts that have the reply as their repliesTo (recursive case)
    # base case: post is not replied to, do nothing
