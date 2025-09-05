"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { EnhancedPrivacyScore } from "@/components/enhanced-privacy-score"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { AlertTriangle, Shield, Globe, TrendingUp, Activity, Clock, Target, Zap } from "lucide-react"

interface OverviewTabProps {
  stats: any
}

export function EnhancedOverviewTab({ stats }: OverviewTabProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-white/10 backdrop-blur-xl border-white/20 animate-pulse">
            <CardContent className="p-6">
              <div className="h-32 bg-white/10 rounded-lg"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const COLORS = ["#3b82f6", "#ef4444", "#f59e0b", "#10b981"]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          Privacy Dashboard
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Monitor your digital footprint and stay protected from data breaches and privacy threats
        </p>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <EnhancedPrivacyScore
          score={stats.current_score?.score || 0}
          breakdown={stats.score_breakdown}
          trend={stats.score_trend}
          lastUpdated={stats.current_score?.calculated_at}
        />

        <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Total Breaches</CardTitle>
            <div className="p-2 bg-red-500/20 rounded-lg group-hover:bg-red-500/30 transition-colors">
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white mb-2">{stats.total_breaches}</div>
            <div className="flex items-center space-x-2">
              {stats.new_breaches_this_week > 0 ? (
                <Badge variant="destructive" className="text-xs">
                  +{stats.new_breaches_this_week} this week
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-300">
                  No new breaches
                </Badge>
              )}
            </div>
            <Progress value={(stats.total_breaches / 10) * 100} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Dark Web Mentions</CardTitle>
            <div className="p-2 bg-orange-500/20 rounded-lg group-hover:bg-orange-500/30 transition-colors">
              <Globe className="h-4 w-4 text-orange-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white mb-2">{stats.dark_web_mentions}</div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs border-orange-500/50 text-orange-300">
                Monitoring active
              </Badge>
            </div>
            <Progress value={(stats.dark_web_mentions / 5) * 100} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/15 transition-all duration-300 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Security Status</CardTitle>
            <div className="p-2 bg-green-500/20 rounded-lg group-hover:bg-green-500/30 transition-colors">
              <Shield className="h-4 w-4 text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white mb-2">
              {stats.current_score?.score >= 80
                ? "Excellent"
                : stats.current_score?.score >= 60
                  ? "Good"
                  : "Needs Work"}
            </div>
            <p className="text-xs text-gray-400 mb-3">
              Last scan: {stats.last_scan_date ? new Date(stats.last_scan_date).toLocaleDateString() : "Never"}
            </p>
            <Progress value={stats.current_score?.score || 0} className="h-2" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-white/10 backdrop-blur-xl border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
              Privacy Score Trend
            </CardTitle>
            <p className="text-gray-400 text-sm">Track your privacy score over time</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.score_history}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#9ca3af" }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fill="url(#scoreGradient)"
                  dot={{ fill: "#3b82f6", strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, stroke: "#3b82f6", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-xl border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-400" />
              Breach Timeline
            </CardTitle>
            <p className="text-gray-400 text-sm">Historical breach detection by year</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.breach_timeline}>
                <defs>
                  <linearGradient id="breachGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="year" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#9ca3af" }}
                />
                <Bar dataKey="count" fill="url(#breachGradient)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Activity className="w-5 h-5 mr-2 text-green-400" />
            Recent Activity
          </CardTitle>
          <p className="text-gray-400 text-sm">Latest security events and updates</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recent_activity?.map((activity, index) => (
              <div
                key={index}
                className="flex items-center space-x-4 p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all duration-200"
              >
                <div className="flex-shrink-0">
                  {activity.type === "breach" && (
                    <div className="p-2 bg-red-500/20 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    </div>
                  )}
                  {activity.type === "scan" && (
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <Zap className="w-4 h-4 text-blue-400" />
                    </div>
                  )}
                  {activity.type === "darkweb" && (
                    <div className="p-2 bg-orange-500/20 rounded-lg">
                      <Globe className="w-4 h-4 text-orange-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{activity.title}</p>
                  <p className="text-gray-400 text-xs mt-1">{activity.description}</p>
                </div>
                <div className="flex-shrink-0 flex items-center space-x-2">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            )) || (
              <div className="text-center py-8">
                <Target className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No recent activity</p>
                <p className="text-gray-500 text-sm">Run a scan to see your security status</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
