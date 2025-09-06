import { DatabaseService } from "./database"
import { BreachChecker } from "./breach-checker"
import { EmailService } from "./email-service"

export interface ScheduledScan {
  id: string
  user_id: string
  email: string
  frequency: "daily" | "weekly" | "monthly"
  last_scan: string
  next_scan: string
  is_active: boolean
  created_at: string
}

export class SchedulerService {
  // This would typically run as a background job/cron job
  static async processScheduledScans() {
    try {
      console.log("Processing scheduled scans...")

      // Get all active scheduled scans that are due
      const dueScans = await this.getDueScans()

      for (const scan of dueScans) {
        await this.processSingleScan(scan)
      }

      console.log(`Processed ${dueScans.length} scheduled scans`)
    } catch (error) {
      console.error("Scheduled scan processing error:", error)
    }
  }

  private static async getDueScans(): Promise<ScheduledScan[]> {
    // In production, this would query the database for due scans
    // For now, we'll simulate this
    const { data: scans, error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .select("*")
      .eq("is_active", true)
      .lte("next_scan", new Date().toISOString())

    if (error) {
      console.error("Error fetching due scans:", error)
      return []
    }

    return scans || []
  }

  private static async processSingleScan(scan: ScheduledScan) {
    try {
      console.log(`Processing scan for user ${scan.user_id}, email: ${scan.email}`)

      // Get user details
      const user = await DatabaseService.getUserById(scan.user_id)
      if (!user) {
        console.error(`User not found: ${scan.user_id}`)
        return
      }

      // Get user settings to check if notifications are enabled
      const settings = await DatabaseService.getUserSettings(scan.user_id)

      // Perform the scan
      const scanResult = await BreachChecker.checkEmail(scan.email, scan.user_id)

      // Get previous scan results to compare
      const previousScans = await DatabaseService.getUserScanHistory(scan.user_id, 2)
      const previousScan = previousScans.find((s) => s.email_scanned === scan.email && s.id !== scanResult)

      // Check for new breaches
      const hasNewBreaches = await this.checkForNewBreaches(scanResult, previousScan)

      // Send notification if there are new breaches and notifications are enabled
      if (hasNewBreaches && settings?.email_notifications) {
        await this.sendBreachNotification(user, scanResult)
      }

      // Update next scan time
      await this.updateNextScanTime(scan)

      console.log(`Completed scan for ${scan.email}`)
    } catch (error) {
      console.error(`Error processing scan for ${scan.email}:`, error)
    }
  }

  private static async checkForNewBreaches(currentScan: any, previousScan: any): Promise<boolean> {
    if (!previousScan) {
      // First scan, consider any breaches as "new"
      return currentScan.breaches && currentScan.breaches.length > 0
    }

    // Compare breach counts and specific breaches
    const currentBreachCount = currentScan.breach_count || 0
    const previousBreachCount = previousScan.breach_count || 0

    if (currentBreachCount > previousBreachCount) {
      return true
    }

    // Check for new specific breaches
    const currentBreaches = currentScan.scan_data?.breaches?.email_breaches || []
    const previousBreaches = previousScan.scan_data?.breaches?.email_breaches || []

    const currentBreachNames = new Set(currentBreaches.map((b) => b.name || b.Name))
    const previousBreachNames = new Set(previousBreaches.map((b) => b.name || b.Name))

    // Check if there are any new breach names
    for (const breachName of currentBreachNames) {
      if (!previousBreachNames.has(breachName)) {
        return true
      }
    }

    return false
  }

  private static async sendBreachNotification(user: any, scanResult: any) {
    try {
      const emailService = new EmailService()
      const breaches = scanResult.scan_data?.breaches?.email_breaches || []

      if (breaches.length > 0) {
        const template = EmailService.getNewBreachTemplate(breaches, scanResult.privacy_score)
        await emailService.sendEmail(user.email, template)

        console.log(`Breach notification sent to ${user.email}`)
      }
    } catch (error) {
      console.error("Failed to send breach notification:", error)
    }
  }

  private static async updateNextScanTime(scan: ScheduledScan) {
    const nextScan = this.calculateNextScanTime(scan.frequency)

    const { error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .update({
        last_scan: new Date().toISOString(),
        next_scan: nextScan,
      })
      .eq("id", scan.id)

    if (error) {
      console.error("Error updating next scan time:", error)
    }
  }

  private static calculateNextScanTime(frequency: string): string {
    const now = new Date()

    switch (frequency) {
      case "daily":
        now.setDate(now.getDate() + 1)
        break
      case "weekly":
        now.setDate(now.getDate() + 7)
        break
      case "monthly":
        now.setMonth(now.getMonth() + 1)
        break
      default:
        now.setDate(now.getDate() + 7) // Default to weekly
    }

    return now.toISOString()
  }

  // Create a scheduled scan for a user
  static async createScheduledScan(userId: string, email: string, frequency: "daily" | "weekly" | "monthly") {
    const nextScan = this.calculateNextScanTime(frequency)

    const { data, error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .insert([
        {
          user_id: userId,
          email: email,
          frequency: frequency,
          next_scan: nextScan,
          is_active: true,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create scheduled scan: ${error.message}`)
    }

    return data
  }

  // Update scheduled scan frequency
  static async updateScheduledScan(scanId: string, frequency: "daily" | "weekly" | "monthly") {
    const nextScan = this.calculateNextScanTime(frequency)

    const { data, error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .update({
        frequency: frequency,
        next_scan: nextScan,
      })
      .eq("id", scanId)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update scheduled scan: ${error.message}`)
    }

    return data
  }

  // Disable scheduled scan
  static async disableScheduledScan(scanId: string) {
    const { error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .update({ is_active: false })
      .eq("id", scanId)

    if (error) {
      throw new Error(`Failed to disable scheduled scan: ${error.message}`)
    }
  }

  // Get user's scheduled scans
  static async getUserScheduledScans(userId: string) {
    const { data, error } = await DatabaseService.supabase
      .from("scheduled_scans")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)

    if (error) {
      throw new Error(`Failed to get scheduled scans: ${error.message}`)
    }

    return data || []
  }
}
