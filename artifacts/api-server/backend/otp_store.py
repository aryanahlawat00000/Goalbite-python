import hashlib
import secrets
import time
from threading import Lock
from dataclasses import dataclass, field

OTP_TTL_SECS = 5 * 60
RESEND_COOLDOWN_SECS = 30
MAX_ATTEMPTS = 5


@dataclass
class OtpRecord:
    hashed_otp: str
    expires_at: float
    sent_at: float
    attempts: int = 0


_store: dict[str, OtpRecord] = {}
_lock = Lock()


def _generate_otp() -> str:
    return str(secrets.randbelow(900_000) + 100_000)


def _hash_otp(otp: str) -> str:
    return hashlib.sha256(otp.encode()).hexdigest()


def create_otp(email: str) -> dict:
    key = email.lower()
    now = time.time()

    with _lock:
        existing = _store.get(key)
        if existing and (now - existing.sent_at) < RESEND_COOLDOWN_SECS:
            return {"too_soon": True}

        otp = _generate_otp()
        _store[key] = OtpRecord(
            hashed_otp=_hash_otp(otp),
            expires_at=now + OTP_TTL_SECS,
            sent_at=now,
        )
        return {"otp": otp}


def verify_otp(email: str, otp: str) -> str:
    key = email.lower()
    now = time.time()

    with _lock:
        record = _store.get(key)

        if not record:
            return "not_found"
        if now > record.expires_at:
            del _store[key]
            return "expired"
        if record.attempts >= MAX_ATTEMPTS:
            del _store[key]
            return "too_many_attempts"
        if _hash_otp(otp) != record.hashed_otp:
            record.attempts += 1
            return "invalid"

        del _store[key]
        return "ok"


def clear_otp(email: str) -> None:
    key = email.lower()
    with _lock:
        _store.pop(key, None)
