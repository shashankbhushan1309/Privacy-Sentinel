"use client"

import { useState } from "react"
import { EnhancedLoginForm } from "@/components/enhanced-login-form"
import { SignUpForm } from "@/components/auth/sign-up-form"

interface AuthWrapperProps {
  onLogin: (user: any) => void
}

export function AuthWrapper({ onLogin }: AuthWrapperProps) {
  const [isLogin, setIsLogin] = useState(true)

  return isLogin ? (
    <EnhancedLoginForm onLogin={onLogin} onSwitchToSignUp={() => setIsLogin(false)} />
  ) : (
    <SignUpForm onSignUp={onLogin} onSwitchToLogin={() => setIsLogin(true)} />
  )
}
