from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db
from routes.auth import auth_bp
from routes.games import games_bp
from routes.upload import upload_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for all routes (allow frontend origin)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize extensions
    db.init_app(app)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(games_bp, url_prefix="/api/games")
    app.register_blueprint(upload_bp, url_prefix="/api/upload")

    @app.route("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

if __name__ == "__main__":
    # threaded=True: lets Flask handle multiple requests concurrently, so a
    # big file upload doesn't block auth checks / other API calls behind it.
    #
    # use_reloader=False: debug=True normally restarts the whole process on
    # every file save, which wipes the in-memory _active_tokens set in
    # auth.py and force-logs-out the admin mid-upload. Turning the
    # auto-reloader off (while keeping debug=True for error pages) avoids
    # that. You'll need to manually restart the server after code changes
    # while this is off — that trade-off is worth it for a stable upload/
    # login session during dev.
    app.run(host="0.0.0.0", port=5000, debug=True, threaded=True, use_reloader=False)