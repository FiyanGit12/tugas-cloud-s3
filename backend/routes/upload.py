# routes/upload.py
import uuid
from flask import Blueprint, request, jsonify, current_app
from routes.auth import token_required
from s3_client import get_s3_client

upload_bp = Blueprint("upload", __name__)

ALLOWED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}
ALLOWED_FILE_EXTENSIONS = {"zip", "rar", "exe", "apk", "iso", "7z", "tar", "gz"}


def allowed_image(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_FILE_EXTENSIONS


def upload_to_s3(file, folder: str) -> str:
    """Upload a file object to S3 and return its public URL."""
    bucket = current_app.config["S3_BUCKET_NAME"]
    ext = file.filename.rsplit(".", 1)[1].lower()
    key = f"{folder}/{uuid.uuid4()}.{ext}"

    s3 = get_s3_client()
    s3.upload_fileobj(
        file,
        bucket,
        key,
        ExtraArgs={"ACL": "public-read", "ContentType": file.content_type},
    )

    # Build public URL using the LocalStack public endpoint
    public_url = current_app.config["S3_PUBLIC_URL"]
    return f"{public_url}/{bucket}/{key}"


@upload_bp.route("/cover", methods=["POST"])
@token_required
def upload_cover():
    """Upload a cover image to S3/covers folder."""
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not allowed_image(file.filename):
        return jsonify({"error": "File type not allowed. Use png, jpg, jpeg, webp, or gif"}), 400

    try:
        url = upload_to_s3(file, "covers")
        return jsonify({"url": url})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@upload_bp.route("/file", methods=["POST"])
@token_required
def upload_file():
    """Upload a game file to S3/games folder."""
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "File type not allowed. Use zip, rar, exe, apk, iso, 7z"}), 400

    try:
        url = upload_to_s3(file, "games")
        return jsonify({"url": url})
    except Exception as e:
        return jsonify({"error": str(e)}), 500