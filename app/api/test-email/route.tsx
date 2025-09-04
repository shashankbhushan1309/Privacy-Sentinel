import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { EmailService } from "@/lib/email-service"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    const { email } = await request.json()

    const emailService = new EmailService()

    const testTemplate = {
      subject: "🛡️ Privacy Sentinel - Test Email",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🛡️ Privacy Sentinel</h1>
          </div>
          
          <div style="padding: 20px; background: #f8f9fa;">
            <h2>Test Email Successful!</h2>
            <p>This is a test email to confirm your notification settings are working correctly.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <h3>✅ Email notifications are configured properly</h3>
              <p>You will receive alerts for:</p>
              <ul>
                <li>New data breaches detected</li>
                <li>Dark web monitoring alerts</li>
                <li>Weekly privacy reports</li>
                <li>Security recommendations</li>
              </ul>
            </div>

            <div style="text-align: center; margin: 20px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
                 style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Dashboard
              </a>
            </div>
          </div>
          
          <div style="background: #6c757d; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p>Privacy Sentinel - Protecting your digital footprint</p>
          </div>
        </div>
      `,
      text: `
Privacy Sentinel - Test Email

This is a test email to confirm your notification settings are working correctly.

✅ Email notifications are configured properly

You will receive alerts for:
• New data breaches detected
• Dark web monitoring alerts  
• Weekly privacy reports
• Security recommendations

View your dashboard: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard

Privacy Sentinel - Protecting your digital footprint
      `,
    }

    await emailService.sendEmail(email || user.email, testTemplate)

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully",
    })
  } catch (error) {
    console.error("Test email error:", error)
    return NextResponse.json({ error: "Failed to send test email" }, { status: 500 })
  }
}
