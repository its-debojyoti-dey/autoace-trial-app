import pytest
from app.database import get_database, is_mongo_connected, InMemoryDatabase

def test_get_database_returns_db_instance():
    db = get_database()
    assert db is not None

@pytest.mark.asyncio
async def test_in_memory_database_operations():
    in_mem_db = InMemoryDatabase()
    coll = in_mem_db["evaluations"]
    res = await coll.insert_one({"_id": "123", "score": 95})
    assert res.inserted_id == "123"

    doc = await coll.find_one({"_id": "123"})
    assert doc["score"] == 95

    del_res = await coll.delete_one({"_id": "123"})
    assert del_res.deleted_count == 1
