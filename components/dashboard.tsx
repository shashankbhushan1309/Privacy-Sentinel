"use client"

import { useState, useEffect } from "react"
import { Shield, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NotificationCenter } from "@/components/notification-center"
import { OverviewTab } from "@/components/overview-tab"
import { ScanTab } from "@/components/scan-tab"
import { BreachesTab } from "@/components/breaches-tab"
import { RecommendationsTab } from "@/components/recommendations-tab"
import { SettingsTab } from "@/components/settings-tab"

interface DashboardProps {
  user: any
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [stats, setStats] = useState(null)
  const [scanData, setScanData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Failed to load dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const performScan = async (scanParams: any) => {
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(scanParams),
      })
      const data = await response.json()
      setScanData(data)
      await loadDashboardStats()
      return data
    } catch (error) {
      console.error("Scan failed:", error)
      throw error
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-400 mr-3" />
              <h1 className="text-xl font-bold text-white">Privacy Sentinel</h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationCenter />
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-300">{user.email}</span>
              </div>
              <Button variant="outline" size="sm" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-gray-800/50 backdrop-blur-lg">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600">
              Overview
            </TabsTrigger>
            <TabsTrigger value="scan" className="data-[state=active]:bg-blue-600">
              Scan
            </TabsTrigger>
            <TabsTrigger value="breaches" className="data-[state=active]:bg-blue-600">
              Breaches
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="data-[state=active]:bg-blue-600">
              Recommendations
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-blue-600">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <OverviewTab stats={stats} />
          </TabsContent>

          <TabsContent value="scan" className="mt-6">
            <ScanTab user={user} onScan={performScan} />
          </TabsContent>

          <TabsContent value="breaches" className="mt-6">
            <BreachesTab scanData={scanData} />
          </TabsContent>

          <TabsContent value="recommendations" className="mt-6">
            <RecommendationsTab scanData={scanData} />
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <SettingsTab user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
