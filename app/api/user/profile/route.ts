import { type NextRequest, NextResponse } from "next/server"

// Mock user database - in production, use a real database
const userProfiles = new Map()

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Extract user ID from token (in production, verify JWT)
    const userId = token.split("-")[1]

    const profile = userProfiles.get(userId) || {
      email: "user@example.com",
      firstName: "John",
      lastName: "Doe",
      phone: "",
      usernames: [],
      settings: {
        notifications_enabled: true,
        email_notifications: true,
        sms_notifications: false,
        dark_web_monitoring: false,
        scan_frequency: "weekly",
        weekly_reports: true,
      },
    }

    return NextResponse.json({ profile })
  } catch (error) {
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = token.split("-")[1]
    const { profile } = await request.json()

    // Save profile (in production, save to database)
    userProfiles.set(userId, profile)

    return NextResponse.json({ success: true, profile })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}
