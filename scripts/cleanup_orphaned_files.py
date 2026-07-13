#!/usr/bin/env python3
"""
cleanup_orphaned_files.py
--------------------------
Finds S3 objects (covers/ and games/ prefixes) in LocalStack that are NOT
referenced by any Game record in the PostgreSQL database.

Usage:
    # Dry-run — just list orphaned keys (no deletion)
    python scripts/cleanup_orphaned_files.py

    # Actually delete the orphaned objects
    python scripts/cleanup_orphaned_files.py --delete

Requirements:
    pip install boto3 psycopg2-binary python-dotenv

The script reads connection settings from the .env file in the project root,
so run it from the repo root or set the env vars manually.
"""

import argparse
import os
import sys

# ── Allow running from repo root: python scripts/cleanup_orphaned_files.py ──
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

import boto3
from botocore.config import Config as BotocoreConfig
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

# ── Config ──────────────────────────────────────────────────────────────────
BUCKET       = os.environ.get("S3_BUCKET_NAME",   "game-library-bucket")
ENDPOINT_URL = os.environ.get("AWS_ENDPOINT_URL", "http://localhost:4566")
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://admin:admin123@localhost:5432/gamelibrary",
)


def get_s3_keys() -> set[str]:
    """List all keys under covers/ and games/ in the bucket."""
    s3 = boto3.client(
        "s3",
        endpoint_url=ENDPOINT_URL,
        aws_access_key_id=os.environ.get("AWS_ACCESS_KEY_ID", "test"),
        aws_secret_access_key=os.environ.get("AWS_SECRET_ACCESS_KEY", "test"),
        region_name=os.environ.get("AWS_DEFAULT_REGION", "us-east-1"),
        config=BotocoreConfig(signature_version="s3v4"),
    )
    keys: set[str] = set()
    for prefix in ("covers/", "games/"):
        paginator = s3.get_paginator("list_objects_v2")
        for page in paginator.paginate(Bucket=BUCKET, Prefix=prefix):
            for obj in page.get("Contents", []):
                keys.add(obj["Key"])
    return keys


def get_referenced_keys() -> set[str]:
    """Extract S3 keys from cover_url and file_url columns in the DB."""
    import psycopg2  # type: ignore

    conn = psycopg2.connect(DATABASE_URL)
    cur  = conn.cursor()
    cur.execute("SELECT cover_url, file_url FROM games")
    rows = cur.fetchall()
    cur.close()
    conn.close()

    marker = f"/{BUCKET}/"
    keys: set[str] = set()
    for row in rows:
        for url in row:
            if url and marker in url:
                keys.add(url.split(marker, 1)[-1])
    return keys


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove orphaned S3 files from LocalStack.")
    parser.add_argument("--delete", action="store_true", help="Actually delete (default: dry-run)")
    args = parser.parse_args()

    print(f"Bucket     : {BUCKET}")
    print(f"Endpoint   : {ENDPOINT_URL}")
    print(f"Database   : {DATABASE_URL}\n")

    s3_keys    = get_s3_keys()
    ref_keys   = get_referenced_keys()
    orphans    = s3_keys - ref_keys

    print(f"Objects in S3   : {len(s3_keys)}")
    print(f"Referenced in DB: {len(ref_keys)}")
    print(f"Orphaned objects: {len(orphans)}\n")

    if not orphans:
        print("✓ No orphaned files found.")
        return

    for key in sorted(orphans):
        print(f"  {'DELETE' if args.delete else 'WOULD DELETE':12s}  {key}")

    if args.delete:
        s3 = boto3.client(
            "s3",
            endpoint_url=ENDPOINT_URL,
            aws_access_key_id=os.environ.get("AWS_ACCESS_KEY_ID", "test"),
            aws_secret_access_key=os.environ.get("AWS_SECRET_ACCESS_KEY", "test"),
            region_name=os.environ.get("AWS_DEFAULT_REGION", "us-east-1"),
            config=BotocoreConfig(signature_version="s3v4"),
        )
        s3.delete_objects(
            Bucket=BUCKET,
            Delete={"Objects": [{"Key": k} for k in orphans]},
        )
        print(f"\n✓ Deleted {len(orphans)} orphaned object(s).")
    else:
        print("\n(Dry-run — pass --delete to actually remove them)")


if __name__ == "__main__":
    main()
