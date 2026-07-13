import uuid
from flask import Blueprint, request, jsonify, current_app

auth_bp = Blueprint("auth", __name__)

# In-memory token store (simple; sufficient for this project)
_active_tokens: set[str] = set()


def verify_token(token: str) -> bool:
    return token in _active_tokens


def token_required(f):
    """Decorator to protect admin routes."""
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        if not token or not verify_token(token):
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)

    return decorated


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username", "")
    password = data.get("password", "")

    if (
        username == current_app.config["ADMIN_USERNAME"]
        and password == current_app.config["ADMIN_PASSWORD"]
    ):
        token = str(uuid.uuid4())
        _active_tokens.add(token)
        return jsonify({"token": token, "username": username})

    return jsonify({"error": "Invalid credentials"}), 401


@auth_bp.route("/logout", methods=["POST"])
def logout():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    _active_tokens.discard(token)
    return jsonify({"message": "Logged out"})


@auth_bp.route("/verify", methods=["GET"])
def verify():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if verify_token(token):
        return jsonify({"valid": True})
    return jsonify({"valid": False}), 401
