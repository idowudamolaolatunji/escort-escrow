import nodemailer from 'nodemailer'

function getTransporter() {
  const host = process.env.SMTP_HOST
  if (!host) return null

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

const FROM = `"Velvet Nigeria" <${process.env.SMTP_FROM ?? 'noreply@velvet.ng'}>`

export async function sendOTPEmail(to: string, name: string, otp: string) {
  console.log(`\n📧 [OTP EMAIL] To: ${to} | Name: ${name} | Code: ${otp}\n`)

  const transporter = getTransporter()
  if (!transporter) return

  await transporter.sendMail({
    from: FROM,
    to,
    subject: `${otp} is your Velvet Nigeria verification code`,
    html: `
      <div style="font-family:Poppins,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fff;border-radius:16px;border:1px solid #E3D4F0;">
        <h2 style="color:#2D1B3D;margin:0 0 8px">Verify your email</h2>
        <p style="color:#6B3F8A;margin:0 0 24px">Hi ${name}, enter the code below to verify your Velvet Nigeria account.</p>
        <div style="text-align:center;padding:20px;background:#F4EFF8;border-radius:12px;letter-spacing:12px;font-size:32px;font-weight:700;color:#2D1B3D;">${otp}</div>
        <p style="color:#9B8AAA;font-size:13px;margin:16px 0 0">This code expires in 10 minutes. If you didn't request this, you can safely ignore it.</p>
      </div>
    `,
  })
}

export async function sendPasswordResetEmail(to: string, name: string, resetUrl: string) {
  console.log(`\n📧 [RESET EMAIL] To: ${to} | Name: ${name} | URL: ${resetUrl}\n`)

  const transporter = getTransporter()
  if (!transporter) return

  await transporter.sendMail({
    from: FROM,
    to,
    subject: 'Reset your Velvet Nigeria password',
    html: `
      <div style="font-family:Poppins,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fff;border-radius:16px;border:1px solid #E3D4F0;">
        <h2 style="color:#2D1B3D;margin:0 0 8px">Reset your password</h2>
        <p style="color:#6B3F8A;margin:0 0 24px">Hi ${name}, click the button below to set a new password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;background:#C9956B;color:#0F0A14;font-weight:600;padding:14px 28px;border-radius:12px;text-decoration:none;">Reset Password</a>
        <p style="color:#9B8AAA;font-size:13px;margin:16px 0 0">If you didn't request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  })
}
