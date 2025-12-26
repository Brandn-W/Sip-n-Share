import json
import logging

import azure.functions as func

import lib.rooms as rooms

bp = func.Blueprint()


@bp.route(route="list-rooms", auth_level=func.AuthLevel.ANONYMOUS)
def list_rooms(req: func.HttpRequest) -> func.HttpResponse:
    logging.info(f"Request: {req.route_params}")
    rooms_list = rooms.list_rooms()
    return func.HttpResponse(
        json.dumps(rooms_list), status_code=200, mimetype="application/json"
    )


@bp.route(route="create-room", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def create_room(req: func.HttpRequest) -> func.HttpResponse:
    """Create a new room."""
    try:
        body = req.get_json() if req.get_body() else {}
        valid_from = body.get("valid_from")
        valid_until = body.get("valid_until")

        room = rooms.create_room(valid_from, valid_until)
        return func.HttpResponse(
            json.dumps(room), status_code=201, mimetype="application/json"
        )
    except Exception as e:
        logging.error(f"Error creating room: {e}")
        return func.HttpResponse(
            json.dumps({"error": str(e)}), status_code=500, mimetype="application/json"
        )


@bp.route(route="join-room", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def join_room(req: func.HttpRequest) -> func.HttpResponse:
    """Add user as participant to room before joining the call."""
    try:
        body = req.get_json()
        room_id = body.get("room_id")
        user_id = body.get("user_id")
        role = body.get("role", "Presenter")

        if not room_id or not user_id:
            return func.HttpResponse(
                json.dumps({"error": "room_id and user_id are required"}),
                status_code=400,
                mimetype="application/json",
            )

        rooms.add_participant_to_room(room_id, user_id, role)
        return func.HttpResponse(
            json.dumps({"success": True, "room_id": room_id, "user_id": user_id}),
            status_code=200,
            mimetype="application/json",
        )
    except Exception as e:
        logging.error(f"Error joining room: {e}")
        return func.HttpResponse(
            json.dumps({"error": str(e)}), status_code=500, mimetype="application/json"
        )


@bp.route(route="leave-room", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def leave_room(req: func.HttpRequest) -> func.HttpResponse:
    """Remove user from room."""
    try:
        body = req.get_json()
        room_id = body.get("room_id")
        user_id = body.get("user_id")
        logging.info(f"Leaving room: {room_id} for user: {user_id}")
        if not room_id or not user_id:
            return func.HttpResponse(
                json.dumps({"error": "room_id and user_id are required"}),
                status_code=400,
                mimetype="application/json",
            )
        rooms.remove_participant_from_room(room_id, user_id)
        return func.HttpResponse(
            json.dumps({"success": True, "room_id": room_id, "user_id": user_id}),
            status_code=200,
            mimetype="application/json",
        )
    except Exception as e:
        logging.error(f"Error leaving room: {e}")
        return func.HttpResponse(
            json.dumps({"error": str(e)}), status_code=500, mimetype="application/json"
        )
