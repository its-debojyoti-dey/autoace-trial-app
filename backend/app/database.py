import os
import logging
from app.config import settings

logger = logging.getLogger(__name__)

try:
    from motor.motor_asyncio import AsyncIOMotorClient
    HAS_MOTOR = True
except ImportError:
    AsyncIOMotorClient = None
    HAS_MOTOR = False


class InMemoryCollection:
    """In-memory collection fallback mimicking Motor/MongoDB async collection methods."""
    def __init__(self, name: str):
        self.name = name
        self.docs = []

    async def insert_one(self, doc: dict):
        self.docs.append(doc)
        class InsertResult:
            inserted_id = doc.get("_id", str(len(self.docs)))
        return InsertResult()

    async def find_one(self, filter_dict: dict = None):
        filter_dict = filter_dict or {}
        for doc in self.docs:
            if all(doc.get(k) == v for k, v in filter_dict.items()):
                return doc
        return None

    def find(self, filter_dict: dict = None):
        filter_dict = filter_dict or {}
        matched = [
            doc for doc in self.docs
            if all(doc.get(k) == v for k, v in filter_dict.items())
        ]
        class Cursor:
            def __init__(self, items):
                self.items = items
            async def to_list(self, length=None):
                return self.items[:length] if length else self.items
        return Cursor(matched)

    async def delete_one(self, filter_dict: dict):
        filter_dict = filter_dict or {}
        for i, doc in enumerate(self.docs):
            if all(doc.get(k) == v for k, v in filter_dict.items()):
                del self.docs[i]
                class DeleteResult:
                    deleted_count = 1
                return DeleteResult()
        class DeleteResult:
            deleted_count = 0
        return DeleteResult()

    async def update_one(self, filter_dict: dict, update_dict: dict, upsert: bool = False):
        filter_dict = filter_dict or {}
        for doc in self.docs:
            if all(doc.get(k) == v for k, v in filter_dict.items()):
                if "$set" in update_dict:
                    doc.update(update_dict["$set"])
                else:
                    doc.update(update_dict)
                class UpdateResult:
                    matched_count = 1
                    modified_count = 1
                return UpdateResult()
        if upsert:
            new_doc = {**filter_dict}
            if "$set" in update_dict:
                new_doc.update(update_dict["$set"])
            else:
                new_doc.update(update_dict)
            self.docs.append(new_doc)
            class UpdateResult:
                matched_count = 0
                modified_count = 1
                upserted_id = new_doc.get("_id")
            return UpdateResult()
        class UpdateResult:
            matched_count = 0
            modified_count = 0
        return UpdateResult()


class InMemoryDatabase:
    """In-memory database fallback when MongoDB is disconnected or unavailable."""
    def __init__(self):
        self.collections = {}

    def get_collection(self, name: str):
        if name not in self.collections:
            self.collections[name] = InMemoryCollection(name)
        return self.collections[name]

    def __getitem__(self, name: str):
        return self.get_collection(name)

    async def command(self, cmd: str, *args, **kwargs):
        if cmd == "ping":
            return {"ok": 1.0}
        return {}


client = None
db = None
_is_connected = False


def get_database():
    """Returns MongoDB database instance or in-memory fallback if disconnected."""
    global db, client, _is_connected
    mongodb_uri = getattr(settings, "MONGODB_URI", "")
    use_in_memory = os.getenv("TESTING", "0") == "1" or not mongodb_uri or not HAS_MOTOR
    
    if use_in_memory:
        if not isinstance(db, InMemoryDatabase):
            db = InMemoryDatabase()
            _is_connected = False
        return db
        
    try:
        if client is None:
            client = AsyncIOMotorClient(
                mongodb_uri,
                serverSelectionTimeoutMS=2000,
                connectTimeoutMS=2000,
                socketTimeoutMS=2000
            )
            # Fetch database from URI or default database
            db = client.get_default_database() if client.get_default_database() is not None else client["autoace"]
            _is_connected = True
        return db
    except Exception as e:
        logger.warning(f"MongoDB connection failed: {e}. Falling back to in-memory store.")
        db = InMemoryDatabase()
        _is_connected = False
        return db




def is_mongo_connected() -> bool:
    """Returns True if connected to MongoDB, False if operating on in-memory fallback."""
    return _is_connected
