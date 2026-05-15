import logging
import os
import re

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.otp_store import create_otp, verify_otp
from backend.email_service import is_email_configured, send_otp_email

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Smart Diet Planner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def _valid_email(v: str) -> bool:
    return bool(_EMAIL_RE.match(v))


# ─── Health ──────────────────────────────────────────────────────────────────

@app.get("/api/healthz")
def health_check():
    return {"status": "ok"}


# ─── Auth ────────────────────────────────────────────────────────────────────

class SendOtpRequest(BaseModel):
    email: str
    name: str


class VerifyOtpRequest(BaseModel):
    email: str
    otp: str


@app.post("/api/auth/send-otp")
async def send_otp(body: SendOtpRequest):
    from fastapi.responses import JSONResponse

    email = body.email.strip()
    name = body.name.strip()

    if not _valid_email(email):
        return JSONResponse(
            status_code=400,
            content={"error": "invalid_email", "message": "Please provide a valid email address."},
        )
    if not name:
        return JSONResponse(
            status_code=400,
            content={"error": "invalid_name", "message": "Name is required."},
        )

    result = create_otp(email)

    if result.get("too_soon"):
        return JSONResponse(
            status_code=429,
            content={"error": "too_soon", "message": "Please wait 30 seconds before requesting a new code."},
        )

    otp = result["otp"]

    if not is_email_configured():
        logger.warning("SMTP not configured — OTP for %s: %s (demo mode)", email, otp)
        return {"success": True, "demo": True, "_devOtp": otp}

    try:
        send_otp_email(email, otp, name)
        return {"success": True}
    except Exception as exc:
        logger.error("Failed to send OTP email to %s: %s", email, exc)
        return JSONResponse(
            status_code=500,
            content={"error": "email_failed", "message": "Failed to send verification email. Please check your email address and try again."},
        )


@app.post("/api/auth/verify-otp")
def verify_otp_route(body: VerifyOtpRequest):
    from fastapi.responses import JSONResponse

    email = body.email.strip()
    otp = body.otp.strip()

    if not _valid_email(email):
        return JSONResponse(
            status_code=400,
            content={"error": "invalid_email", "message": "Invalid email address."},
        )
    if not re.match(r"^\d{6}$", otp):
        return JSONResponse(
            status_code=400,
            content={"error": "invalid_format", "message": "OTP must be a 6-digit code."},
        )

    result = verify_otp(email, otp)

    match result:
        case "ok":
            return {"success": True}
        case "not_found":
            return JSONResponse(
                status_code=400,
                content={"error": "not_found", "message": "No pending verification for this email. Please request a new code."},
            )
        case "expired":
            return JSONResponse(
                status_code=400,
                content={"error": "expired", "message": "This code has expired. Please request a new one."},
            )
        case "invalid":
            return JSONResponse(
                status_code=400,
                content={"error": "invalid", "message": "Incorrect code. Please try again."},
            )
        case "too_many_attempts":
            return JSONResponse(
                status_code=429,
                content={"error": "too_many_attempts", "message": "Too many incorrect attempts. Please request a new code."},
            )
        case _:
            return JSONResponse(
                status_code=500,
                content={"error": "unknown", "message": "Something went wrong. Please try again."},
            )
