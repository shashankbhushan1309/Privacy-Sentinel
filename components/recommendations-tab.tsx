"use client"

import { Shield, Key, AlertTriangle, Globe, Info } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface RecommendationsTabProps {
  scanData: any
}

function RecommendationCard({ recommendation }: { recommendation: any }) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-red-900/50 border-red-700"
      case "HIGH":
        return "bg-orange-900/50 border-orange-700"
      case "MEDIUM":
        return "bg-yellow-900/50 border-yellow-700"
      default:
        return "bg-blue-900/50 border-blue-700"
    }
  }

  const getIcon = (category: string) => {
    switch (category) {
      case "PASSWORD":
        return <Key className="w-5 h-5" />
      case "BREACH":
        return <AlertTriangle className="w-5 h-5" />
      case "DARK_WEB":
        return <Globe className="w-5 h-5" />
      case "SECURITY":
        return <Shield className="w-5 h-5" />
      default:
        return <Info className="w-5 h-5" />
    }
  }

  return (
    <Card className={`border ${getPriorityColor(recommendation.priority)}`}>
      <CardHeader>
        <div className="flex items-start space-x-3">
          <div className="mt-0.5">{getIcon(recommendation.category)}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <CardTitle className="text-white">{recommendation.title}</CardTitle>
              <Badge variant={recommendation.priority === "CRITICAL" ? "destructive" : "secondary"}>
                {recommendation.priority}
              </Badge>
            </div>
            <CardDescription className="text-gray-300">{recommendation.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      {recommendation.affected_services && (
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            {recommendation.affected_services.map((service: string, index: number) => (
              <Badge key={index} variant="outline" className="text-xs">
                {service}
              </Badge>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function RecommendationsTab({ scanData }: RecommendationsTabProps) {
  if (!scanData || !scanData.recommendations) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <CardTitle className="text-xl text-white mb-2">No Recommendations Available</CardTitle>
            <CardDescription className="text-gray-400">
              Run a security scan to get personalized security recommendations.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    )
  }

  const recommendations = scanData.recommendations || []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Security Recommendations</h2>
        <p className="text-gray-400">
          {recommendations.length > 0
            ? `${recommendations.length} recommendation${recommendations.length === 1 ? "" : "s"} to improve your security`
            : "No recommendations at this time"}
        </p>
      </div>

      {recommendations.length > 0 ? (
        <div className="space-y-4">
          {recommendations.map((rec: any, index: number) => (
            <RecommendationCard key={index} recommendation={rec} />
          ))}
        </div>
      ) : (
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <CardTitle className="text-xl text-white mb-2">Great Security Posture!</CardTitle>
            <CardDescription className="text-gray-400">No immediate security actions required.</CardDescription>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
