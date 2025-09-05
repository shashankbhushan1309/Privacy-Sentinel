"use client"

import { useState, useEffect } from "react"
import { Save, Shield, Bell, User, Mail, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"

interface SettingsTabProps {
  user: any
}

export function EnhancedSettingsTab({ user }: SettingsTabProps) {
  const [settings, setSettings] = useState({
    notifications_enabled: true,
    email_notifications: true,
    sms_notifications: false,
    dark_web_monitoring: false,
    scan_frequency: "weekly",
    weekly_reports: true,
    auto_scan_enabled: false,
    breach_alerts: true,
    darkweb_alerts: true,
  })

  const [profile, setProfile] = useState({
    email: user.email,
    phone_number: "",
    usernames: [],
  })

  const [scheduledScans, setScheduledScans] = useState([])
  const [newUsername, setNewUsername] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    loadSettings()
    loadProfile()
    loadScheduledScans()
  }, [])

  const loadSettings = async () => {
    try {
      const response = await fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setSettings({ ...settings, ...data.settings })
      }
    } catch (error) {
      console.log("Using default settings - API not available")
    }
  }

  const loadProfile = async () => {
    try {
      const response = await fetch("/api/profile", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setProfile((prev) => ({ ...prev, ...data.profile }))
      }
    } catch (error) {
      console.log("Using default profile - API not available")
    }
  }

  const loadScheduledScans = async () => {
    try {
      const response = await fetch("/api/scheduled-scans", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setScheduledScans(data.scans || [])
      }
    } catch (error) {
      console.log("No scheduled scans found")
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ settings }),
      })

      if (response.ok) {
        setMessage("Settings saved successfully!")
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      setMessage("Failed to save settings")
      setTimeout(() => setMessage(""), 3000)
    } finally {
      setLoading(false)
    }
  }

  const setupAutoScan = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/scheduled-scans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          email: profile.email,
          frequency: settings.scan_frequency,
        }),
      })

      if (response.ok) {
        setMessage("Automated scanning enabled!")
        setSettings((prev) => ({ ...prev, auto_scan_enabled: true }))
        loadScheduledScans()
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      setMessage("Failed to setup automated scanning")
      setTimeout(() => setMessage(""), 3000)
    } finally {
      setLoading(false)
    }
  }

  const disableAutoScan = async (scanId: string) => {
    try {
      const response = await fetch(`/api/scheduled-scans/${scanId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        setMessage("Automated scanning disabled")
        setSettings((prev) => ({ ...prev, auto_scan_enabled: false }))
        loadScheduledScans()
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      setMessage("Failed to disable automated scanning")
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const testEmailNotification = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ email: profile.email }),
      })

      if (response.ok) {
        setMessage("Test email sent! Check your inbox.")
        setTimeout(() => setMessage(""), 5000)
      }
    } catch (error) {
      setMessage("Failed to send test email")
      setTimeout(() => setMessage(""), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {message && (
        <Alert className="bg-green-900/50 border-green-700">
          <AlertDescription className="text-green-300">{message}</AlertDescription>
        </Alert>
      )}

      {/* Automated Scanning */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-white">Automated Scanning</CardTitle>
          </div>
          <CardDescription className="text-gray-400">
            Set up automatic privacy scans and get notified of new breaches
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <Label htmlFor="auto-scan" className="text-gray-300 font-medium">
                Enable Automated Scanning
              </Label>
              <p className="text-sm text-gray-400">Automatically scan for new breaches at regular intervals</p>
            </div>
            <Switch
              id="auto-scan"
              checked={settings.auto_scan_enabled}
              onCheckedChange={(checked) => {
                if (checked) {
                  setupAutoScan()
                } else {
                  // Find and disable the scan
                  const activeScan = scheduledScans.find((scan) => scan.email === profile.email)
                  if (activeScan) {
                    disableAutoScan(activeScan.id)
                  }
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300 font-medium">Scan Frequency</Label>
            <Select
              value={settings.scan_frequency}
              onValueChange={(value) => setSettings((prev) => ({ ...prev, scan_frequency: value }))}
            >
              <SelectTrigger className="bg-white/10 border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {scheduledScans.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-white font-semibold">Active Scheduled Scans</h4>
              {scheduledScans.map((scan, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
                >
                  <div>
                    <p className="text-white font-medium">{scan.email}</p>
                    <p className="text-gray-400 text-sm">
                      {scan.frequency} • Next scan: {new Date(scan.next_scan).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="border-green-500/50 text-green-300">
                      Active
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => disableAutoScan(scan.id)}
                      className="text-red-400 border-red-500/50 hover:bg-red-500/20"
                    >
                      Disable
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Notification Settings */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-blue-400" />
              <CardTitle className="text-white">Notification Preferences</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={testEmailNotification}
              disabled={loading || !settings.email_notifications}
              className="border-blue-500/50 text-blue-300 hover:bg-blue-500/20 bg-transparent"
            >
              <Mail className="w-4 h-4 mr-2" />
              Test Email
            </Button>
          </div>
          <CardDescription className="text-gray-400">
            Configure how you want to receive security alerts and updates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notifications-enabled" className="text-gray-300 font-medium">
                Enable Notifications
              </Label>
              <p className="text-sm text-gray-400">Receive security alerts and updates</p>
            </div>
            <Switch
              id="notifications-enabled"
              checked={settings.notifications_enabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, notifications_enabled: checked }))}
            />
          </div>

          <Separator className="bg-gray-700" />

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-notifications" className="text-gray-300 font-medium">
                Email Notifications
              </Label>
              <p className="text-sm text-gray-400">Get alerts via email</p>
            </div>
            <Switch
              id="email-notifications"
              checked={settings.email_notifications}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, email_notifications: checked }))}
              disabled={!settings.notifications_enabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="breach-alerts" className="text-gray-300 font-medium">
                Breach Alerts
              </Label>
              <p className="text-sm text-gray-400">Immediate alerts for new data breaches</p>
            </div>
            <Switch
              id="breach-alerts"
              checked={settings.breach_alerts}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, breach_alerts: checked }))}
              disabled={!settings.notifications_enabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="darkweb-alerts" className="text-gray-300 font-medium">
                Dark Web Alerts
              </Label>
              <p className="text-sm text-gray-400">Alerts when your data is found on dark web</p>
            </div>
            <Switch
              id="darkweb-alerts"
              checked={settings.darkweb_alerts}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, darkweb_alerts: checked }))}
              disabled={!settings.notifications_enabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="weekly-reports" className="text-gray-300 font-medium">
                Weekly Reports
              </Label>
              <p className="text-sm text-gray-400">Receive weekly privacy summaries</p>
            </div>
            <Switch
              id="weekly-reports"
              checked={settings.weekly_reports}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, weekly_reports: checked }))}
              disabled={!settings.notifications_enabled}
            />
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Security Settings */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-white">Security Settings</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Configure your security monitoring preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="dark-web-monitoring" className="text-gray-300 font-medium">
                Dark Web Monitoring
              </Label>
              <p className="text-sm text-gray-400">Monitor dark web sites for your data</p>
            </div>
            <Switch
              id="dark-web-monitoring"
              checked={settings.dark_web_monitoring}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, dark_web_monitoring: checked }))}
            />
          </div>

          <Button onClick={saveSettings} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            <Save className="w-4 h-4 mr-2" />
            Save All Settings
          </Button>
        </CardContent>
      </Card>

      {/* Profile Settings - Keep existing */}
      <Card className="bg-white/10 backdrop-blur-xl border-white/20">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-white">Profile Settings</CardTitle>
          </div>
          <CardDescription className="text-gray-400">
            Manage your personal information and monitoring preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                className="bg-white/10 border-white/20 text-white"
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-gray-300">
                Phone Number
              </Label>
              <Input
                id="phone"
                type="tel"
                value={profile.phone_number}
                onChange={(e) => setProfile((prev) => ({ ...prev, phone_number: e.target.value }))}
                className="bg-white/10 border-white/20 text-white"
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
