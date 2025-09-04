import { type NextRequest, NextResponse } from "next/server"

// Mock notification settings
const mockSettings = {
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  weeklyReports: true,
}

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 200))

    return NextResponse.json({
      settings: mockSettings,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to load notification settings" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { settings } = await request.json()

    // In a real app, this would save to database
    console.log("Saving notification settings:", settings)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      settings,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update notification settings" }, { status: 500 })
  }
}
