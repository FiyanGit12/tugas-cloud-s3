# routes/games.py
from flask import Blueprint, request, jsonify, current_app
from extensions import db
from models import Game
from routes.auth import token_required
from s3_client import get_s3_client

games_bp = Blueprint("games", __name__)


def _extract_s3_key(url: str | None, bucket: str) -> str | None:
    """Pulls the S3 object key out of a stored file/cover URL.
    Shared by delete_game and download_game so both stay in sync."""
    if not url:
        return None
    marker = f"/{bucket}/"
    if marker in url:
        return url.split(marker, 1)[-1]
    return None


def _delete_from_s3(url: str | None, bucket: str) -> None:
    """Best-effort delete of an S3 object tied to a game's cover/file URL.
    Doesn't raise on failure — an already-missing object or a storage
    hiccup shouldn't block the DB record from being deleted."""
    key = _extract_s3_key(url, bucket)
    if not key:
        return
    s3 = get_s3_client()
    try:
        s3.delete_object(Bucket=bucket, Key=key)
    except Exception:
        current_app.logger.warning(f"Failed to delete S3 object for key: {key}")


@games_bp.route("/", methods=["GET"])
def list_games():
    """List all games, optionally filtered by search term and/or genre."""
    search = request.args.get("search", "").strip()
    genre = request.args.get("genre", "").strip()

    query = Game.query

    if search:
        query = query.filter(Game.title.ilike(f"%{search}%"))
    if genre:
        # genre column can hold multiple comma-separated values
        # ("Action, RPG"), so this needs a partial match rather than an
        # exact one. The frontend currently filters genre client-side
        # instead (splitting on commas and checking for an exact token
        # match), so this branch is mainly here for API completeness /
        # any future caller that queries genre server-side directly.
        query = query.filter(Game.genre.ilike(f"%{genre}%"))

    games = query.order_by(Game.created_at.desc()).all()
    return jsonify([g.to_dict() for g in games])


@games_bp.route("/genres", methods=["GET"])
def list_genres():
    """Return a distinct, flattened list of individual genres for filter
    UIs. Splits comma-separated multi-genre values ("Action, RPG") back
    into separate entries instead of returning the raw combined string."""
    rows = db.session.query(Game.genre).distinct().all()
    genre_set = set()
    for (raw,) in rows:
        if not raw:
            continue
        for g in raw.split(","):
            g = g.strip()
            if g:
                genre_set.add(g)
    return jsonify(sorted(genre_set))


@games_bp.route("/<int:game_id>", methods=["GET"])
def get_game(game_id):
    game = Game.query.get_or_404(game_id)
    return jsonify(game.to_dict())


@games_bp.route("/", methods=["POST"])
@token_required
def create_game():
    data = request.get_json()
    game = Game(
        title=data["title"],
        genre=data["genre"],
        developer=data["developer"],
        description=data.get("description"),
        size=data.get("size"),
        cover_url=data.get("cover_url"),
        file_url=data.get("file_url"),
    )
    db.session.add(game)
    db.session.commit()
    return jsonify(game.to_dict()), 201


@games_bp.route("/<int:game_id>", methods=["PUT"])
@token_required
def update_game(game_id):
    game = Game.query.get_or_404(game_id)
    data = request.get_json()
    bucket = current_app.config["S3_BUCKET_NAME"]

    # If the cover or file URL is being replaced, clean up the old S3
    # object so swapping a game's file doesn't leave the previous one
    # orphaned in storage.
    new_cover = data.get("cover_url", game.cover_url)
    new_file = data.get("file_url", game.file_url)
    if new_cover != game.cover_url and game.cover_url:
        _delete_from_s3(game.cover_url, bucket)
    if new_file != game.file_url and game.file_url:
        _delete_from_s3(game.file_url, bucket)

    game.title = data.get("title", game.title)
    game.genre = data.get("genre", game.genre)
    game.developer = data.get("developer", game.developer)
    game.description = data.get("description", game.description)
    game.size = data.get("size", game.size)
    game.cover_url = new_cover
    game.file_url = new_file

    db.session.commit()
    return jsonify(game.to_dict())


@games_bp.route("/<int:game_id>", methods=["DELETE"])
@token_required
def delete_game(game_id):
    game = Game.query.get_or_404(game_id)
    bucket = current_app.config["S3_BUCKET_NAME"]

    # Clean up the underlying files before removing the DB record, so
    # deleting a game actually frees the disk space instead of just
    # hiding it from the UI.
    _delete_from_s3(game.cover_url, bucket)
    _delete_from_s3(game.file_url, bucket)

    db.session.delete(game)
    db.session.commit()
    return jsonify({"message": "Game deleted"})


@games_bp.route("/<int:game_id>/download", methods=["GET"])
def download_game(game_id):
    """Generate a pre-signed URL for the game file in S3."""
    game = Game.query.get_or_404(game_id)

    if not game.file_url:
        return jsonify({"error": "No file available for this game"}), 404

    bucket = current_app.config["S3_BUCKET_NAME"]
    s3_key = _extract_s3_key(game.file_url, bucket)

    if not s3_key:
        return jsonify({"error": "Could not resolve file location"}), 500

    s3 = get_s3_client()
    try:
        presigned_url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": bucket, "Key": s3_key},
            ExpiresIn=300,  # 5 minutes
        )
        # Replace internal Docker hostname with localhost for browser access
        presigned_url = presigned_url.replace(
            "http://localstack:4566", "http://localhost:4566"
        )
        return jsonify({"download_url": presigned_url})
    except Exception as e:
        return jsonify({"error": str(e)}), 500