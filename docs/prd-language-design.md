# PRD Language Design - Making Prototypes from Requirements

## Vision
Create a language that lets PMs write requirements that compile to prototypes. The language should feel like writing a normal PRD, not coding.

## Core Principle
**Write requirements, get prototypes.**

---

## V2: Refined Language Specification

### Structure (Consistent & Clear)
```
Product: [Name]
Mission: [One line description]

Journey: [User Journey Name]
  Entry: [Starting screen]
  Success: [What defines success]
  
  [Screen Name]:
    must have:
      - [requirement]
      - [requirement]
    should have:
      - [requirement]
    shows:
      - [displayed content]
    user can:
      - [action] -> [destination]
    when [trigger]:
      then [response]
```

### Core Concepts

#### 1. Requirements Language (MoSCoW)
- `must have:` → Required elements
- `should have:` → Nice-to-have elements  
- `shows:` → Display content
- `user can:` → User actions/buttons

#### 2. Element Types (Natural for PMs)

**Input Elements:**
- `Email field` - Text input with email validation
- `Password field` - Secure text input
- `Phone field` - Phone number input
- `Name field` - Text input
- `[Label] field` - Generic text input
- `[Label] field (required)` - Required field

**Actions:**
- `Click "[Label]" -> [Screen]` - Navigation button
- `Submit form -> [Screen]` - Form submission
- `Cancel -> [Screen]` - Cancel action

**Selection:**
- `Select from [A, B, C]` - Dropdown menu
- `Choose [A or B]` - Radio buttons
- `Enable/disable [Feature]` - Toggle switch
- `Check [Option]` - Checkbox

**Display:**
- `"Static text"` - Plain text
- `{variable}` - Dynamic content
- `List of [items]` - List display

#### 3. Navigation
- `->` means "navigates to"
- `opens` means "shows modal/popup"

#### 4. Validation & Errors
```
[Field] field (required, validates: email)

when invalid email:
  show error "Please enter a valid email"
```

#### 5. Dynamic Content
- `{user.name}` - Show user's name
- `{count}` - Show a count
- `{variable}` - Any dynamic value

#### 6. Common Patterns (Reusable)
```
Standard login:
  Email field (required)
  Password field (required)
  Enable/disable "Remember me"
  Click "Sign in" -> Dashboard
```

---

## Examples

### 1. Login Flow
```
Product: My App
Mission: Secure access to user accounts

Journey: User Login
  Entry: Login screen
  Success: User reaches Dashboard
  
  Login screen:
    must have:
      - Email field (required)
      - Password field (required)  
      - Click "Sign In" -> Dashboard
    should have:
      - Click "Forgot Password" -> Password Reset
      - Enable/disable "Remember Me"
    when invalid credentials:
      then show error "Invalid email or password"
  
  Dashboard:
    shows:
      - "Welcome back, {user.name}"
    user can:
      - Click "Logout" -> Login screen
```

### 2. Todo App
```
Product: Todo App
Mission: Track daily tasks simply

Journey: Manage Tasks
  Entry: Task List
  Success: Task marked complete
  
  Task List:
    must have:
      - List of tasks
      - Click "Add Task" -> New Task
    shows:
      - "{count} tasks remaining"
    user can:
      - Check task to mark complete
      - Click task -> Edit Task
    when no tasks:
      then show "No tasks yet. Add your first task!"
    
  New Task:
    must have:
      - Task name field (required)
      - Click "Save" -> Task List
      - Click "Cancel" -> Task List
    should have:
      - Select from [Low, Medium, High] priority
    when "Save" clicked:
      then validate required fields
      then -> Task List
```

### 3. E-commerce Browse
```
Product: Shop App
Mission: Browse and buy products

Journey: Find Product
  Entry: Product List
  Success: Product added to cart
  
  Product List:
    must have:
      - Grid of products
      - Each product shows name and price
    should have:
      - Search field
      - Select from [Price, Name, Newest] sort
    user can:
      - Click product -> Product Details
      - Click "Cart ({count})" -> Shopping Cart
    
  Product Details:
    shows:
      - Product image
      - Product name
      - Price
      - Description
    must have:
      - Select from [S, M, L, XL] size
      - Click "Add to Cart"
    user can:
      - Click "Back" -> Product List
    when "Add to Cart" clicked:
      then show "Added to cart!"
      then update cart count
```

---

## What We're NOT Doing (Yet)

1. **Complex layouts** - No grids, columns, positioning
2. **Styling** - No colors, fonts, sizes
3. **Data/API** - No real data, just static prototypes
4. **Complex logic** - No calculations, validations
5. **Advanced components** - No charts, maps, calendars

---

## Why This Works

1. **Reads like English** - PMs already write like this
2. **Journey-focused** - Matches how PMs think about features
3. **Requirements-driven** - Must/should/can is PM language
4. **Simple navigation** - Arrow notation is intuitive
5. **Testable** - Success criteria built in
6. **Consistent structure** - Every screen follows same pattern
7. **Natural element types** - "Email field" not "input for email"
8. **Built-in validation** - Fields can be required with validation rules
9. **Dynamic content** - Use {variables} for real data
10. **Error handling** - when/then for edge cases

---

## Next Steps

1. Test with simple app examples
2. Get feedback on syntax
3. Build parser for this language
4. Map to existing component system

---

## Open Questions

1. How to handle lists/tables?
2. Should we support basic IF/THEN logic?
3. How to indicate required vs optional fields?
4. How to handle error states generically?