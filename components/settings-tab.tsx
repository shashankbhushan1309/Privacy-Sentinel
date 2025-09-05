"use client"

import { useState, useEffect } from "react"
import { Save, Shield, Bell, User, Trash2 } from "lucide-react"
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

export function SettingsTab({ user }: SettingsTabProps) {
  const [settings, setSettings] = useState({
    notifications_enabled: true,
    email_notifications: true,
    sms_notifications: false,
    dark_web_monitoring: false,
    scan_frequency: "weekly",
    weekly_reports: true,
  })
  const [profile, setProfile] = useState({
    email: user.email,
    phone_number: "",
    usernames: [],
  })
  const [newUsername, setNewUsername] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    loadSettings()
    loadProfile()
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
        setSettings(data.settings || settings)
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

  const saveProfile = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ profile }),
      })

      if (response.ok) {
        setMessage("Profile updated successfully!")
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      setMessage("Failed to update profile")
      setTimeout(() => setMessage(""), 3000)
    } finally {
      setLoading(false)
    }
  }

  const addUsername = () => {
    if (newUsername && !profile.usernames.includes(newUsername)) {
      setProfile((prev) => ({
        ...prev,
        usernames: [...prev.usernames, newUsername],
      }))
      setNewUsername("")
    }
  }

  const removeUsername = (username: string) => {
    setProfile((prev) => ({
      ...prev,
      usernames: prev.usernames.filter((u) => u !== username),
    }))
  }

  const deleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      try {
        const response = await fetch("/api/account", {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          localStorage.removeItem("token")
          localStorage.removeItem("userData")
          window.location.reload()
        }
      } catch (error) {
        setMessage("Failed to delete account")
        setTimeout(() => setMessage(""), 3000)
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {message && (
        <Alert className="bg-green-900/50 border-green-700">
          <AlertDescription className="text-green-300">{message}</AlertDescription>
        </Alert>
      )}

      {/* Profile Settings */}
      <Card className="bg-gray-800/50 border-gray-700">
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
                onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
                className="bg-gray-700 border-gray-600 text-white"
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
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Usernames to Monitor</Label>
            <div className="flex space-x-2">
              <Input
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter username"
                onKeyPress={(e) => e.key === "Enter" && addUsername()}
              />
              <Button onClick={addUsername} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {profile.usernames.map((username, index) => (
                <Badge key={index} variant="secondary" className="bg-gray-700 text-gray-300">
                  {username}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 h-4 w-4 p-0"
                    onClick={() => removeUsername(username)}
                  >
                    ×
                  </Button>
                </Badge>
              ))}
            </div>
          </div>

          <Button onClick={saveProfile} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            <Save className="w-4 h-4 mr-2" />
            Save Profile
          </Button>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-white">Notification Preferences</CardTitle>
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
              <Label htmlFor="sms-notifications" className="text-gray-300 font-medium">
                SMS Notifications
              </Label>
              <p className="text-sm text-gray-400">Get critical alerts via SMS</p>
            </div>
            <Switch
              id="sms-notifications"
              checked={settings.sms_notifications}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, sms_notifications: checked }))}
              disabled={!settings.notifications_enabled || !profile.phone_number}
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

      {/* Security Settings */}
      <Card className="bg-gray-800/50 border-gray-700">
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

          <div className="space-y-2">
            <Label className="text-gray-300 font-medium">Scan Frequency</Label>
            <Select
              value={settings.scan_frequency}
              onValueChange={(value) => setSettings((prev) => ({ ...prev, scan_frequency: value }))}
            >
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={saveSettings} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            <Save className="w-4 h-4 mr-2" />
            Save Security Settings
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-red-900/20 border-red-700">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            <CardTitle className="text-white">Danger Zone</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Irreversible and destructive actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Delete Account</h4>
              <p className="text-sm text-gray-400">Permanently delete your account and all associated data</p>
            </div>
            <Button variant="destructive" onClick={deleteAccount} className="bg-red-600 hover:bg-red-700">
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
