# PRD Language V0 - Simple, Professional, Ready to Prototype

## Core Philosophy
**Write PRDs like you normally do. Get working prototypes automatically.**
*Grounded in IEEE 830-1998 standards, but using PM-friendly language.*

---

## Language Foundation

### Core Concepts
1. **Product Scope** - Defines the product namespace, domain, and constraints
2. **Feature Definition** - Specific capability within the Product scope
3. **User Journeys** - Critical paths with user types and success criteria

### Structure Hierarchy
```
Product (namespace & constraints)
  └── Feature (specific capability)
      └── Journey (user goal, user type, success)

---

## Language Syntax

### 1. Product Scope (Required)

The Product Scope establishes the namespace and constraints for all features.

#### Syntax:
```yaml
Product: [Name]
  domain: [domain_type]          # Required: Type of product
  owner: [email/team]            # Optional: Product ownership
  version: [version_number]      # Optional: Product version
  
  constraints:                   # Optional: Global constraints
    platforms: [list]           # Supported platforms
    compliance: [list]          # Regulatory requirements
    performance:                # Performance requirements
      - [metric]: [condition]
  
  entities:                     # Optional: Domain entities
    [EntityName]:
      types: [list]            # Valid subtypes
      attributes: [list]       # Properties
  
  components: [list]           # Optional: Available UI components
```

#### Properties:

**Required:**
- `Product:` - The product name (creates the namespace)
- `domain:` - The type of product (e.g., `video_platform`, `e_commerce`, `task_management`)

**Optional:**
- `owner:` - Email or team responsible
- `version:` - Product version number
- `constraints:` - Global constraints object
  - `platforms:` - Array of supported platforms
  - `compliance:` - Array of compliance requirements  
  - `performance:` - Array of performance metrics
- `entities:` - Domain entities with types and attributes
- `components:` - Reusable UI component library

### 2. Feature Definition

Features are defined within a Product scope and inherit all its constraints.

#### Syntax:
```yaml
Feature: [Name]
  description: [What this feature does]
```

#### Rules:
- Features automatically inherit the Product's:
  - Platform constraints
  - Compliance requirements
  - Entity definitions
  - Component library
- Features can only use entities and types defined in the Product scope

### 2. Component Library (Optional)
```
Import Components: [LoginForm, NavBar from GlobalLibrary]  # Reuse existing
```

Or define local components:
```
Components:
  LoginForm(title, buttonText):
    shows:
      - {title} heading
      - Email field (required)
      - Password field (required) 
      - Button: {buttonText}
    user can:
      - Click {buttonText} -> Authenticate
    validates:
      - Email: valid format
      - Password: min 8 chars
```

### 3. Journey Definition  
```
Journey: [User Goal]         # What user wants to achieve
User type: [Who can do this] # Logged in user, Admin, New user, etc.
Success: [Criteria]          # How we know they succeeded
```

Multiple user types:
```
User type: [Logged in user, Admin user]  # List multiple types in brackets
```

Note: The first screen defined after the Journey becomes the starting point.

### 4. Requirements (IEEE-Based)

```
User Story: As a [user], I want to [action], so that [benefit]

Acceptance Criteria:
  - Given [context], when [action], then [outcome]
  
Functional Requirements:
  - System shall [verb] [object] [constraint]
  
Performance Requirements:
  - [Metric] shall be < [value] [unit]
  
Interface Requirements:
  - UI shall [display/show] [element] in [location]
  
Design Constraints:
  - Must support [platform/version]
  
Quality Attributes:
  - [Attribute]: [requirement]
```

### 5. Screen Definition
```
Screens:
  [Screen Name]:               # Unique identifier (no spaces)
    layout: [single | two-column | three-column]  # Optional: default is single
    shows:
      - ComponentName(args)    # Use defined components
      - Direct UI elements     # Or define inline
    user can:
      - [action] -> [destination]
    when [condition]:
      then [behavior]
```

#### Priority Levels (MoSCoW)
```
must have:     # Required for prototype to work
should have:   # Important but not blocking  
could have:    # Nice to have if time permits
won't have:    # Explicitly out of scope
```

#### Requirement Categories (IEEE-based but simplified)

**Functional** - What it does
```
must have:
  - Validate email format
  - Calculate total price
  - Send confirmation email
```

**Interface** - What users see and do
```
shows:                      # Visual elements
  - [static text]
  - {dynamic.variable}      # Dynamic content
  - List of [items]
  
user can:                   # Interactions
  - [action] -> [result]
  - Type in [field]
  - Select from [options]
```

**Data** - What to remember
```
stores:
  - [field] (type, constraints)
  - email (text, unique, required)
  - preferences (JSON)
```

**Rules** - Business logic
```
when [condition]:
  then [action]
  
validates:
  - [field]: [rule]
  - email: valid format
  - password: min 8 chars
```

**Performance** - Speed and scale
```
performance:
  - [metric]: [target]
  - response time: < 2s
  - concurrent users: 100
```

**Integration** - External connections
```
connects to:
  - [System]: [purpose]
  - Stripe: payment processing
  - SendGrid: email delivery
```

**Quality** - Non-functional attributes
```
quality:
  - security: [requirement]
  - accessibility: [standard]
  - reliability: [target]
```

### 4. Navigation Patterns
```
-> [Screen]                 # Navigate to screen
-> [Screen] (modal)         # Open as modal/popup
-> [Screen] (new tab)       # Open in new tab
-> Back                     # Return to previous
-> Close                    # Close modal/drawer
```

### 5. State & Conditions
```
when [user action]:         # User-triggered
  then [system response]
  
if [data condition]:        # Data-based
  then [display/behavior]
  
on [event]:                 # System events
  show [message]
  do [action]
```

### 6. Variables & Dynamic Content
```
{user.name}                 # User data
{count}                     # Calculated values
{item.property}             # Object properties
{list[index]}               # Array items
"Text with {variable}"      # Mixed content
```

---

## Component Mapping (Natural Language → UI Components)

### Input Components
| PRD Language | Maps to Component | Example |
|-------------|------------------|---------|
| `[Label] field` | textInput | `Email field` |
| `Password field` | textInput (secure) | `Password field (required)` |
| `Number field` | textInput (numeric) | `Age field` |
| `Text area` | textInput (multiline) | `Comments area` |

### Selection Components  
| PRD Language | Maps to Component | Example |
|-------------|------------------|---------|
| `Select from [...]` | dropdown | `Select from [USA, Canada, Mexico]` |
| `Toggle: [Label]` | toggle | `Toggle: Dark mode` |
| `Radio: [Options]` | radioGroup | `Radio: [Small \| Medium \| Large]` |
| `Checkbox: [Label]` | checkbox | `Checkbox: Accept terms` |

### Action Components
| PRD Language | Maps to Component | Example |
|-------------|------------------|---------|
| `Click "[Label]" ->` | button (navigation) | `Click "Continue" -> Payment` |
| `Submit ->` | button (submit) | `Submit -> Confirmation` |
| `[Action] button` | button | `Save button` |

### Display Components
| PRD Language | Maps to Component | Example |
|-------------|------------------|---------|
| `"Text"` | text | `"Welcome to our app"` |
| `{variable}` | dynamic text | `{user.name}` |
| `List of [items]` | list | `List of products` |
| `Table: [columns]` | table | `Table: [Name, Email, Status]` |

---

## Grammar Rules

### 1. Screen Names
- Use PascalCase or snake_case
- No spaces (use underscore or camelCase)
- Must be unique within product

### 2. Indentation = Hierarchy
- 2 spaces per level
- Child elements indent under parents
- Siblings at same indentation level

### 3. Keywords are Lowercase
- `must have:`, `shows:`, `user can:`
- `when:`, `then:`, `stores:`
- `connects to:`, `performance:`

### 4. Navigation Arrows
- `-> ScreenName` - Navigate to screen
- `-> Back` - Return to previous
- `-> Close` - Close modal/popup

### 5. Modifiers in Parentheses
- `(required)` - Field is mandatory
- `(optional)` - Field is optional  
- `(default: value)` - Default value
- `(placeholder: "text")` - Placeholder text

### 6. Options in Brackets
- `[Option1, Option2, Option3]` - List of choices
- `[Column1, Column2]` - Table columns

---

## Language Design Principles

### 1. Progressive Disclosure
Start simple, add detail only when needed.

### 2. Natural for PMs
Uses terms PMs already know: journeys, requirements, success criteria, MoSCoW.

### 3. Parseable by Systems
Consistent structure with clear grammar rules enables automatic prototype generation.

### 4. IEEE-Grounded
Professional foundation without overwhelming technical jargon.

### 5. Prototype-Ready
Every element maps to a concrete UI component or behavior.

---

## Is This Language Ready for V0?

### ✅ YES - Foundation is Solid

**For PMs:**
- Familiar concepts (journeys, requirements, MoSCoW)
- Natural language with structure
- Progressive - start simple, add detail as needed
- Maps to how PMs already think about products

**For System/Parser:**
- Clear grammar rules (indentation, keywords, arrows)
- Explicit component mapping table
- Unambiguous navigation graph (screen names + arrows)
- Layout specification for each screen
- Entry point defined (first screen in journey)

**What This V0 Can Generate:**
- Multi-screen prototypes with navigation
- Form inputs with validation
- Dropdowns and selections
- Business logic (when/then rules)
- Data storage requirements
- Error states and messages

**What V0 Intentionally Omits:**
- Complex layouts (keeps to 1-3 columns)
- Custom styling/branding
- Advanced components (charts, maps)
- Real backend integration
- Multi-user/role scenarios

---

## Complete Example with Components

```sp
Feature: User Authentication
Description: Secure login and registration system
Devices: [iOS, Android, Web]
Users: [New user, Existing user]
Platforms: [Mobile, Desktop]

Components:
  LoginForm(title, buttonLabel):
    shows:
      - {title} heading
      - Email field (required)
      - Password field (required)
      - Checkbox: Remember me
      - Button: {buttonLabel}
    user can:
      - Enter email
      - Enter password
      - Click {buttonLabel} -> Validate
    validates:
      - Email: valid format
      - Password: min 8 characters
      
  ErrorMessage(text):
    shows:
      - Red alert box
      - Icon: Warning
      - {text}

User Story: As a returning user, I want to login quickly, so that I can access my account

Acceptance Criteria:
  - Given valid credentials, when user submits, then login succeeds
  - Given invalid credentials, when user submits, then show error
  - Given remember me checked, when user returns, then email prefilled

Functional Requirements:
  - System shall authenticate users against database
  - System shall hash passwords using bcrypt
  - System shall maintain session for 24 hours

Screens:
  Login_Screen:
    layout: single
    shows:
      - LoginForm("Welcome Back", "Sign In")
      - Link: "Forgot password?"
      - Link: "New user? Sign up"
    
    when invalid credentials:
      then show ErrorMessage("Invalid email or password")
    
    when login succeeds:
      then navigate -> Dashboard_Screen
      
  Dashboard_Screen:
    shows:
      - "Welcome {user.name}!" heading
      - Recent activity list
    user can:
      - Click "Logout" -> Login_Screen
```

## Ready to Use

This V0 language is:
1. **Component-based** - Define once, reuse with parameters
2. **PM-friendly** - Natural language with structure
3. **Parser-ready** - Consistent syntax for automation
4. **Extensible** - Easy to add more component types

The language is ready for implementation and testing with real PRDs.