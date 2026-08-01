import pytest
from fastapi import HTTPException
from app.auth import verify_token
from app.config import settings

class DummyCredentials:
    def __init__(self, credentials: str):
        self.credentials = credentials

@pytest.mark.asyncio
async def test_verify_token_missing():
    with pytest.raises(HTTPException) as exc_info:
        await verify_token(None)
    assert exc_info.value.status_code == 401

@pytest.mark.asyncio
async def test_verify_token_empty():
    with pytest.raises(HTTPException) as exc_info:
        await verify_token(DummyCredentials(""))
    assert exc_info.value.status_code == 401

@pytest.mark.asyncio
async def test_verify_token_valid_string():
    res = await verify_token(DummyCredentials("mock_jwt_token"))
    assert res is not None
