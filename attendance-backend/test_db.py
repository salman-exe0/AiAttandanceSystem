from app import create_app
from models.db import db

app = create_app()
with app.app_context():
    try:
        connection = db.engine.connect()
        print("Connection successful!")
        connection.close()
        
        from sqlalchemy import inspect
        inspector = inspect(db.engine)
        print("Tables in database:", inspector.get_table_names())
    except Exception as e:
        print(f"Connection failed: {e}")
