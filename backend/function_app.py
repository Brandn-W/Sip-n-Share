import azure.functions as func

import azure.functions as func
from shared_code.helper_functions import *
from shared_code.shared_definitions import *
from routes.health import bp as health_bp
from routes.upload import bp as upload_bp
from routes.register import bp as register_bp
from routes.login import bp as login_bp
from routes.userUpdate import bp as user_update_bp
from routes.create import bp as create_bp
from routes.comment import bp as comment_bp
from routes.like import bp as like_bp
from routes.welcome import bp as welcome_bp


app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

app.register_functions(health_bp)
app.register_functions(upload_bp)
app.register_functions(register_bp)
app.register_functions(login_bp)
app.register_functions(user_update_bp)
app.register_functions(create_bp)
app.register_functions(comment_bp)
app.register_functions(like_bp)
app.register_functions(welcome_bp)





















