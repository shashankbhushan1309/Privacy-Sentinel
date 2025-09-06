import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { DatabaseService } from "./database"

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key"
const JWT_EXPIRES_IN = "7d"

export interface JWTPayload {
  userId: string
  email: string
  role: string
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
  }

  static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  }

  static verifyToken(token: string): JWTPayload {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  }

  static async register(userData: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
    subscribeNewsletter: boolean
  }) {
    // Check if user already exists
    const existingUser = await DatabaseService.getUserByEmail(userData.email)
    if (existingUser) {
      throw new Error("User already exists with this email")
    }

    // Hash password
    const passwordHash = await this.hashPassword(userData.password)

    // Create user
    const user = await DatabaseService.createUser({
      email: userData.email,
      password_hash: passwordHash,
      first_name: userData.firstName,
      last_name: userData.lastName,
      phone: userData.phone,
      subscribe_newsletter: userData.subscribeNewsletter,
    })

    // Create default settings
    await DatabaseService.createUserSettings(user.id)

    // Generate token
    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    }
  }

  static async login(email: string, password: string) {
    // Get user by email
    const user = await DatabaseService.getUserByEmail(email)
    if (!user) {
      throw new Error("Invalid email or password")
    }

    // Check password
    const isValidPassword = await this.comparePassword(password, user.password_hash)
    if (!isValidPassword) {
      throw new Error("Invalid email or password")
    }

    // Update last login
    await DatabaseService.updateUserLastLogin(user.id)

    // Generate token
    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    }
  }

  static async getUserFromToken(token: string) {
    try {
      const payload = this.verifyToken(token)
      const user = await DatabaseService.getUserById(payload.userId)

      if (!user) {
        throw new Error("User not found")
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      }
    } catch (error) {
      throw new Error("Invalid token")
    }
  }
}
