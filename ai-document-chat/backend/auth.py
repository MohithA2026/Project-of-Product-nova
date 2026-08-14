import os
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from jose import jwt
from argon2 import PasswordHasher

load_dotenv()

JWT_SECRET = os.getenv(
    "JWT_SECRET",
    "development-secret-change-this"
)

ALGORITHM = "HS256"

password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(
    password: str,
    hashed_password: str
) -> bool:

    try:
        return password_hasher.verify(
            hashed_password,
            password
        )

    except Exception:
        return False


def create_token(user_id: str) -> str:

    expire = datetime.now(
        timezone.utc
    ) + timedelta(hours=24)

    payload = {
        "sub": user_id,
        "exp": expire
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=ALGORITHM
    )


def decode_token(token: str):

    return jwt.decode(
        token,
        JWT_SECRET,
        algorithms=[ALGORITHM]
    )