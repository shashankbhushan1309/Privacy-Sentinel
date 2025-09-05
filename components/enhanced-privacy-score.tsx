"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface EnhancedPrivacyScoreProps {
  score: number
  breakdown?: {
    breaches: number
    darkWeb: number
    passwordReuse: number
    pwnedPasswords: number
    timeFactors: number
  }
  trend?: number
  lastUpdated?: string
}

export function EnhancedPrivacyScore({ score, breakdown, trend = 0, lastUpdated }: EnhancedPrivacyScoreProps) {
  const getColor = (score: number) => {
    if (score >= 80) return "#10b981"
    if (score >= 60) return "#f59e0b"
    if (score >= 40) return "#ef4444"
    return "#dc2626"
  }

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: "LOW RISK", color: "bg-green-900/50 text-green-300" }
    if (score >= 60) return { level: "MODERATE RISK", color: "bg-yellow-900/50 text-yellow-300" }
    if (score >= 40) return { level: "HIGH RISK", color: "bg-orange-900/50 text-orange-300" }
    return { level: "CRITICAL RISK", color: "bg-red-900/50 text-red-300" }
  }

  const risk = getRiskLevel(score)
  const circumference = 2 * Math.PI * 90
  const strokeDasharray = `${(score / 100) * circumference} ${circumference}`

  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-400" />
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">Privacy Score</CardTitle>
          <div className="flex items-center space-x-2">
            {getTrendIcon()}
            <span className="text-sm text-gray-400">{trend > 0 ? `+${trend}` : trend < 0 ? trend : "0"}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative w-48 h-48 mx-auto mb-6">
          <svg viewBox="0 0 200 200" className="transform -rotate-90">
            <circle cx="100" cy="100" r="90" stroke="#374151" strokeWidth="20" fill="none" />
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke={getColor(score)}
              strokeWidth="20"
              fill="none"
              strokeDasharray={strokeDasharray}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold text-white">{score}</span>
            <Badge className={risk.color}>{risk.level}</Badge>
          </div>
        </div>

        {breakdown && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">Score Breakdown</h4>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Breaches (-{breakdown.breaches})</span>
                <Progress value={(breakdown.breaches / 50) * 100} className="w-20 h-2" />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Dark Web (-{breakdown.darkWeb})</span>
                <Progress value={(breakdown.darkWeb / 30) * 100} className="w-20 h-2" />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Password Reuse (-{breakdown.passwordReuse})</span>
                <Progress value={(breakdown.passwordReuse / 30) * 100} className="w-20 h-2" />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Pwned Passwords (-{breakdown.pwnedPasswords})</span>
                <Progress value={(breakdown.pwnedPasswords / 40) * 100} className="w-20 h-2" />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Time Factors (-{breakdown.timeFactors})</span>
                <Progress value={(breakdown.timeFactors / 10) * 100} className="w-20 h-2" />
              </div>
            </div>
          </div>
        )}

        {lastUpdated && (
          <p className="text-xs text-gray-500 mt-4 text-center">
            Last updated: {new Date(lastUpdated).toLocaleString()}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
