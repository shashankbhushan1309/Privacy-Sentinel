"use client"

import { useState } from "react"
import { Search, RefreshCw, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"

interface ScanTabProps {
  user: any
  onScan: (params: any) => Promise<any>
}

export function ScanTab({ user, onScan }: ScanTabProps) {
  const [scanEmail, setScanEmail] = useState(user.email)
  const [enableDarkWeb, setEnableDarkWeb] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [scanResults, setScanResults] = useState(null)

  const handleScan = async () => {
    setScanning(true)
    try {
      const results = await onScan({
        email: scanEmail,
        usernames: [],
        enable_dark_web: enableDarkWeb,
      })
      setScanResults(results)
    } catch (error) {
      console.error("Scan failed:", error)
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white text-2xl">Security Scan</CardTitle>
          <CardDescription className="text-gray-400">
            Scan your email and accounts for security breaches and dark web exposure
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-300">
              Email to Scan
            </Label>
            <Input
              id="email"
              type="email"
              value={scanEmail}
              onChange={(e) => setScanEmail(e.target.value)}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              placeholder="email@example.com"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Globe className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-white font-medium">Dark Web Monitoring</p>
                <p className="text-sm text-gray-400">Search for your data on dark web sites</p>
              </div>
            </div>
            <Switch checked={enableDarkWeb} onCheckedChange={setEnableDarkWeb} />
          </div>

          <Button onClick={handleScan} disabled={scanning} className="w-full bg-blue-600 hover:bg-blue-700">
            {scanning ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Start Security Scan
              </>
            )}
          </Button>

          {scanResults && (
            <Card className="bg-gray-700/50 border-gray-600">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Scan Results</CardTitle>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      scanResults.privacy_score >= 80
                        ? "bg-green-900/50 text-green-300"
                        : scanResults.privacy_score >= 60
                          ? "bg-yellow-900/50 text-yellow-300"
                          : "bg-red-900/50 text-red-300"
                    }`}
                  >
                    Score: {scanResults.privacy_score}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Email Breaches</span>
                  <span className="text-white">{scanResults.breaches.email_breaches.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Password Status</span>
                  <span className={scanResults.breaches.password_breaches.is_pwned ? "text-red-400" : "text-green-400"}>
                    {scanResults.breaches.password_breaches.is_pwned ? "Compromised" : "Secure"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Dark Web Findings</span>
                  <span className="text-white">{scanResults.dark_web_findings.length}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
