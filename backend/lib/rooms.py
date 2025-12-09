from typing import List, TypedDict

from azure.communication.identity import CommunicationUserIdentifier
from azure.communication.rooms import ParticipantRole, RoomParticipant, RoomsClient
from lib.creds import get_secret

rooms_client: RoomsClient = RoomsClient.from_connection_string(
    get_secret("COMMUNICATION_SERVICES_CONNECTION_STRING")
)


# ISO 8601 format date strings
class Room(TypedDict):
    created_at: str
    id: str
    valid_from: str
    valid_until: str


def add_participant_to_room(
    room_id: str, user_id: str, role: str = "Presenter"
) -> bool:
    """Add a user as a participant to a room."""
    participant_role = ParticipantRole.PRESENTER
    if role == "Attendee":
        participant_role = ParticipantRole.ATTENDEE
    elif role == "Consumer":
        participant_role = ParticipantRole.CONSUMER

    participant = RoomParticipant(
        communication_identifier=CommunicationUserIdentifier(user_id),
        role=participant_role,
    )
    rooms_client.add_or_update_participants(room_id=room_id, participants=[participant])
    return True


def list_rooms() -> list[Room]:
    rooms: List[Room] = []
    for room in rooms_client.list_rooms():
        rooms.append(
            {
                "created_at": str(room.created_at),
                "id": room.id,
                "valid_from": str(room.valid_from),
                "valid_until": str(room.valid_until),
            }
        )
    return rooms
