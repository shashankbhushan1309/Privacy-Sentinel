"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface PrivacyScoreGaugeProps {
  score: number
}

export function PrivacyScoreGauge({ score }: PrivacyScoreGaugeProps) {
  const getColor = (score: number) => {
    if (score >= 80) return "#10b981"
    if (score >= 60) return "#f59e0b"
    if (score >= 40) return "#ef4444"
    return "#dc2626"
  }

  const getRiskLevel = (score: number) => {
    if (score >= 80) return "LOW RISK"
    if (score >= 60) return "MODERATE RISK"
    if (score >= 40) return "HIGH RISK"
    return "CRITICAL RISK"
  }

  const circumference = 2 * Math.PI * 90
  const strokeDasharray = `${(score / 100) * circumference} ${circumference}`

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Privacy Score</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-48 h-48 mx-auto">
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
            <span className="text-sm font-medium" style={{ color: getColor(score) }}>
              {getRiskLevel(score)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
