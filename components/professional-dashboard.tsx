"use client"

import { useState, useEffect } from "react"
import { Shield, User, TrendingUp, Activity, Bell, Settings, LogOut, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NotificationCenter } from "@/components/notification-center"
import { EnhancedOverviewTab } from "@/components/enhanced-overview-tab"
import { ProfessionalScanTab } from "@/components/professional-scan-tab"
import { BreachesTab } from "@/components/breaches-tab"
import { RecommendationsTab } from "@/components/recommendations-tab"
import { SettingsTab } from "@/components/settings-tab"

interface DashboardProps {
  user: any
  onLogout: () => void
}

export function ProfessionalDashboard({ user, onLogout }: DashboardProps) {
  const [stats, setStats] = useState(null)
  const [scanData, setScanData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-75 animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-6 rounded-full">
              <Shield className="w-12 h-12 text-white animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="w-32 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse"></div>
            <p className="text-white text-lg font-medium">Loading Privacy Sentinel...</p>
            <p className="text-gray-400">Analyzing your digital footprint</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Enhanced Header */}
      <header className="bg-black/20 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-md opacity-75"></div>
                <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-full">
                  <Shield className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Privacy Sentinel
                </h1>
                <p className="text-xs text-gray-400">Digital Privacy Protection</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-1">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-white font-medium">{stats?.current_score?.score || 0}</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-1">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-white font-medium">{stats?.total_breaches || 0} breaches</span>
                </div>
              </div>

              <NotificationCenter />

              <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300 hidden sm:block">{user.email}</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-black/20 backdrop-blur-xl border border-white/10 p-1">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="scan"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200"
            >
              <Zap className="w-4 h-4 mr-2" />
              Scan
            </TabsTrigger>
            <TabsTrigger
              value="breaches"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200"
            >
              <Shield className="w-4 h-4 mr-2" />
              Breaches
            </TabsTrigger>
            <TabsTrigger
              value="recommendations"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200"
            >
              <Bell className="w-4 h-4 mr-2" />
              Recommendations
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <div className="mt-8">
            <TabsContent value="overview" className="animate-in fade-in-50 duration-500">
              <EnhancedOverviewTab stats={stats} />
            </TabsContent>

            <TabsContent value="scan" className="animate-in fade-in-50 duration-500">
              <ProfessionalScanTab user={user} onScan={performScan} />
            </TabsContent>

            <TabsContent value="breaches" className="animate-in fade-in-50 duration-500">
              <BreachesTab scanData={scanData} />
            </TabsContent>

            <TabsContent value="recommendations" className="animate-in fade-in-50 duration-500">
              <RecommendationsTab scanData={scanData} />
            </TabsContent>

            <TabsContent value="settings" className="animate-in fade-in-50 duration-500">
              <SettingsTab user={user} />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  )
}
