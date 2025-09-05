"use client"

import { useState } from "react"
import { AlertTriangle, CheckCircle, ChevronRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface BreachesTabProps {
  scanData: any
}

function BreachItem({ breach }: { breach: any }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="bg-gray-800/50 border-gray-700">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="hover:bg-gray-700/30 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-900/50 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div className="text-left">
                  <CardTitle className="text-white">{breach.name}</CardTitle>
                  <CardDescription className="text-gray-400">{breach.domain}</CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-400">{breach.breach_date}</span>
                <ChevronRight
                  className={`w-5 h-5 text-gray-400 transform transition-transform ${isOpen ? "rotate-90" : ""}`}
                />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="border-t border-gray-700 pt-4">
              <p className="text-sm text-gray-300 mb-3">{breach.description}</p>
              <div className="flex flex-wrap gap-2">
                {breach.data_classes.map((dataClass: string, index: number) => (
                  <Badge key={index} variant="secondary" className="bg-gray-700 text-gray-300">
                    {dataClass}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

export function BreachesTab({ scanData }: BreachesTabProps) {
  if (!scanData || !scanData.breaches) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <CardTitle className="text-xl text-white mb-2">No Scan Data Available</CardTitle>
            <CardDescription className="text-gray-400">Run a security scan to see your breach history.</CardDescription>
          </CardContent>
        </Card>
      </div>
    )
  }

  const breaches = scanData.breaches.email_breaches || []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Breach History</h2>
        <p className="text-gray-400">
          {breaches.length > 0
            ? `Found ${breaches.length} breach${breaches.length === 1 ? "" : "es"} involving your email`
            : "No breaches found for your email address"}
        </p>
      </div>

      {breaches.length > 0 ? (
        <div className="space-y-4">
          {breaches.map((breach: any, index: number) => (
            <BreachItem key={index} breach={breach} />
          ))}
        </div>
      ) : (
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <CardTitle className="text-xl text-white mb-2">No Breaches Found</CardTitle>
            <CardDescription className="text-gray-400">
              Your email hasn't been found in any known data breaches.
            </CardDescription>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
