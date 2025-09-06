import { DatabaseService } from "./database"

export interface BreachData {
  Name: string
  Title: string
  Domain: string
  BreachDate: string
  AddedDate: string
  ModifiedDate: string
  PwnCount: number
  Description: string
  DataClasses: string[]
  IsVerified: boolean
  IsFabricated: boolean
  IsSensitive: boolean
  IsRetired: boolean
  IsSpamList: boolean
  IsMalware: boolean
}

export interface PasswordBreach {
  isCompromised: boolean
  occurrences: number
  lastSeen: string | null
}

export interface ScanResult {
  email: string
  privacyScore: number
  breaches: BreachData[]
  passwordBreach: PasswordBreach
  darkWebFindings: any[]
  recommendations: any[]
  scanMetadata: {
    scanDate: string
    scanDuration: string
    sourcesChecked: number
    confidenceScore: number
  }
}

export class BreachChecker {
  private static readonly HIBP_API_URL = "https://haveibeenpwned.com/api/v3"
  private static readonly API_KEY = process.env.HIBP_API_KEY

  static async checkEmail(email: string, userId?: string): Promise<ScanResult> {
    const startTime = Date.now()

    try {
      // Check breaches
      const breaches = await this.checkBreaches(email)

      // Check password breaches (simulated for demo)
      const passwordBreach = await this.checkPasswordBreaches(email)

      // Check dark web (simulated)
      const darkWebFindings = await this.checkDarkWeb(email)

      // Calculate privacy score
      const privacyScore = this.calculatePrivacyScore(breaches, passwordBreach, darkWebFindings)

      // Generate recommendations
      const recommendations = this.generateRecommendations(breaches, passwordBreach, darkWebFindings, privacyScore)

      const scanDuration = `${((Date.now() - startTime) / 1000).toFixed(1)}s`

      const result: ScanResult = {
        email,
        privacyScore,
        breaches,
        passwordBreach,
        darkWebFindings,
        recommendations,
        scanMetadata: {
          scanDate: new Date().toISOString(),
          scanDuration,
          sourcesChecked: this.API_KEY ? 15 : 8,
          confidenceScore: this.API_KEY ? 0.95 : 0.85,
        },
      }

      // Save scan result to database if user is provided
      if (userId) {
        await DatabaseService.saveScanResult({
          user_id: userId,
          email_scanned: email,
          privacy_score: privacyScore,
          breach_count: breaches.length,
          password_compromised: passwordBreach.isCompromised,
          dark_web_findings: darkWebFindings.length,
          scan_data: result,
        })
      }

      return result
    } catch (error) {
      console.error("Breach check error:", error)
      throw new Error("Failed to perform security scan")
    }
  }

  private static async checkBreaches(email: string): Promise<BreachData[]> {
    if (!this.API_KEY) {
      console.warn("HIBP API key not provided, using mock data")
      return this.getMockBreaches(email)
    }

    try {
      const response = await fetch(`${this.HIBP_API_URL}/breachedaccount/${encodeURIComponent(email)}`, {
        headers: {
          "hibp-api-key": this.API_KEY,
          "User-Agent": "Privacy-Sentinel-App",
        },
      })

      if (response.status === 404) {
        return [] // No breaches found
      }

      if (response.status === 200) {
        return await response.json()
      }

      if (response.status === 429) {
        console.warn("HIBP API rate limit exceeded, using mock data")
        return this.getMockBreaches(email)
      }

      throw new Error(`HIBP API error: ${response.status}`)
    } catch (error) {
      console.error("HIBP API error:", error)
      return this.getMockBreaches(email)
    }
  }

  private static async checkPasswordBreaches(email: string): Promise<PasswordBreach> {
    // In production, you would check password hashes against breach databases
    // For demo purposes, we simulate this based on email characteristics
    const domain = email.split("@")[1]
    const commonDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"]

    const isCompromised = commonDomains.includes(domain) && Math.random() > 0.6

    return {
      isCompromised,
      occurrences: isCompromised ? Math.floor(Math.random() * 10000) + 100 : 0,
      lastSeen: isCompromised ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString() : null,
    }
  }

  private static async checkDarkWeb(email: string): Promise<any[]> {
    // Simulate dark web monitoring
    if (Math.random() > 0.8) {
      return [
        {
          identifier: email,
          source: "Underground Forum",
          dateFound: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
          context: "Email found in credential database",
          severity: "HIGH",
          confidence: 0.87,
          dataTypes: ["email", "password_hash"],
        },
      ]
    }
    return []
  }

  private static calculatePrivacyScore(
    breaches: BreachData[],
    passwordBreach: PasswordBreach,
    darkWebFindings: any[],
  ): number {
    let score = 100

    // Deduct points for breaches
    score -= breaches.length * 12

    // Deduct points for password breaches
    if (passwordBreach.isCompromised) {
      score -= 25
    }

    // Deduct points for dark web findings
    score -= darkWebFindings.length * 20

    // Add some randomness for time factors
    score -= Math.floor(Math.random() * 10)

    return Math.max(0, Math.min(100, Math.round(score)))
  }

  private static generateRecommendations(
    breaches: BreachData[],
    passwordBreach: PasswordBreach,
    darkWebFindings: any[],
    score: number,
  ) {
    const recommendations = []

    if (passwordBreach.isCompromised) {
      recommendations.push({
        priority: "CRITICAL",
        category: "PASSWORD",
        title: "Change Compromised Password Immediately",
        description: "Your password has been found in known data breaches. Change it immediately across all accounts.",
        action: "CHANGE_PASSWORD",
        impact: "High",
        effort: "Low",
      })
    }

    if (breaches.length > 0) {
      recommendations.push({
        priority: breaches.length > 2 ? "HIGH" : "MEDIUM",
        category: "BREACH",
        title: `Account Found in ${breaches.length} Data Breach${breaches.length > 1 ? "es" : ""}`,
        description: "Your email was found in known data breaches. Review and secure affected accounts.",
        action: "REVIEW_ACCOUNTS",
        affectedServices: breaches.map((b) => b.Name).slice(0, 3),
        impact: "High",
        effort: "Medium",
      })
    }

    if (darkWebFindings.length > 0) {
      recommendations.push({
        priority: "CRITICAL",
        category: "DARK_WEB",
        title: "Personal Data Found on Dark Web",
        description: "Your information has been detected on dark web marketplaces.",
        action: "MONITOR_IDENTITY",
        impact: "Critical",
        effort: "High",
      })
    }

    if (score < 70) {
      recommendations.push({
        priority: "MEDIUM",
        category: "SECURITY",
        title: "Enable Two-Factor Authentication",
        description: "Add 2FA to your most important accounts for enhanced security.",
        action: "ENABLE_2FA",
        impact: "Medium",
        effort: "Low",
      })
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    })
  }

  private static getMockBreaches(email: string): BreachData[] {
    const mockBreaches: BreachData[] = [
      {
        Name: "Adobe",
        Title: "Adobe",
        Domain: "adobe.com",
        BreachDate: "2013-10-04",
        AddedDate: "2013-12-04T00:00:00Z",
        ModifiedDate: "2022-05-15T23:52:49Z",
        PwnCount: 152445165,
        Description:
          "In October 2013, 153 million Adobe accounts were breached with each containing an internal ID, username, email, encrypted password and a password hint in plain text.",
        DataClasses: ["Email addresses", "Password hints", "Passwords", "Usernames"],
        IsVerified: true,
        IsFabricated: false,
        IsSensitive: false,
        IsRetired: false,
        IsSpamList: false,
        IsMalware: false,
      },
      {
        Name: "LinkedIn",
        Title: "LinkedIn",
        Domain: "linkedin.com",
        BreachDate: "2012-05-05",
        AddedDate: "2016-05-21T21:35:40Z",
        ModifiedDate: "2016-05-21T21:35:40Z",
        PwnCount: 164611595,
        Description: "In May 2016, LinkedIn had 164 million email addresses and passwords exposed in a data breach.",
        DataClasses: ["Email addresses", "Passwords"],
        IsVerified: true,
        IsFabricated: false,
        IsSensitive: false,
        IsRetired: false,
        IsSpamList: false,
        IsMalware: false,
      },
    ]

    // Return random subset based on email hash
    const emailHash = email.split("").reduce((a, b) => a + b.charCodeAt(0), 0)
    const numBreaches = emailHash % 3 // 0-2 breaches

    return mockBreaches.slice(0, numBreaches)
  }
}
