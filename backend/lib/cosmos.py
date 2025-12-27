from azure.cosmos import CosmosClient

from lib.creds import get_secret

MyCosmos = CosmosClient.from_connection_string(
    get_secret("AzureCosmosDBConnectionString")
)
SipNShareProxy = MyCosmos.get_database_client(get_secret("DatabaseName", "sip-n-share"))
UserContainerProxy = SipNShareProxy.get_container_client(
    get_secret("UserContainerName", "users")
)
PostContainerProxy = SipNShareProxy.get_container_client(
    get_secret("PostContainerName", "posts")
)
CommentsContainerProxy = SipNShareProxy.get_container_client(
    get_secret("CommentsContainerName", "comments")
)
CommentLikesContainerProxy = SipNShareProxy.get_container_client(
    get_secret("CommentLikesContainerName", "commentLikes")
)
PostLikesContainerProxy = SipNShareProxy.get_container_client(
    get_secret("PostLikesContainerName", "postLikes")
)
TasteProfilesContainerProxy = SipNShareProxy.get_container_client(
    get_secret("TasteProfilesContainerName", "tasteProfiles")
)
PostBookmarksContainerProxy = SipNShareProxy.get_container_client(
    get_secret("PostBookmarksContainerName", "postBookmarks")
)
FollowsContainerProxy = SipNShareProxy.get_container_client(
    get_secret("FollowsContainerName", "follows")
)
