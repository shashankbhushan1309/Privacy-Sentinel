import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { SchedulerService } from "@/lib/scheduler-service"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    const scans = await SchedulerService.getUserScheduledScans(user.id)

    return NextResponse.json({ scans })
  } catch (error) {
    console.error("Get scheduled scans error:", error)
    return NextResponse.json({ error: "Failed to get scheduled scans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    const { email, frequency } = await request.json()

    if (!email || !frequency) {
      return NextResponse.json({ error: "Email and frequency are required" }, { status: 400 })
    }

    const scan = await SchedulerService.createScheduledScan(user.id, email, frequency)

    return NextResponse.json({
      success: true,
      scan,
      message: `Automated ${frequency} scanning enabled for ${email}`,
    })
  } catch (error) {
    console.error("Create scheduled scan error:", error)
    return NextResponse.json({ error: "Failed to create scheduled scan" }, { status: 500 })
  }
}
