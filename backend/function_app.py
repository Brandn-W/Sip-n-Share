import logging

import azure.functions as func

from routes.acs import bp as acs_bp
from routes.ai_drink_generator import bp as ai_drink_generator_bp
from routes.ai_image_generator import bp as ai_image_generator_bp
from routes.bookmarks_get import bp as bookmarks_get_bp
from routes.comment_like import bp as comment_like_bp
from routes.comment_reply import bp as comment_reply_bp
from routes.comments_get import bp as comments_get_bp
from routes.create import bp as create_bp
from routes.feed_get import bp as feed_get_bp
from routes.follow_status_get import bp as follow_status_get_bp
from routes.follow_user import bp as follow_user_bp
from routes.health import bp as health_bp
from routes.login import bp as login_bp
from routes.post_bookmark import bp as post_bookmark_bp
from routes.post_comment import bp as post_comment_bp
from routes.post_get import bp as post_get_bp
from routes.post_like import bp as post_like_bp
from routes.posts_get import bp as posts_get_bp
from routes.register import bp as register_bp
from routes.rooms import bp as rooms_bp
from routes.taste_profile_create import bp as taste_profile_create_bp
from routes.taste_profiles_get import bp as taste_profiles_get_bp
from routes.taste_recommendations import bp as taste_recommendations_bp
from routes.unfollow_user import bp as unfollow_user_bp
from routes.upload import bp as upload_bp
from routes.user_profile_get import bp as user_profile_get_bp
from routes.user_stats_get import bp as user_stats_get_bp
from routes.users_get import bp as users_get
from routes.userUpdate import bp as user_update_bp
from routes.welcome import bp as welcome_bp
from routes.post_delete import bp as post_delete_bp
from routes.comment_delete import bp as comment_delete_bp

azure_logger = logging.getLogger("azure")
azure_logger.setLevel(logging.WARNING)

azure_core_logger = logging.getLogger(
    "azure.core.pipeline.policies.http_logging_policy"
)
azure_core_logger.setLevel(logging.WARNING)

app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)

app.register_functions(health_bp)
app.register_functions(upload_bp)
app.register_functions(register_bp)
app.register_functions(login_bp)
app.register_functions(user_update_bp)
app.register_functions(create_bp)
app.register_functions(post_get_bp)
app.register_functions(posts_get_bp)
app.register_functions(feed_get_bp)
app.register_functions(post_comment_bp)
app.register_functions(comment_reply_bp)
app.register_functions(post_like_bp)
app.register_functions(post_bookmark_bp)
app.register_functions(bookmarks_get_bp)
app.register_functions(comment_like_bp)
app.register_functions(taste_profile_create_bp)
app.register_functions(taste_profiles_get_bp)
app.register_functions(taste_recommendations_bp)
app.register_functions(ai_drink_generator_bp)
app.register_functions(ai_image_generator_bp)
app.register_functions(welcome_bp)
app.register_functions(comments_get_bp)
app.register_functions(follow_user_bp)
app.register_functions(unfollow_user_bp)
app.register_functions(user_profile_get_bp)
app.register_functions(user_stats_get_bp)
app.register_functions(follow_status_get_bp)
app.register_functions(rooms_bp)
app.register_functions(acs_bp)
app.register_functions(users_get)
app.register_functions(post_delete_bp)
app.register_functions(comment_delete_bp)