"""
init_db.py
Run once at container startup to:
  1. Create PostgreSQL tables
  2. Create the S3 bucket in LocalStack
"""
import time
import boto3
from botocore.config import Config as BotocoreConfig
from botocore.exceptions import ClientError
from app import create_app
from extensions import db
from config import Config


def wait_for_localstack(endpoint_url: str, retries: int = 20, delay: int = 3):
    """Poll LocalStack health endpoint until it is ready."""
    import urllib.request
    import urllib.error

    url = f"{endpoint_url}/_localstack/health"
    for i in range(retries):
        try:
            with urllib.request.urlopen(url, timeout=3) as resp:
                if resp.status == 200:
                    print("LocalStack is ready.")
                    return True
        except Exception:
            print(f"Waiting for LocalStack... ({i + 1}/{retries})")
            time.sleep(delay)
    raise RuntimeError("LocalStack did not become ready in time.")


def create_s3_bucket():
    cfg = Config()
    wait_for_localstack(cfg.AWS_ENDPOINT_URL)

    client = boto3.client(
        "s3",
        endpoint_url=cfg.AWS_ENDPOINT_URL,
        aws_access_key_id=cfg.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=cfg.AWS_SECRET_ACCESS_KEY,
        region_name=cfg.AWS_DEFAULT_REGION,
        config=BotocoreConfig(signature_version="s3v4"),
    )

    bucket = cfg.S3_BUCKET_NAME
    try:
        client.head_bucket(Bucket=bucket)
        print(f"Bucket '{bucket}' already exists.")
    except ClientError:
        client.create_bucket(Bucket=bucket)
        # Allow public read so cover images can be served directly
        client.put_bucket_acl(Bucket=bucket, ACL="public-read")
        print(f"Bucket '{bucket}' created.")


if __name__ == "__main__":
    flask_app = create_app()
    with flask_app.app_context():
        db.create_all()
        print("Database tables created.")

    create_s3_bucket()
    print("Initialisation complete.")
