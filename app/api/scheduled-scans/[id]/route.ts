import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { SchedulerService } from "@/lib/scheduler-service"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    await SchedulerService.disableScheduledScan(params.id)

    return NextResponse.json({
      success: true,
      message: "Scheduled scan disabled successfully",
    })
  } catch (error) {
    console.error("Delete scheduled scan error:", error)
    return NextResponse.json({ error: "Failed to disable scheduled scan" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await AuthService.getUserFromToken(token)
    const { frequency } = await request.json()

    if (!frequency) {
      return NextResponse.json({ error: "Frequency is required" }, { status: 400 })
    }

    const scan = await SchedulerService.updateScheduledScan(params.id, frequency)

    return NextResponse.json({
      success: true,
      scan,
      message: `Scan frequency updated to ${frequency}`,
    })
  } catch (error) {
    console.error("Update scheduled scan error:", error)
    return NextResponse.json({ error: "Failed to update scheduled scan" }, { status: 500 })
  }
}
