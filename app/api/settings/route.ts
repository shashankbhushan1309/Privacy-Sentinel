import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    let settings = await DatabaseService.getUserSettings(user.id)

    // Create default settings if they don't exist
    if (!settings) {
      settings = await DatabaseService.createUserSettings(user.id)
    }

    return NextResponse.json({
      settings: {
        notifications_enabled: settings.notifications_enabled,
        email_notifications: settings.email_notifications,
        sms_notifications: settings.sms_notifications,
        dark_web_monitoring: settings.dark_web_monitoring,
        scan_frequency: settings.scan_frequency,
        weekly_reports: settings.weekly_reports,
      },
    })
  } catch (error) {
    console.error("Settings get error:", error)
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    const { settings } = await request.json()

    const updatedSettings = await DatabaseService.updateUserSettings(user.id, settings)

    return NextResponse.json({
      success: true,
      settings: updatedSettings,
    })
  } catch (error) {
    console.error("Settings update error:", error)
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
  }
}
