import os
import pytest

from app.config import settings

@pytest.fixture(autouse=True)
def set_testing_env():
    os.environ["TESTING"] = "1"
    os.environ["CLERK_SECRET_KEY"] = ""
    settings.CLERK_SECRET_KEY = ""


