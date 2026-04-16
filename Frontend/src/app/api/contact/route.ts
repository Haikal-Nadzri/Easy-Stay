import { NextResponse } from 'next/server';
import formData from 'form-data';
import Mailgun from 'mailgun.js';

// Initialize Mailgun
const mailgun = new Mailgun(formData);
const mg = mailgun.client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY || '',
});

// Simple HTML sanitizer
const escapeHtml = (str: string) =>
  str.replace(/[&<>"']/g, (m) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[m]!)
  );

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();

    // Validate input
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    const domain = process.env.MAILGUN_DOMAIN || '';
    const isTestMode = domain.includes('sandbox');

    const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

    // ===============================
    // 1. Send message to ADMIN
    // ===============================
    await mg.messages.create(domain, {
      from: `Ilham Penarek Homestay <noreply@${domain}>`,
      to: ['haikal.nadzri47@gmail.com'], // your email (must be authorized in sandbox)
      subject: `New Contact Form Message from ${name}`,
      replyTo: email,
      html: `
      <!DOCTYPE html>
      <html>
      <head>
      <style>
      body{
        font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
        line-height:1.5;
        color:#1e293b;
        margin:0;
        padding:20px;
        background:#f8fafc;
      }

      .container{
        max-width:560px;
        margin:0 auto;
        background:#ffffff;
        border-radius:8px;
        overflow:hidden;
      }

      .header{
        background:#c09b5a;
        color:white;
        padding:24px;
        text-align:center;
      }

      .header h1{
        margin:0;
        font-size:20px;
        font-weight:600;
      }

      .content{
        padding:32px;
      }

      .details{
        background:#f8fafc;
        border-left:3px solid #c09b5a;
        border-radius:6px;
        padding:20px;
        margin:24px 0;
      }

      .row{
        display:flex;
        align-items:flex-start;
        margin:10px 0;
      }

      .label{
        width:120px;
        min-width:120px;
        color:#64748b;
        font-weight:500;
      }

      .value{
        flex:1;
        word-break:break-word;
      }

      .footer{
        text-align:center;
        padding:20px;
        font-size:13px;
        color:#64748b;
        background:#f8fafc;
      }
      </style>
      </head>

      <body>
      <div class="container">

        <div class="header">
          <h1>New Contact Message</h1>
        </div>

        <div class="content">

          <p>You received a new message from your website.</p>

          <div class="details">

            <div class="row">
              <span class="label">Name</span>
              <span class="value">${escapeHtml(name)}</span>
            </div>

            <div class="row">
              <span class="label">Email</span>
              <span class="value">${escapeHtml(email)}</span>
            </div>

            <div class="row">
              <span class="label">Message</span>
              <span class="value">${safeMessage}</span>
            </div>

          </div>

        </div>

        <div class="footer">
          <p>Ilham Penarek Homestay</p>
        </div>

      </div>
      </body>
      </html>
      `,
      text: `
Ilham Penarek Homestay - New Contact Form Submission

Name: ${name}
Email: ${email}
Message: ${message}

This message was sent from your website contact form.
      `,
    });

    // ===============================
    // 2. Auto-reply (ONLY production)
    // ===============================
    if (true /*!isTestMode*/ ) {
      await mg.messages.create(domain, {
        from: `Ilham Penarek Homestay <noreply@${domain}>`,
        to: [email],
        subject: 'Thank you for contacting Ilham Penarek Homestay',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
        <style>
        body{
          font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
          line-height:1.5;
          color:#1e293b;
          margin:0;
          padding:20px;
          background:#f8fafc;
        }

        .container{
          max-width:560px;
          margin:0 auto;
          background:#ffffff;
          border-radius:8px;
          overflow:hidden;
        }

        .header{
          background:#c09b5a;
          color:white;
          padding:24px;
          text-align:center;
        }

        .header h1{
          margin:0;
          font-size:20px;
          font-weight:600;
        }

        .content{
          padding:32px;
        }

        .details{
          background:#f8fafc;
          border-left:3px solid #c09b5a;
          border-radius:6px;
          padding:20px;
          margin:24px 0;
        }

        .footer{
          text-align:center;
          padding:20px;
          font-size:13px;
          color:#64748b;
          background:#f8fafc;
        }
        </style>
        </head>

        <body>
        <div class="container">

          <div class="header">
            <h1>Thank You for Contacting Us</h1>
          </div>

          <div class="content">

            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>

            <p>We’ve received your message and will get back to you within 24 hours.</p>

            <div class="details">
              ${safeMessage}
            </div>

            <p style="font-size:14px;color:#64748b;margin-top:20px;">
              If your request is urgent, please contact us directly.
            </p>

          </div>

          <div class="footer">
            <p>Ilham Penarek Homestay</p>
          </div>

        </div>
        </body>
        </html>
        `,
      });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Mailgun error:', error);

    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}