import { ProductEntity } from './simple-parser'

// Global registry for Product definitions
class ProductRegistry {
  private products: Map<string, ProductEntity> = new Map()
  
  // Register a new Product
  register(product: ProductEntity): void {
    if (!product.name) {
      throw new Error('Product must have a name')
    }
    if (!product.domain) {
      throw new Error('Product must have a domain')
    }
    this.products.set(product.name, product)
  }
  
  // Get a Product by name
  get(name: string): ProductEntity | undefined {
    return this.products.get(name)
  }
  
  // Check if a Product exists
  has(name: string): boolean {
    return this.products.has(name)
  }
  
  // Get all Products
  getAll(): ProductEntity[] {
    return Array.from(this.products.values())
  }
  
  // Clear all Products (useful for testing)
  clear(): void {
    this.products.clear()
  }
  
  // Validate that a user type exists in a Product
  validateUserType(productName: string, userType: string): boolean {
    const product = this.get(productName)
    if (!product) return false
    
    const userEntity = product.entities?.User || product.entities?.user
    if (!userEntity) return true // No User entity defined, so any type is valid
    
    return userEntity.types.includes(userType)
  }
  
  // Validate that a component exists in a Product
  validateComponent(productName: string, componentName: string): boolean {
    const product = this.get(productName)
    if (!product) return false
    
    if (!product.components) return true // No components defined, so any is valid
    
    return product.components.includes(componentName)
  }
}

// Singleton instance
export const productRegistry = new ProductRegistry()