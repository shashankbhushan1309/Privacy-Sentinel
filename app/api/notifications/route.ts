import { type NextRequest, NextResponse } from "next/server"

// Mock notification data
const mockNotifications = [
  {
    id: "1",
    type: "breach",
    title: "New Data Breach Detected",
    message: "Your email was found in the recent Canva data breach affecting 137M users.",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
    priority: "high",
  },
  {
    id: "2",
    type: "score",
    title: "Privacy Score Decreased",
    message: "Your privacy score dropped to 68/100 due to new breach detection.",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    read: false,
    priority: "medium",
  },
  {
    id: "3",
    type: "darkweb",
    title: "Dark Web Monitoring Alert",
    message: "Your email address was detected on a dark web forum.",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
    priority: "critical",
  },
  {
    id: "4",
    type: "system",
    title: "Weekly Security Report Ready",
    message: "Your weekly privacy report is now available for review.",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    read: true,
    priority: "low",
  },
  {
    id: "5",
    type: "breach",
    title: "Password Found in Breach",
    message: "Your password was found in a credential dump. Change it immediately.",
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    read: true,
    priority: "critical",
  },
]

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json({
      notifications: mockNotifications,
      unread_count: mockNotifications.filter((n) => !n.read).length,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to load notifications" }, { status: 500 })
  }
}
