import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Generate mock admin statistics
    const currentDate = new Date()

    // User growth data for last 12 months
    const userGrowth = []
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate)
      date.setMonth(date.getMonth() - i)
      userGrowth.push({
        month: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
        users: Math.floor(Math.random() * 500) + 1000 + i * 50,
      })
    }

    // Risk distribution
    const riskDistribution = [
      { name: "Low Risk", value: 45 },
      { name: "Moderate Risk", value: 30 },
      { name: "High Risk", value: 20 },
      { name: "Critical Risk", value: 5 },
    ]

    // Breach trends for last 6 months
    const breachTrends = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate)
      date.setMonth(date.getMonth() - i)
      breachTrends.push({
        month: date.toLocaleDateString("en-US", { month: "short" }),
        breaches: Math.floor(Math.random() * 50) + 10,
      })
    }

    // Recent users
    const recentUsers = [
      {
        email: "john.doe@example.com",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        latestScore: 78,
      },
      {
        email: "jane.smith@example.com",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        latestScore: 65,
      },
      {
        email: "bob.wilson@example.com",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: false,
        latestScore: 42,
      },
      {
        email: "alice.brown@example.com",
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        latestScore: 89,
      },
    ]

    // Security alerts
    const securityAlerts = [
      {
        title: "High Volume of Critical Scores",
        description: "15% of users have critical privacy scores",
        severity: "HIGH",
      },
      {
        title: "New Breach Database Updated",
        description: "LinkedIn breach data has been updated",
        severity: "MEDIUM",
      },
      {
        title: "Dark Web Monitoring Offline",
        description: "Tor proxy connection issues detected",
        severity: "CRITICAL",
      },
    ]

    const stats = {
      totalUsers: 12547,
      newUsersThisWeek: 89,
      totalScans: 45623,
      scansToday: 234,
      avgPrivacyScore: 73,
      criticalAlerts: 12,
      userGrowth,
      riskDistribution,
      breachTrends,
      recentUsers,
      securityAlerts,
      apiResponseTime: "145ms",
      storageUsage: "67%",
      systemHealth: {
        database: "healthy",
        api: "healthy",
        backgroundJobs: "running",
        monitoring: "active",
      },
    }

    return NextResponse.json(stats)
  } catch (error) {
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 })
  }
}
