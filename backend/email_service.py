"""
Zoho Email Service for WealthSage Notifications
"""

import os
import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from typing import List, Optional, Dict, Any
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class ZohoEmailService:
    def __init__(self):
        # Fixed SMTP configuration (Zoho India DC). Keeping creds in file as requested.
        self.smtp_server = "smtp.zoho.in"
        self.smtp_port = 465  # Implicit SSL
        self.email = "contact@projectmart.in"
        self.password = "K5xS ZyXc Fkep"  # App password
        self.from_name = "WealthSage"

        # Enable only if both email and password are set
        if not self.email or not self.password:
            logger.warning("Zoho email credentials not configured. Email notifications will be disabled.")
            self.enabled = False
        else:
            self.enabled = True

    def send_email(
        self,
        to_email: str,
        subject: str,
        body: str,
        is_html: bool = True,
        attachments: Optional[List[Dict[str, Any]]] = None
    ) -> bool:
        """Send email via Zoho SMTP"""
        if not self.enabled:
            logger.warning("Email service not enabled. Skipping email send.")
            return False

        try:
            # Create message
            msg = MIMEMultipart()
            msg['From'] = f"{self.from_name} <{self.email}>"
            msg['To'] = to_email
            msg['Subject'] = subject

            # Add body
            if is_html:
                msg.attach(MIMEText(body, 'html'))
            else:
                msg.attach(MIMEText(body, 'plain'))

            # Add attachments if any
            if attachments:
                for attachment in attachments:
                    self._add_attachment(msg, attachment)

            # Create secure connection and send email
            context = ssl.create_default_context()
            timeout_seconds = 20

            def send_via_tls() -> bool:
                with smtplib.SMTP(self.smtp_server, self.smtp_port, timeout=timeout_seconds) as server:
                    server.ehlo()
                    server.starttls(context=context)
                    server.ehlo()
                    server.login(self.email, self.password)
                    server.send_message(msg)
                return True

            def send_via_ssl() -> bool:
                with smtplib.SMTP_SSL(self.smtp_server, 465, context=context, timeout=timeout_seconds) as server:
                    server.ehlo()
                    server.login(self.email, self.password)
                    server.send_message(msg)
                return True

            sent = False
            if self.smtp_port == 465:
                # Use implicit SSL
                sent = send_via_ssl()
            else:
                try:
                    sent = send_via_tls()
                except smtplib.SMTPServerDisconnected as e:
                    logger.warning(f"TLS connection dropped unexpectedly: {e}. Retrying with SSL on port 465...")
                    sent = send_via_ssl()

            logger.info(f"Email sent successfully to {to_email}")
            return sent

        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            return False

    def _add_attachment(self, msg: MIMEMultipart, attachment: Dict[str, Any]):
        """Add attachment to email message"""
        try:
            filename = attachment.get('filename')
            content = attachment.get('content')
            content_type = attachment.get('content_type', 'application/octet-stream')

            part = MIMEBase('application', 'octet-stream')
            part.set_payload(content)
            encoders.encode_base64(part)
            part.add_header(
                'Content-Disposition',
                f'attachment; filename= {filename}'
            )
            msg.attach(part)
        except Exception as e:
            logger.error(f"Failed to add attachment {attachment.get('filename', 'unknown')}: {e}")

    def send_welcome_email(self, user_email: str, user_name: str) -> bool:
        """Send welcome email to new user"""
        subject = "Welcome to WealthSage! 🎉"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .button {{ display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
                .feature {{ margin: 20px 0; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to WealthSage! 💰</h1>
                    <p>Your Personal Finance Management Platform</p>
                </div>
                <div class="content">
                    <h2>Hello {user_name}!</h2>
                    <p>Welcome to WealthSage, your comprehensive personal finance management platform. We're excited to help you take control of your financial future!</p>
                    
                    <div class="feature">
                        <h3>📊 Track Your Finances</h3>
                        <p>Monitor your income, expenses, and investments in one place.</p>
                    </div>
                    
                    <div class="feature">
                        <h3>🎯 Set Financial Goals</h3>
                        <p>Create and track progress towards your financial objectives.</p>
                    </div>
                    
                    <div class="feature">
                        <h3>📈 Investment Portfolio</h3>
                        <p>Manage your stock holdings and watchlist with real-time data.</p>
                    </div>
                    
                    <div class="feature">
                        <h3>🤖 AI Financial Advisor</h3>
                        <p>Get personalized financial advice and insights.</p>
                    </div>
                    
                    <p>Ready to get started? Log in to your account and begin your financial journey!</p>
                    
                    <a href="http://localhost:5173/login" class="button">Get Started</a>
                    
                    <p>If you have any questions, feel free to reach out to our support team.</p>
                    
                    <p>Best regards,<br>The WealthSage Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body)

    def send_password_reset_email(self, user_email: str, reset_token: str, user_name: str) -> bool:
        """Send password reset email"""
        subject = "Reset Your WealthSage Password"
        
        reset_url = f"http://localhost:5173/reset-password?token={reset_token}"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #f8f9fa; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: white; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e9ecef; }}
                .button {{ display: inline-block; background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
                .warning {{ background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <h2>Hello {user_name}!</h2>
                    <p>We received a request to reset your WealthSage account password.</p>
                    
                    <p>Click the button below to reset your password:</p>
                    
                    <a href="{reset_url}" class="button">Reset Password</a>
                    
                    <div class="warning">
                        <strong>Security Notice:</strong> This link will expire in 1 hour for security reasons. If you didn't request this password reset, please ignore this email.
                    </div>
                    
                    <p>If the button doesn't work, copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #666;">{reset_url}</p>
                    
                    <p>Best regards,<br>The WealthSage Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body)

    def send_goal_achievement_email(self, user_email: str, user_name: str, goal_title: str, goal_amount: float) -> bool:
        """Send goal achievement notification email"""
        subject = "🎉 Goal Achieved! Congratulations!"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .celebration {{ font-size: 48px; text-align: center; margin: 20px 0; }}
                .goal-details {{ background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #28a745; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Goal Achieved! 🎉</h1>
                </div>
                <div class="content">
                    <div class="celebration">🎊</div>
                    <h2>Congratulations {user_name}!</h2>
                    <p>You've successfully achieved one of your financial goals!</p>
                    
                    <div class="goal-details">
                        <h3>Goal Details:</h3>
                        <p><strong>Goal:</strong> {goal_title}</p>
                        <p><strong>Amount:</strong> ${goal_amount:,.2f}</p>
                        <p><strong>Achieved on:</strong> {datetime.now().strftime('%B %d, %Y')}</p>
                    </div>
                    
                    <p>This is a significant milestone in your financial journey. Keep up the great work!</p>
                    
                    <p>Ready to set your next goal? Log in to WealthSage and continue building your financial future.</p>
                    
                    <a href="http://localhost:5173/savings" class="button" style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View Goals</a>
                    
                    <p>Best regards,<br>The WealthSage Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body)

    def send_budget_alert_email(self, user_email: str, user_name: str, category: str, spent: float, budget: float) -> bool:
        """Send budget alert email"""
        percentage = (spent / budget) * 100
        
        if percentage >= 100:
            subject = "⚠️ Budget Exceeded!"
            alert_type = "exceeded"
        elif percentage >= 80:
            subject = "⚠️ Budget Warning - 80% Used"
            alert_type = "warning"
        else:
            return False  # Don't send alert for normal usage
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: {'#dc3545' if alert_type == 'exceeded' else '#ffc107'}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .alert {{ background: {'#f8d7da' if alert_type == 'exceeded' else '#fff3cd'}; border: 1px solid {'#f5c6cb' if alert_type == 'exceeded' else '#ffeaa7'}; padding: 20px; border-radius: 5px; margin: 20px 0; }}
                .progress-bar {{ background: #e9ecef; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0; }}
                .progress-fill {{ background: {'#dc3545' if alert_type == 'exceeded' else '#ffc107'}; height: 100%; width: {min(percentage, 100)}%; transition: width 0.3s ease; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{'Budget Exceeded!' if alert_type == 'exceeded' else 'Budget Warning'}</h1>
                </div>
                <div class="content">
                    <h2>Hello {user_name}!</h2>
                    
                    <div class="alert">
                        <h3>Budget Alert for {category}</h3>
                        <p><strong>Budget:</strong> ${budget:,.2f}</p>
                        <p><strong>Spent:</strong> ${spent:,.2f}</p>
                        <p><strong>Percentage Used:</strong> {percentage:.1f}%</p>
                        
                        <div class="progress-bar">
                            <div class="progress-fill"></div>
                        </div>
                    </div>
                    
                    <p>You have {'exceeded' if alert_type == 'exceeded' else 'used 80% of'} your budget for <strong>{category}</strong>.</p>
                    
                    <p>Consider reviewing your spending in this category and adjusting your budget if needed.</p>
                    
                    <a href="http://localhost:5173/budget" class="button" style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View Budget</a>
                    
                    <p>Best regards,<br>The WealthSage Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body)

    def send_weekly_summary_email(self, user_email: str, user_name: str, summary_data: Dict[str, Any]) -> bool:
        """Send weekly financial summary email"""
        subject = "📊 Your Weekly Financial Summary"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .summary-card {{ background: white; padding: 20px; border-radius: 5px; margin: 15px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .metric {{ display: flex; justify-content: space-between; margin: 10px 0; }}
                .metric-value {{ font-weight: bold; color: #667eea; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Weekly Financial Summary</h1>
                    <p>Here's how you did this week</p>
                </div>
                <div class="content">
                    <h2>Hello {user_name}!</h2>
                    <p>Here's your financial summary for the week of {datetime.now().strftime('%B %d, %Y')}:</p>
                    
                    <div class="summary-card">
                        <h3>💰 Income & Expenses</h3>
                        <div class="metric">
                            <span>Total Income:</span>
                            <span class="metric-value">${summary_data.get('total_income', 0):,.2f}</span>
                        </div>
                        <div class="metric">
                            <span>Total Expenses:</span>
                            <span class="metric-value">${summary_data.get('total_expenses', 0):,.2f}</span>
                        </div>
                        <div class="metric">
                            <span>Net Worth Change:</span>
                            <span class="metric-value" style="color: {'#28a745' if summary_data.get('net_worth', 0) >= 0 else '#dc3545'};">
                                ${summary_data.get('net_worth', 0):,.2f}
                            </span>
                        </div>
                    </div>
                    
                    <div class="summary-card">
                        <h3>🎯 Goals Progress</h3>
                        <div class="metric">
                            <span>Active Goals:</span>
                            <span class="metric-value">{summary_data.get('active_goals', 0)}</span>
                        </div>
                        <div class="metric">
                            <span>Goals Completed:</span>
                            <span class="metric-value">{summary_data.get('completed_goals', 0)}</span>
                        </div>
                    </div>
                    
                    <div class="summary-card">
                        <h3>📈 Investments</h3>
                        <div class="metric">
                            <span>Portfolio Value:</span>
                            <span class="metric-value">${summary_data.get('total_investments', 0):,.2f}</span>
                        </div>
                    </div>
                    
                    <p>Keep up the great work! Log in to WealthSage to see more details and continue managing your finances.</p>
                    
                    <a href="http://localhost:5173/dashboard" class="button" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View Dashboard</a>
                    
                    <p>Best regards,<br>The WealthSage Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body)

# Initialize email service
email_service = ZohoEmailService()
