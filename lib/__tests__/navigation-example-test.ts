import { parseSimplePRD } from '../simple-parser'
import { buildPrototypeFromFeature } from '../prototype-builder'
import * as fs from 'fs'
import * as path from 'path'

describe('Navigation Example', () => {
  test('generates shopping app prototype with proper navigation', () => {
    // Read the navigation example file
    const prdPath = path.join(__dirname, '..', '..', 'examples', 'navigation-example.yaml')
    const prdContent = fs.readFileSync(prdPath, 'utf-8')
    
    const parsed = parseSimplePRD(prdContent)
    const spec = buildPrototypeFromFeature(parsed)
    
    // Verify basic structure
    expect(spec).toBeDefined()
    expect(spec.product.name).toBe('ProductBrowsing')
    
    // Check for expected pages
    const pageNames = spec.pages.map(p => p.title)
    expect(pageNames).toContain('HomePage')
    expect(pageNames).toContain('ProductListPage')
    expect(pageNames).toContain('ProductDetailPage')
    expect(pageNames).toContain('CartPage')
    expect(pageNames).toContain('CheckoutPage')
    expect(pageNames).toContain('OrderConfirmationPage')
    
    // HomePage should NOT have a back button (it's the entry page)
    const homePage = spec.pages.find(p => p.title === 'HomePage')
    expect(homePage).toBeDefined()
    const homeBackButton = homePage!.components.find(c => c.id === 'back_button')
    expect(homeBackButton).toBeUndefined()
    
    // ProductListPage should have a back button
    const productListPage = spec.pages.find(p => p.title === 'ProductListPage')
    expect(productListPage).toBeDefined()
    const listBackButton = productListPage!.components.find(c => c.id === 'back_button')
    expect(listBackButton).toBeDefined()
    expect(listBackButton?.action).toBe('nav:back')
    
    // ProductDetailPage should have a back button
    const detailPage = spec.pages.find(p => p.title === 'ProductDetailPage')
    expect(detailPage).toBeDefined()
    const detailBackButton = detailPage!.components.find(c => c.id === 'back_button')
    expect(detailBackButton).toBeDefined()
    
    // CartPage should have both back button and checkout button
    const cartPage = spec.pages.find(p => p.title === 'CartPage')
    expect(cartPage).toBeDefined()
    const cartBackButton = cartPage!.components.find(c => c.id === 'back_button')
    expect(cartBackButton).toBeDefined()
    const checkoutButton = cartPage!.components.find(c => c.label === 'Checkout')
    expect(checkoutButton).toBeDefined()
    
    // CheckoutPage should have back button and form fields
    const checkoutPage = spec.pages.find(p => p.title === 'CheckoutPage')
    expect(checkoutPage).toBeDefined()
    const checkoutBackButton = checkoutPage!.components.find(c => c.id === 'back_button')
    expect(checkoutBackButton).toBeDefined()
    
    // Verify form fields were created from journey steps
    const hasAddressField = checkoutPage!.components.some(c => 
      c.type === 'textInput' && c.label === 'Address'
    )
    expect(hasAddressField).toBeTruthy()
    
    // Payment details might create a different label
    const hasPaymentField = checkoutPage!.components.some(c => 
      c.type === 'textInput' && (c.label === 'Payment' || c.label === 'Details')
    )
    expect(hasPaymentField).toBeTruthy()
    
    // OrderConfirmationPage should have Continue Shopping button
    const confirmPage = spec.pages.find(p => p.title === 'OrderConfirmationPage')
    expect(confirmPage).toBeDefined()
    const continueButton = confirmPage!.components.find(c => c.label === 'Continue Shopping')
    expect(continueButton).toBeDefined()
    
    // Log summary for debugging
    console.log('Navigation Example Summary:')
    console.log(`Total pages: ${spec.pages.length}`)
    console.log(`Pages with back buttons: ${
      spec.pages.filter(p => p.components.some(c => c.id === 'back_button')).length
    }`)
    spec.pages.forEach(page => {
      const hasBack = page.components.some(c => c.id === 'back_button')
      console.log(`- ${page.title}: ${hasBack ? 'has back button' : 'no back button (entry page)'}`)
    })
  })
})