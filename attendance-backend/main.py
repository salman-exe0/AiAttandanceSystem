from firebase_functions import https_fn
from app import create_app

# Create the Flask app
flask_app = create_app()

@https_fn.on_request()
def api(req: https_fn.Request) -> https_fn.Response:
    with flask_app.request_context(req.environ):
        return flask_app.full_dispatch_request()
