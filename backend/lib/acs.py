import datetime as dt
from typing import TypedDict

from azure.communication.identity import (
    CommunicationIdentityClient,
    CommunicationUserIdentifier,
)

from lib.creds import get_secret

acs_client = CommunicationIdentityClient.from_connection_string(
    get_secret("COMMUNICATION_SERVICES_CONNECTION_STRING")
)


class AcsTokenResponse(TypedDict):
    identity: str
    token: str
    expires_on: str


def get_acs_token(acs_user_id: str | None) -> AcsTokenResponse:
    # 1. Create new ACS identity if needed
    if acs_user_id is None:
        identity = acs_client.create_user()
        acs_user_id = identity.properties["id"]
    else:
        identity = CommunicationUserIdentifier(acs_user_id)

    # 2. Issue new token
    token_result = acs_client.get_token(identity, ["voip"])

    # 3. (Optional) check if token is already expired

    expires_at = dt.datetime.fromisoformat(token_result.expires_on)
    now = dt.datetime.now(dt.timezone.utc)
    print(f"Now: {now}, Expires: {expires_at}, Token: {token_result.token}")
    if expires_at <= now:
        token_result = acs_client.get_token(identity, ["voip"])

    acs_token_response = AcsTokenResponse(
        identity=acs_user_id,
        token=token_result.token,
        expires_on=token_result.expires_on,
    )
    return acs_token_response
