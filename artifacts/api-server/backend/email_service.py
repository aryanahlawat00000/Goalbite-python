import os
import smtplib
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

logger = logging.getLogger(__name__)

SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_EMAIL = os.environ.get("SMTP_EMAIL", "")
SMTP_PASS = os.environ.get("SMTP_PASS", "")


def is_email_configured() -> bool:
    return bool(SMTP_EMAIL and SMTP_PASS)


def _build_html(name: str, otp: str) -> str:
    first = name.split()[0] if name else "there"
    return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify your email – Smart Diet Planner</title>
</head>
<body style="margin:0;padding:0;background:#030712;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#030712;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:480px;background:#111827;border-radius:16px;border:1px solid rgba(255,255,255,0.08);overflow:hidden;">
          <tr>
            <td style="background:linear-gradient(135deg,#10b981,#0d9488);padding:28px 32px;text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:10px;">
                <span style="font-size:22px;">🥗</span>
                <span style="color:#fff;font-size:18px;font-weight:700;letter-spacing:-0.3px;">Smart Diet Planner</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px;">
              <p style="margin:0 0 8px;color:#d1fae5;font-size:22px;font-weight:700;">Hi {first} 👋</p>
              <p style="margin:0 0 28px;color:#9ca3af;font-size:15px;line-height:1.6;">
                Use the code below to verify your email address and complete your Smart Diet Planner sign-up.
                This code expires in <strong style="color:#34d399;">5 minutes</strong>.
              </p>
              <div style="background:#0f172a;border:1px solid rgba(16,185,129,0.3);border-radius:12px;padding:24px;text-align:center;margin-bottom:28px;">
                <p style="margin:0 0 6px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Verification Code</p>
                <p style="margin:0;font-size:40px;font-weight:800;letter-spacing:10px;color:#10b981;font-family:'Courier New',monospace;">{otp}</p>
              </div>
              <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.6;">
                If you didn't request this, you can safely ignore this email — no account will be created.<br/><br/>
                Do not share this code with anyone.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
              <p style="margin:0;color:#374151;font-size:12px;">© 2025 Smart Diet Planner — Built for healthy living.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def send_otp_email(to: str, otp: str, name: str) -> None:
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"{otp} — Your verification code"
    msg["From"] = f'"Smart Diet Planner" <{SMTP_EMAIL}>'
    msg["To"] = to

    plain = (
        f"Hi {name},\n\n"
        f"Your Smart Diet Planner verification code is: {otp}\n\n"
        "This code expires in 5 minutes. Do not share it with anyone.\n\n"
        "If you didn't request this, ignore this email."
    )

    msg.attach(MIMEText(plain, "plain"))
    msg.attach(MIMEText(_build_html(name, otp), "html"))

    use_ssl = SMTP_PORT == 465
    if use_ssl:
        with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
            server.login(SMTP_EMAIL, SMTP_PASS)
            server.sendmail(SMTP_EMAIL, to, msg.as_string())
    else:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASS)
            server.sendmail(SMTP_EMAIL, to, msg.as_string())

    logger.info("OTP email sent to %s", to)
