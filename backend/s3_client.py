import boto3
from botocore.config import Config as BotocoreConfig
from flask import current_app


def get_s3_client():
    """Return a boto3 S3 client pointed at LocalStack."""
    app_config = current_app.config
    return boto3.client(
        "s3",
        endpoint_url=app_config["AWS_ENDPOINT_URL"],
        aws_access_key_id=app_config["AWS_ACCESS_KEY_ID"],
        aws_secret_access_key=app_config["AWS_SECRET_ACCESS_KEY"],
        region_name=app_config["AWS_DEFAULT_REGION"],
        config=BotocoreConfig(signature_version="s3v4"),
    )
