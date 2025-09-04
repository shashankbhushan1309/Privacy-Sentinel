import { type NextRequest, NextResponse } from "next/server"

// Mock user profile
const mockProfile = {
  email: "user@example.com",
  phone_number: "",
  usernames: ["johndoe", "john_doe_123"],
}

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 200))

    return NextResponse.json({
      profile: mockProfile,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { profile } = await request.json()

    // In a real app, this would save to database
    console.log("Saving user profile:", profile)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      profile,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}
