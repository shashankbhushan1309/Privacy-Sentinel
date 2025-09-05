"use client"

import { useState } from "react"
import { Search, RefreshCw, Globe, Shield, Zap, CheckCircle, AlertTriangle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

interface ScanTabProps {
  user: any
  onScan: (params: any) => Promise<any>
}

export function ProfessionalScanTab({ user, onScan }: ScanTabProps) {
  const [scanEmail, setScanEmail] = useState(user.email)
  const [enableDarkWeb, setEnableDarkWeb] = useState(false)
  const [enablePasswordCheck, setEnablePasswordCheck] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [scanResults, setScanResults] = useState(null)
  const [scanProgress, setScanProgress] = useState(0)

  const handleScan = async () => {
    setScanning(true)
    setScanProgress(0)
    setScanResults(null)

    // Simulate scan progress
    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 200)

    try {
      const results = await onScan({
        email: scanEmail,
        usernames: [],
        enable_dark_web: enableDarkWeb,
        password_check: enablePasswordCheck,
      })
      setScanResults(results)
      setScanProgress(100)
    } catch (error) {
      console.error("Scan failed:", error)
    } finally {
      setScanning(false)
      clearInterval(progressInterval)
    }
  }

  const getScanStatusColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    if (score >= 40) return "text-orange-400"
    return "text-red-400"
  }

  const getScanStatusIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-400" />
    if (score >= 60) return <Shield className="w-5 h-5 text-yellow-400" />
    return <AlertTriangle className="w-5 h-5 text-red-400" />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          Security Scan
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Comprehensive analysis of your digital footprint across breach databases and dark web sources
        </p>
      </div>

      {/* Scan Configuration */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <CardTitle className="text-white text-xl flex items-center">
            <Zap className="w-6 h-6 mr-2 text-blue-400" />
            Scan Configuration
          </CardTitle>
          <CardDescription className="text-gray-400">
            Configure your security scan parameters for comprehensive analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-300 font-medium">
              Email to Scan
            </Label>
            <Input
              id="email"
              type="email"
              value={scanEmail}
              onChange={(e) => setScanEmail(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-blue-400 focus:ring-blue-400/20"
              placeholder="email@example.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Globe className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Dark Web Monitoring</p>
                  <p className="text-sm text-gray-400">Search for your data on dark web sites</p>
                </div>
              </div>
              <Switch
                checked={enableDarkWeb}
                onCheckedChange={setEnableDarkWeb}
                className="data-[state=checked]:bg-purple-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Password Security Check</p>
                  <p className="text-sm text-gray-400">Check if passwords have been compromised</p>
                </div>
              </div>
              <Switch
                checked={enablePasswordCheck}
                onCheckedChange={setEnablePasswordCheck}
                className="data-[state=checked]:bg-blue-600"
              />
            </div>
          </div>

          <Button
            onClick={handleScan}
            disabled={scanning}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100"
          >
            {scanning ? (
              <>
                <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Start Security Scan
              </>
            )}
          </Button>

          {scanning && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Scan Progress</span>
                <span className="text-white font-medium">{Math.round(scanProgress)}%</span>
              </div>
              <Progress value={scanProgress} className="h-2" />
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Clock className="w-4 h-4" />
                <span>
                  {scanProgress < 30 && "Checking breach databases..."}
                  {scanProgress >= 30 && scanProgress < 60 && "Analyzing password security..."}
                  {scanProgress >= 60 && scanProgress < 90 && enableDarkWeb && "Scanning dark web sources..."}
                  {scanProgress >= 90 && "Finalizing results..."}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scan Results */}
      {scanResults && (
        <Card className="bg-white/10 backdrop-blur-xl border-white/20 animate-in slide-in-from-bottom-4 duration-500">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center">
                {getScanStatusIcon(scanResults.privacy_score)}
                <span className="ml-2">Scan Results</span>
              </CardTitle>
              <div className="flex items-center space-x-4">
                <Badge
                  className={`px-4 py-2 text-lg font-bold ${
                    scanResults.privacy_score >= 80
                      ? "bg-green-500/20 text-green-300 border-green-500/50"
                      : scanResults.privacy_score >= 60
                        ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/50"
                        : scanResults.privacy_score >= 40
                          ? "bg-orange-500/20 text-orange-300 border-orange-500/50"
                          : "bg-red-500/20 text-red-300 border-red-500/50"
                  }`}
                >
                  Score: {scanResults.privacy_score}/100
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Email Breaches</p>
                    <p className="text-2xl font-bold text-white">{scanResults.breaches.email_breaches.length}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
              </div>

              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Password Status</p>
                    <p
                      className={`text-lg font-bold ${scanResults.breaches.password_breaches.is_pwned ? "text-red-400" : "text-green-400"}`}
                    >
                      {scanResults.breaches.password_breaches.is_pwned ? "Compromised" : "Secure"}
                    </p>
                  </div>
                  <Shield
                    className={`w-8 h-8 ${scanResults.breaches.password_breaches.is_pwned ? "text-red-400" : "text-green-400"}`}
                  />
                </div>
              </div>

              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Dark Web Findings</p>
                    <p className="text-2xl font-bold text-white">{scanResults.dark_web_findings.length}</p>
                  </div>
                  <Globe className="w-8 h-8 text-orange-400" />
                </div>
              </div>
            </div>

            {/* Detailed Results */}
            {scanResults.breaches.email_breaches.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-semibold">Recent Breaches Detected</h4>
                <div className="space-y-2">
                  {scanResults.breaches.email_breaches.slice(0, 3).map((breach, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20"
                    >
                      <div>
                        <p className="text-white font-medium">{breach.name}</p>
                        <p className="text-gray-400 text-sm">
                          {breach.domain} • {breach.breach_date}
                        </p>
                      </div>
                      <Badge variant="destructive" className="bg-red-500/20 text-red-300">
                        {breach.affected_accounts?.toLocaleString() || "Unknown"} affected
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scan Metadata */}
            <div className="flex items-center justify-between text-sm text-gray-400 pt-4 border-t border-white/10">
              <div className="flex items-center space-x-4">
                <span>Scan completed in {scanResults.scan_metadata?.scan_duration || "2.3s"}</span>
                <span>•</span>
                <span>{scanResults.scan_metadata?.sources_checked || 8} sources checked</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>Confidence:</span>
                <Badge variant="outline" className="border-green-500/50 text-green-300">
                  {Math.round((scanResults.scan_metadata?.confidence_score || 0.94) * 100)}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
