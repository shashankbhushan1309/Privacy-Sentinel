export interface DarkWebFinding {
  identifier: string
  source: string
  dateFound: string
  context: string
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  confidence: number
  dataTypes: string[]
  marketplaceUrl?: string
  price?: number
}

export class DarkWebService {
  private static readonly API_KEY = process.env.DARKWEB_API_KEY
  private static readonly API_URL = "https://api.darkwebmonitoring.com/v1" // Example API

  static async scanEmail(email: string): Promise<DarkWebFinding[]> {
    if (!this.API_KEY) {
      console.warn("Dark web API key not provided, using simulated data")
      return this.getSimulatedFindings(email)
    }

    try {
      // Example API call - replace with actual dark web monitoring service
      const response = await fetch(`${this.API_URL}/scan`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: email,
          type: "email",
          deep_scan: true,
        }),
      })

      if (!response.ok) {
        throw new Error(`Dark web API error: ${response.status}`)
      }

      const data = await response.json()
      return this.transformApiResponse(data)
    } catch (error) {
      console.error("Dark web monitoring error:", error)
      return this.getSimulatedFindings(email)
    }
  }

  private static transformApiResponse(apiData: any): DarkWebFinding[] {
    // Transform the API response to our format
    return (
      apiData.findings?.map((finding: any) => ({
        identifier: finding.identifier,
        source: finding.source_name,
        dateFound: finding.discovered_date,
        context: finding.context,
        severity: finding.risk_level,
        confidence: finding.confidence_score,
        dataTypes: finding.exposed_data_types,
        marketplaceUrl: finding.marketplace_url,
        price: finding.listing_price,
      })) || []
    )
  }

  private static getSimulatedFindings(email: string): DarkWebFinding[] {
    // Simulate dark web findings based on email characteristics
    const domain = email.split("@")[1]
    const findings: DarkWebFinding[] = []

    // Higher chance for common domains
    const commonDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"]
    const riskMultiplier = commonDomains.includes(domain) ? 0.3 : 0.1

    if (Math.random() < riskMultiplier) {
      findings.push({
        identifier: email,
        source: "Underground Marketplace",
        dateFound: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString(),
        context: "Email found in credential database for sale",
        severity: "HIGH",
        confidence: 0.85,
        dataTypes: ["email", "password_hash", "personal_info"],
        price: Math.floor(Math.random() * 50) + 10,
      })
    }

    if (Math.random() < riskMultiplier * 0.5) {
      findings.push({
        identifier: email,
        source: "Hacker Forum",
        dateFound: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
        context: "Email mentioned in data dump discussion",
        severity: "MEDIUM",
        confidence: 0.72,
        dataTypes: ["email", "username"],
      })
    }

    return findings
  }

  static async scanMultipleIdentifiers(identifiers: string[]): Promise<Map<string, DarkWebFinding[]>> {
    const results = new Map<string, DarkWebFinding[]>()

    for (const identifier of identifiers) {
      try {
        const findings = await this.scanEmail(identifier)
        results.set(identifier, findings)
      } catch (error) {
        console.error(`Dark web scan failed for ${identifier}:`, error)
        results.set(identifier, [])
      }
    }

    return results
  }
}
