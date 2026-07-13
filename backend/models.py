from datetime import datetime
from extensions import db


class Game(db.Model):
    __tablename__ = "games"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    genre = db.Column(db.String(100), nullable=False)
    developer = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    size = db.Column(db.String(50), nullable=True)   # e.g. "2.3 GB"
    cover_url = db.Column(db.String(500), nullable=True)
    file_url = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "genre": self.genre,
            "developer": self.developer,
            "description": self.description,
            "size": self.size,
            "cover_url": self.cover_url,
            "file_url": self.file_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
