import azure.functions as func
from routes.acs import bp as acs_bp
from routes.health import bp as health_bp
from routes.rooms import bp as rooms_bp
from routes.upload import bp as upload_bp

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

app.register_functions(health_bp)
app.register_functions(upload_bp)
app.register_functions(rooms_bp)
app.register_functions(acs_bp)
