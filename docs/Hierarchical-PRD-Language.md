# Hierarchical PRD Language

A YAML-based requirements language that uses indentation to show structure and relationships.

## Basic Structure

```yaml
feature: App Name
description: Brief description

screens:
  Screen Name:
    - Element
    - Parent Element:
        - Child Element
        - Child Element
```

## Element Types

### Input Elements

#### Text Field
```yaml
- Field: Email
- Field: Password (required)
- Field: Phone (optional, placeholder: "555-1234")
```

#### Dropdown
```yaml
- Dropdown: Country [USA, Canada, Mexico]
- Dropdown: Plan [Free, Pro, Enterprise] (default: Pro)
```

#### Toggle/Checkbox
```yaml
- Toggle: Dark Mode
- Toggle: Notifications (on)
- Checkbox: Accept Terms (required)
```

#### Button
```yaml
- Button: Sign In
- Button: Continue -> Dashboard  # Navigation
- Button: Save (disabled until valid)
```

### Container Elements

#### Forms
```yaml
- Form: Login
    - Field: Email (required)
    - Field: Password (required)
    - Button: Sign In -> Dashboard
```

#### Sections
```yaml
- Section: User Details
    - Field: First Name
    - Field: Last Name
    - Field: Phone
```

#### Navigation
```yaml
- Sidebar:
    - Home
    - Products
    - Settings
    - Logout

- Tabs:
    - Overview
    - Details
    - History

- Menu:
    - File
    - Edit
    - View
```

### Display Elements

```yaml
- Text: Welcome to our app
- Display: Terms and Conditions
- Show: Error message when invalid
```

## Complete Examples

### Simple Login Screen

```yaml
feature: Authentication System

screens:
  Login:
    - Form: Login
        - Field: Email (required)
        - Field: Password (required)
        - Checkbox: Remember Me
        - Button: Sign In -> Dashboard
    
    - Section: Help
        - Link: Forgot Password -> Reset
        - Link: Create Account -> Signup
```

### Dashboard with Navigation

```yaml
feature: Admin Dashboard

screens:
  Dashboard:
    - Sidebar:
        - Dashboard
        - Users
        - Analytics
        - Settings
        - Logout
    
    - Section: Metrics
        - Text: Total Users: 1,234
        - Text: Active Today: 567
        - Button: Refresh
    
    - Table: Recent Users
        - Columns: [Name, Email, Joined, Status]
        - Actions: [View, Edit, Delete]
```

### Multi-Step Form

```yaml
feature: E-commerce Checkout

screens:
  Checkout:
    - Tabs:
        - Shipping
        - Payment
        - Review
    
    - Section: Shipping Address
        - Field: Full Name (required)
        - Field: Address Line 1 (required)
        - Field: Address Line 2
        - Field: City (required)
        - Dropdown: State [CA, NY, TX, FL]
        - Field: Zip Code (required)
    
    - Section: Payment Method
        - Radio: Payment Type [Credit Card, PayPal, Apple Pay]
        - Field: Card Number (required, secure)
        - Field: Expiry (required)
        - Field: CVV (required, secure)
    
    - Button: Continue -> Review
```

### Settings Page

```yaml
feature: User Settings

screens:
  Settings:
    - Sidebar:
        - Profile
        - Settings  
        - Security
        - Billing
    
    - Form: General Settings
        - Section: Appearance
            - Toggle: Dark Mode (off)
            - Dropdown: Theme [Light, Dark, Auto]
            - Dropdown: Font Size [Small, Medium, Large]
        
        - Section: Notifications
            - Toggle: Email Notifications (on)
            - Toggle: Push Notifications (off)
            - Toggle: SMS Alerts (off)
            - Dropdown: Frequency [Instant, Daily, Weekly]
        
        - Section: Privacy
            - Toggle: Profile Visible (on)
            - Toggle: Show Activity (off)
            - Dropdown: Who Can Message [Everyone, Friends, Nobody]
        
        - Button: Save Settings
        - Button: Cancel -> Dashboard
```

## Rules

1. **Indentation = Hierarchy**
   - Children are indented under parents
   - Same indent level = siblings

2. **Element Format**
   - `Type: Label` for basic elements
   - `Type: Label (modifiers)` for properties
   - `Type: Label [options]` for lists

3. **Navigation**
   - Use `->` for button navigation: `Button: Next -> Screen`
   - List items in navigation elements become links

4. **Properties in Parentheses**
   - `(required)` - field is mandatory
   - `(optional)` - field is optional
   - `(on)` or `(off)` - toggle default state
   - `(placeholder: "text")` - placeholder text
   - `(default: value)` - default selection

5. **Lists in Brackets**
   - `[Option1, Option2, Option3]` for dropdown options
   - `[Column1, Column2]` for table columns

## Benefits

1. **Visual Hierarchy** - Indentation shows structure
2. **Less Repetition** - Parent context is implicit
3. **Readable** - Looks like an outline
4. **Parseable** - Valid YAML format
5. **Flexible** - Mix different element types easily