import { UserEntity } from './simple-parser'

// Global registry for User definitions
class UserRegistry {
  private users: Map<string, UserEntity> = new Map()
  
  // Register a new User
  register(user: UserEntity): void {
    if (!user.name) {
      throw new Error('User must have a name')
    }
    this.users.set(user.name, user)
  }
  
  // Get a User by name
  get(name: string): UserEntity | undefined {
    return this.users.get(name)
  }
  
  // Check if a User exists
  has(name: string): boolean {
    return this.users.has(name)
  }
  
  // Get all Users
  getAll(): UserEntity[] {
    return Array.from(this.users.values())
  }
  
  // Clear all Users (useful for testing)
  clear(): void {
    this.users.clear()
  }
  
  // Validate that a user has permission to access a feature
  validateAccess(userName: string, featureName: string): boolean {
    const user = this.get(userName)
    if (!user) return false
    
    // If no constraints, allow all
    if (!user.constraints) return true
    
    // Check explicit deny list first
    if (user.constraints.cannotAccess?.includes(featureName)) {
      return false
    }
    
    // If canAccess is defined, feature must be in the list
    if (user.constraints.canAccess) {
      return user.constraints.canAccess.includes(featureName)
    }
    
    // Default to allow
    return true
  }
  
  // Check if a user has a specific permission
  hasPermission(userName: string, permission: string): boolean {
    const user = this.get(userName)
    if (!user) return false
    
    return user.permissions?.includes(permission) || false
  }
}

// Singleton instance
export const userRegistry = new UserRegistry()