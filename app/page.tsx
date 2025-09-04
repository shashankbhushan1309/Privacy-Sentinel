"use client"

import { useState, useEffect } from "react"
import { AuthWrapper } from "@/components/auth/auth-wrapper"
import { ProfessionalDashboard } from "@/components/professional-dashboard"
import { AdminDashboard } from "@/components/admin-dashboard"
import { LoadingScreen } from "@/components/loading-screen"

export default function Home() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token")
    const userData = localStorage.getItem("userData")

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      } catch (error) {
        localStorage.removeItem("token")
        localStorage.removeItem("userData")
      }
    }
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem("userData", JSON.stringify(userData))
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userData")
    setUser(null)
  }

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <AuthWrapper onLogin={handleLogin} />
  }

  // Check if user is admin
  if (user.role === "admin") {
    return <AdminDashboard user={user} onLogout={handleLogout} />
  }

  return <ProfessionalDashboard user={user} onLogout={handleLogout} />
}
