import crypto from "crypto"

export class EncryptionService {
  private static readonly ALGORITHM = "aes-256-gcm"
  private static readonly KEY = process.env.ENCRYPTION_KEY || "default-key-change-in-production-32"

  static encrypt(text: string): string {
    try {
      const iv = crypto.randomBytes(16)
      const cipher = crypto.createCipher(this.ALGORITHM, this.KEY)

      let encrypted = cipher.update(text, "utf8", "hex")
      encrypted += cipher.final("hex")

      const authTag = cipher.getAuthTag()

      return iv.toString("hex") + ":" + authTag.toString("hex") + ":" + encrypted
    } catch (error) {
      console.error("Encryption error:", error)
      throw new Error("Failed to encrypt data")
    }
  }

  static decrypt(encryptedData: string): string {
    try {
      const parts = encryptedData.split(":")
      if (parts.length !== 3) {
        throw new Error("Invalid encrypted data format")
      }

      const iv = Buffer.from(parts[0], "hex")
      const authTag = Buffer.from(parts[1], "hex")
      const encrypted = parts[2]

      const decipher = crypto.createDecipher(this.ALGORITHM, this.KEY)
      decipher.setAuthTag(authTag)

      let decrypted = decipher.update(encrypted, "hex", "utf8")
      decrypted += decipher.final("utf8")

      return decrypted
    } catch (error) {
      console.error("Decryption error:", error)
      throw new Error("Failed to decrypt data")
    }
  }

  static hash(data: string): string {
    return crypto.createHash("sha256").update(data).digest("hex")
  }

  static generateSecureToken(length = 32): string {
    return crypto.randomBytes(length).toString("hex")
  }
}
