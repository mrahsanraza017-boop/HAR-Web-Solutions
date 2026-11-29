import os
import smtplib
import asyncio
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Dict, Any, Optional, List

from app.config import settings

logger = logging.getLogger("email_service")

def generate_email_html(user_name: str, code: str, purpose: str, is_admin: bool) -> str:
    portal_name = "Admin Security Portal" if is_admin else "Client Project Portal"
    if purpose == "reset":
        title_text = "Password Reset Request"
        action_desc = f"We received a request to reset your password for the {portal_name}. Use the 6-digit verification code below to set your new password:"
        badge_color = "#f97316" # Orange
    elif purpose == "new_device":
        title_text = "⚠️ New Device Authorization Code"
        action_desc = f"A login attempt was detected from a NEW unrecognized device or browser for your {portal_name}. To authorize this device, please enter the one-time clearance code below:"
        badge_color = "#f43f5e" # Rose / Shield Alert
    else:
        title_text = "Email Verification Required"
        action_desc = f"Thank you for registering with {settings.BUSINESS_NAME}. To activate your secure access to the {portal_name}, please verify your email with the one-time security code below:"
        badge_color = "#06b6d4" # Cyan

    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title_text}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #030712; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #030712; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 580px; background: #0f172a; border-radius: 24px; border: 1px solid #1e293b; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #0e7490 0%, #1e1b4b 100%); padding: 36px 32px; text-align: center;">
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin: 0 auto 16px auto;">
                <tr>
                  <td style="width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%); text-align: center; vertical-align: middle; font-weight: 900; font-size: 18px; color: #020617; box-shadow: 0 4px 14px rgba(6, 182, 212, 0.4);">
                    HAR
                  </td>
                </tr>
              </table>
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">{settings.BUSINESS_NAME}</h1>
              <p style="margin: 6px 0 0 0; font-size: 13px; color: #a5f3fc; font-weight: 500;">{portal_name}</p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 36px 32px;">
              <p style="margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #ffffff;">Hello {user_name},</p>
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #94a3b8;">
                {action_desc}
              </p>

              <!-- Verification Code Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 28px 0;">
                <tr>
                  <td align="center" style="background: #020617; border: 2px dashed {badge_color}; border-radius: 16px; padding: 22px;">
                    <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #94a3b8; margin-bottom: 8px; font-weight: 700;">One-Time Verification Code</span>
                    <span style="display: inline-block; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 36px; font-weight: 900; letter-spacing: 0.28em; color: #38bdf8; text-shadow: 0 0 20px rgba(56, 189, 248, 0.3); padding-left: 0.28em;">
                      {code}
                    </span>
                    <span style="display: block; font-size: 11px; color: #cbd5e1; margin-top: 8px;">Valid for <strong>15 minutes</strong> • Single use</span>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 12px 0; font-size: 13px; line-height: 1.5; color: #64748b;">
                If you did not make this request or have questions, you can safely ignore this email or contact support directly at <a href="mailto:support@harwebsolutions.site" style="color: #38bdf8; text-decoration: none;">support@harwebsolutions.site</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background: #090d16; padding: 24px 32px; border-top: 1px solid #1e293b; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 700; color: #e2e8f0;">
                {settings.BUSINESS_NAME} &bull; {settings.BUSINESS_OWNER}
              </p>
              <p style="margin: 0; font-size: 11px; color: #64748b;">
                Senior Full-Stack AI Engineer & Autonomous Digital Solutions
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

def _send_sync_smtp(to_email: str, subject: str, html_content: str) -> bool:
    """Synchronous SMTP mail delivery worker intended for asyncio.to_thread."""
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    from_addr = settings.SMTP_FROM or f"{settings.BUSINESS_NAME} <{settings.SMTP_USER}>"
    msg["From"] = from_addr
    msg["To"] = to_email

    # Attach HTML
    part = MIMEText(html_content, "html")
    msg.attach(part)

    port = settings.SMTP_PORT or 587
    
    if port == 465:
        # SSL
        with smtplib.SMTP_SSL(settings.SMTP_HOST, port, timeout=12) as server:
            if settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(from_addr, [to_email], msg.as_string())
    else:
        # TLS / Plain
        with smtplib.SMTP(settings.SMTP_HOST, port, timeout=12) as server:
            if settings.SMTP_TLS:
                server.starttls()
            if settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(from_addr, [to_email], msg.as_string())
    
    return True

async def send_verification_email(
    to_email: str, 
    code: str, 
    user_name: str = "Client", 
    purpose: str = "register", 
    is_admin: bool = False
) -> Dict[str, Any]:
    """
    Sends a styled one-time verification code email.
    If SMTP server is configured, sends via live email.
    If SMTP server is not yet configured, cleanly logs the code and returns debug preview.
    """
    to_email = to_email.strip()
    portal_type = "Admin Portal" if is_admin else "Client Portal"
    
    if purpose == "reset":
        subject = f"[{settings.BUSINESS_NAME}] Password Reset Code for {portal_type}: {code}"
    elif purpose == "new_device":
        subject = f"[{settings.BUSINESS_NAME}] ⚠️ New Device Verification Code: {code}"
    else:
        subject = f"[{settings.BUSINESS_NAME}] Email Verification Code for {portal_type}: {code}"

    html_body = generate_email_html(user_name, code, purpose, is_admin)

    is_smtp_ready = bool(settings.SMTP_HOST and settings.SMTP_USER)
    sent_successfully = False
    delivery_error = None

    if is_smtp_ready:
        try:
            sent_successfully = await asyncio.to_thread(_send_sync_smtp, to_email, subject, html_body)
            logger.info(f"Sent verification email to {to_email} via SMTP ({settings.SMTP_HOST})")
        except Exception as e:
            delivery_error = str(e)
            logger.error(f"Failed to send email via SMTP to {to_email}: {e}")

    # Log verification code for audit trail & server-side diagnostics
    logger.info(f"[AUTH CODE] [{portal_type}] [{purpose.upper()}] Code for {to_email}: {code} (SMTP sent={sent_successfully})")

    if not is_smtp_ready:
        logger.warning(f"SMTP is not configured! Cannot send real email to {to_email}. Please set SMTP_HOST, SMTP_USER, SMTP_PASSWORD in Settings or .env.")
        return {
            "success": False,
            "sent_via_smtp": False,
            "delivery_error": "SMTP server not configured in .env",
            "smtp_configured": False,
            "email": to_email,
            "message": f"SMTP mail server is not yet configured. Please configure your SMTP server (e.g. Gmail App Password or Hostinger mail) in Settings to deliver verification emails to {to_email}."
        }

    if not sent_successfully:
        return {
            "success": False,
            "sent_via_smtp": False,
            "delivery_error": delivery_error,
            "smtp_configured": True,
            "email": to_email,
            "message": f"Failed to send email via SMTP ({delivery_error or 'Connection failed'}). Please check your SMTP settings."
        }

    return {
        "success": True,
        "sent_via_smtp": True,
        "delivery_error": None,
        "smtp_configured": True,
        "email": to_email,
        "message": f"A 6-digit verification code has been sent to {to_email}. Please check your inbox (and spam folder)."
    }

async def send_project_creation_notifications(
    client_name: str,
    client_email: str,
    project_title: str,
    services_list: List[str],
    requirements: str,
    logo_url: Optional[str] = None,
    attachments_count: int = 0
):
    """Dispatches notification emails to admin and confirmation to client."""
    is_smtp_ready = bool(settings.SMTP_HOST and settings.SMTP_USER)
    if not is_smtp_ready:
        return
    admin_email = getattr(settings, "ADMIN_EMAIL", None) or "meharhammad994@gmail.com"
    # 1. Admin Email
    admin_subject = f"[{settings.BUSINESS_NAME}] 🚀 New Project Brief: {project_title} by {client_name}"
    services_html = "".join([f"<li style='margin-bottom:4px;'><strong>{s}</strong></li>" for s in services_list])
    admin_html = f"""
    <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 16px;'>
        <h2 style='color: #38bdf8; margin-top: 0;'>New Project Brief Submitted</h2>
        <p>A client has launched a new project sprint from the Client Portal:</p>
        <div style='background: #1e293b; padding: 16px; border-radius: 12px; margin: 16px 0;'>
            <p style='margin: 4px 0;'><strong>Client:</strong> {client_name} ({client_email})</p>
            <p style='margin: 4px 0;'><strong>Project Title:</strong> {project_title}</p>
            <p style='margin: 4px 0;'><strong>Services Requested:</strong></p>
            <ul style='margin: 4px 0; padding-left: 20px;'>{services_html}</ul>
            <p style='margin: 4px 0;'><strong>Brand Logo:</strong> {'Provided (' + logo_url + ')' if logo_url else 'None provided'}</p>
            <p style='margin: 4px 0;'><strong>Attached Files/Media:</strong> {attachments_count} file(s)</p>
        </div>
        <div style='background: #1e293b; padding: 16px; border-radius: 12px; margin: 16px 0;'>
            <p style='margin-top: 0;'><strong>Requirements & Scope:</strong></p>
            <p style='white-space: pre-wrap; color: #cbd5e1;'>{requirements}</p>
        </div>
        <p style='color: #94a3b8; font-size: 12px;'>Log in to your Admin Studio to manage this client project.</p>
    </div>
    """
    try:
        await asyncio.to_thread(_send_sync_smtp, admin_email, admin_subject, admin_html)
    except Exception as e:
        logger.error(f"Failed to send admin project notification: {e}")

    # 2. Client Confirmation Email
    client_subject = f"[{settings.BUSINESS_NAME}] We've Received Your Project Brief: {project_title}"
    client_html = f"""
    <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 16px;'>
        <h2 style='color: #38bdf8; margin-top: 0;'>Project Brief Received!</h2>
        <p>Hi {client_name},</p>
        <p>Thank you for submitting your project brief with {settings.BUSINESS_NAME}. Hafiz Ahmad Raza and our engineering team are reviewing your requirements and assets.</p>
        <div style='background: #1e293b; padding: 16px; border-radius: 12px; margin: 16px 0;'>
            <p style='margin: 4px 0;'><strong>Project:</strong> {project_title}</p>
            <p style='margin: 4px 0;'><strong>Status:</strong> Under Engineering Review</p>
            <p style='margin: 4px 0;'><strong>Lead Architect:</strong> Hafiz Ahmad Raza</p>
        </div>
        <p>You can track real-time milestones and deliverables anytime in your <strong>Client Portal</strong>.</p>
        <p style='color: #94a3b8; font-size: 12px;'>Best regards,<br/>Hafiz Ahmad Raza & the HAR Web Solutions Team</p>
    </div>
    """
    try:
        await asyncio.to_thread(_send_sync_smtp, client_email, client_subject, client_html)
    except Exception as e:
        logger.error(f"Failed to send client confirmation email: {e}")
