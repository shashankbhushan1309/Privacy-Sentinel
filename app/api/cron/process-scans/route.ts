import { type NextRequest, NextResponse } from "next/server"
import { SchedulerService } from "@/lib/scheduler-service"

export async function GET(request: NextRequest) {
  try {
    // Verify this is a legitimate cron request
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await SchedulerService.processScheduledScans()

    return NextResponse.json({
      success: true,
      message: "Scheduled scans processed successfully",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Cron job error:", error)
    return NextResponse.json({ error: "Failed to process scheduled scans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  // Same as GET for flexibility
  return GET(request)
}
