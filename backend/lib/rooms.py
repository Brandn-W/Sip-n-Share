import logging
from datetime import datetime, timezone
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
    participant_count: int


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
    current_time = datetime.now(timezone.utc).timestamp()
    rooms: List[Room] = []
    for room in rooms_client.list_rooms():
        # Parse valid_until to datetime for comparison
        logging.info(f"Room: {room.valid_until}")
        valid_until = datetime.fromisoformat(str(room.valid_until)).timestamp()
        if valid_until and valid_until > current_time:
            # Get participant count for the room
            try:
                participants = list(rooms_client.list_participants(room_id=room.id))
                participant_count = len(participants)
            except Exception as e:
                logging.warning(f"Failed to get participants for room {room.id}: {e}")
                participant_count = 0

            rooms.append(
                {
                    "created_at": str(room.created_at),
                    "id": room.id,
                    "valid_from": str(room.valid_from),
                    "valid_until": str(room.valid_until),
                    "participant_count": participant_count,
                }
            )
    return rooms


def create_room(valid_from: str = None, valid_until: str = None) -> Room:
    """Create a new room with optional validity period (max 1 hour duration)."""
    from datetime import datetime, timedelta

    # Default to now if not specified
    if not valid_from:
        valid_from = datetime.now(timezone.utc)
    else:
        valid_from = datetime.fromisoformat(valid_from.replace("Z", "+00:00"))

    # Default to 1 hour from valid_from if not specified
    if not valid_until:
        valid_until = valid_from + timedelta(hours=1)
    else:
        valid_until = datetime.fromisoformat(valid_until.replace("Z", "+00:00"))

    # Enforce maximum 1 hour duration
    max_duration = timedelta(hours=1)
    duration = valid_until - valid_from

    if duration > max_duration:
        raise ValueError(
            f"Room duration cannot exceed 1 hour. Requested: {duration}, Maximum: {max_duration}"
        )

    if duration <= timedelta(0):
        raise ValueError("valid_until must be after valid_from")

    room = rooms_client.create_room(valid_from=valid_from, valid_until=valid_until)

    return {
        "created_at": str(room.created_at),
        "id": room.id,
        "valid_from": str(room.valid_from),
        "valid_until": str(room.valid_until),
        "participant_count": 0,  # New room has no participants yet
    }


def remove_participant_from_room(room_id: str, user_id: str) -> bool:
    """Remove a user from a room."""
    participant_identifier = CommunicationUserIdentifier(user_id)
    rooms_client.remove_participants(
        room_id=room_id, participants=[participant_identifier]
    )
    return True
