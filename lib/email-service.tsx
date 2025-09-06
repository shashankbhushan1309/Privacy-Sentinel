import nodemailer from "nodemailer"

export interface EmailTemplate {
  subject: string
  html: string
  text: string
}

export class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: Number.parseInt(process.env.SMTP_PORT || "587"),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }

  async sendEmail(to: string, template: EmailTemplate) {
    try {
      const info = await this.transporter.sendMail({
        from: `"Privacy Sentinel" <${process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html,
      })

      console.log("Email sent:", info.messageId)
      return { success: true, messageId: info.messageId }
    } catch (error) {
      console.error("Email send error:", error)
      throw new Error("Failed to send email")
    }
  }

  // Email Templates
  static getNewBreachTemplate(breaches: any[], privacyScore: number): EmailTemplate {
    const breachList = breaches
      .map(
        (breach) =>
          `• ${breach.name} (${breach.domain}) - ${breach.affected_accounts?.toLocaleString() || "Unknown"} accounts affected`,
      )
      .join("\n")

    return {
      subject: `🚨 New Data Breach Alert - Privacy Score: ${privacyScore}/100`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🛡️ Privacy Sentinel Alert</h1>
          </div>
          
          <div style="padding: 20px; background: #f8f9fa;">
            <h2 style="color: #dc3545;">New Data Breach Detected!</h2>
            <p>We've detected ${breaches.length} new data breach${breaches.length > 1 ? "es" : ""} affecting your email address.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <h3>Affected Services:</h3>
              <ul style="color: #666;">
                ${breaches.map((breach) => `<li><strong>${breach.name}</strong> (${breach.domain}) - ${breach.affected_accounts?.toLocaleString() || "Unknown"} accounts</li>`).join("")}
              </ul>
            </div>

            <div style="background: ${privacyScore >= 70 ? "#d4edda" : privacyScore >= 40 ? "#fff3cd" : "#f8d7da"}; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <h3>Your Privacy Score: ${privacyScore}/100</h3>
              <p>Risk Level: ${privacyScore >= 70 ? "Low" : privacyScore >= 40 ? "Moderate" : "High"}</p>
            </div>

            <div style="text-align: center; margin: 20px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
                 style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Full Report
              </a>
            </div>

            <h3>Recommended Actions:</h3>
            <ul>
              <li>Change passwords for affected accounts immediately</li>
              <li>Enable two-factor authentication where possible</li>
              <li>Monitor your accounts for suspicious activity</li>
              <li>Consider using a password manager</li>
            </ul>
          </div>
          
          <div style="background: #6c757d; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p>Privacy Sentinel - Protecting your digital footprint</p>
            <p>To unsubscribe, visit your account settings</p>
          </div>
        </div>
      `,
      text: `
Privacy Sentinel Alert - New Data Breach Detected!

We've detected ${breaches.length} new data breach${breaches.length > 1 ? "es" : ""} affecting your email address.

Affected Services:
${breachList}

Your Privacy Score: ${privacyScore}/100
Risk Level: ${privacyScore >= 70 ? "Low" : privacyScore >= 40 ? "Moderate" : "High"}

Recommended Actions:
• Change passwords for affected accounts immediately
• Enable two-factor authentication where possible
• Monitor your accounts for suspicious activity
• Consider using a password manager

View your full report: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard

Privacy Sentinel - Protecting your digital footprint
      `,
    }
  }

  static getWeeklyReportTemplate(stats: any): EmailTemplate {
    return {
      subject: `📊 Weekly Privacy Report - Score: ${stats.currentScore}/100`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🛡️ Weekly Privacy Report</h1>
          </div>
          
          <div style="padding: 20px; background: #f8f9fa;">
            <h2>Your Privacy Summary</h2>
            
            <div style="display: flex; justify-content: space-between; margin: 20px 0;">
              <div style="background: white; padding: 15px; border-radius: 8px; text-align: center; flex: 1; margin: 0 5px;">
                <h3 style="margin: 0; color: #007bff;">${stats.currentScore}/100</h3>
                <p style="margin: 5px 0; color: #666;">Privacy Score</p>
              </div>
              <div style="background: white; padding: 15px; border-radius: 8px; text-align: center; flex: 1; margin: 0 5px;">
                <h3 style="margin: 0; color: #dc3545;">${stats.totalBreaches}</h3>
                <p style="margin: 5px 0; color: #666;">Total Breaches</p>
              </div>
              <div style="background: white; padding: 15px; border-radius: 8px; text-align: center; flex: 1; margin: 0 5px;">
                <h3 style="margin: 0; color: #ffc107;">${stats.darkWebMentions}</h3>
                <p style="margin: 5px 0; color: #666;">Dark Web Mentions</p>
              </div>
            </div>

            <div style="text-align: center; margin: 20px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
                 style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Dashboard
              </a>
            </div>
          </div>
        </div>
      `,
      text: `
Weekly Privacy Report

Your Privacy Summary:
• Privacy Score: ${stats.currentScore}/100
• Total Breaches: ${stats.totalBreaches}
• Dark Web Mentions: ${stats.darkWebMentions}

View your dashboard: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard
      `,
    }
  }
}
