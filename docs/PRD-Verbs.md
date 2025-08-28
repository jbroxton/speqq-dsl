# PRD Language Verbs
*Core verbs that PMs use when writing product requirements*

## Verb Categories

### 1. CRUD Operations
| Verb | Usage | Example |
|------|-------|---------|
| **Add** | Add a component to screen/position | `Add a submit button to bottom of form` |
| **Remove** | Remove component from screen | `Remove footer from login screen` |
| **Update** | Update existing component property | `Update button label to "Sign In"` |
| **Replace** | Replace one component with another | `Replace dropdown with radio buttons` |

### 2. Display & Visibility
| Verb | Usage | Example |
|------|-------|---------|
| **Show** | Show element conditionally | `Show error message when email is invalid` |
| **Hide** | Hide element conditionally | `Hide advanced options by default` |
| **Display** | Display static content | `Display "Welcome back" at top of page` |
| **Present** | Present information to user | `Present terms before signup` |

### 3. User Capabilities
| Verb | Usage | Example |
|------|-------|---------|
| **Enable** | Enable user action/feature | `Enable users to upload files` |
| **Disable** | Disable user action/feature | `Disable submit when form is incomplete` |
| **Allow** | Allow specific behavior | `Allow users to select multiple options` |
| **Prevent** | Prevent specific behavior | `Prevent users from submitting empty forms` |
| **Let** | Let users perform action | `Let users skip onboarding` |

### 4. Requirements & Constraints
| Verb | Usage | Example |
|------|-------|---------|
| **Require** | Make field/action mandatory | `Require email for signup` |
| **Make** | Set field property | `Make phone number optional` |
| **Set** | Set default value | `Set default country to USA` |
| **Limit** | Set maximum constraint | `Limit password to 20 characters` |
| **Restrict** | Restrict options/access | `Restrict file types to PDF only` |
| **Validate** | Validate input format | `Validate email format before submit` |

### 5. Navigation & Flow
| Verb | Usage | Example |
|------|-------|---------|
| **Navigate** | Navigate to another screen | `Navigate to dashboard after login` |
| **Redirect** | Redirect user automatically | `Redirect to home when session expires` |
| **Open** | Open screen/modal | `Open settings in modal window` |
| **Close** | Close screen/modal | `Close popup after save` |
| **Go** | Go to specific screen | `Go to checkout when user clicks buy` |
| **Return** | Return to previous screen | `Return to list after delete` |

### 6. Layout & Organization
| Verb | Usage | Example |
|------|-------|---------|
| **Place** | Place component at position | `Place sidebar on left of screen` |
| **Position** | Position element specifically | `Position logo at top-left` |
| **Group** | Group related items | `Group billing fields together` |
| **Separate** | Separate into sections | `Separate personal and work info` |
| **Order** | Order items by criteria | `Order products by price` |
| **Arrange** | Arrange in specific layout | `Arrange cards in 3 columns` |
| **Align** | Align elements | `Align buttons to the right` |

### 7. Data & State
| Verb | Usage | Example |
|------|-------|---------|
| **Save** | Save data persistently | `Save preferences to user profile` |
| **Load** | Load data from source | `Load recent transactions on login` |
| **Clear** | Clear data/form | `Clear form after submission` |
| **Reset** | Reset to default state | `Reset filters to default` |
| **Store** | Store data temporarily | `Store draft in local storage` |
| **Fetch** | Fetch data from API | `Fetch user data on page load` |

### 8. User Feedback
| Verb | Usage | Example |
|------|-------|---------|
| **Notify** | Notify user of event | `Notify user when upload completes` |
| **Alert** | Alert user to important info | `Alert when session will expire` |
| **Confirm** | Confirm user action | `Confirm before deleting account` |
| **Inform** | Inform user of status | `Inform user of password requirements` |

---

## Implementation Priority

### Phase 1: Core (Implement First)
- Add / Remove
- Show / Hide  
- Require / Make (optional)
- Navigate / Go
- Set (defaults)
- Display

### Phase 2: Common Operations
- Enable / Disable
- Allow / Prevent
- Place / Position
- Save / Load
- Update
- Group

### Phase 3: Advanced
- Validate
- Limit / Restrict
- Order / Sort
- Notify / Alert
- Open / Close (modals)
- Replace

---

## Verb Patterns

Each verb follows specific syntactic patterns:

### Component Operations
```
Add [component] to [screen/position]
Remove [component] from [screen]
Update [component] [property] to [value]
Replace [component] with [component]
```

### Conditional Operations
```
Show [element] when [condition]
Hide [element] when/if [condition]
Enable [feature] when [condition]
Disable [feature] until [condition]
```

### Navigation Operations
```
Navigate to [screen] when [user action]
Go to [screen] after [event]
Open [screen/modal] when [trigger]
Return to [screen] after [action]
```

### Data Operations
```
Set [field] to [value]
Require [field] for [action]
Limit [field] to [constraint]
Validate [field] as [type]
```

### Layout Operations
```
Place [component] on [position] of [scope]
Group [items] in [container]
Order [items] by [criteria]
Align [elements] to [position]
```

---

## Examples in Context

### Complete Screen Definition
```
Screen: User Profile

Add a header to top of screen.
Display "Profile Settings" as page title.

Add a sidebar on left of screen.
The sidebar contains Account, Privacy, Notifications.

Group profile fields in Personal Information section.
Require first name for profile.
Require last name for profile.
Make phone number optional.

Add profile photo upload to right side.
Allow users to upload JPG or PNG only.
Limit file size to 5MB.

Show delete account button in danger zone.
Require password confirmation before account deletion.

Add save button at bottom of form.
Disable save until required fields are complete.
Navigate to dashboard when save is successful.
Show "Profile updated" message after save.
```

---

## Notes for Parser Implementation

1. **Verb Recognition**: Parser should identify verb at start of sentence
2. **Object Extraction**: Identify what is being acted upon (component, field, screen)
3. **Condition Parsing**: Extract conditions for conditional verbs (when, if, until)
4. **Target Identification**: Identify target screens for navigation
5. **Value Extraction**: Extract values for Set, Update operations
6. **Position Parsing**: Extract position information (top, left, bottom, right)

---

## Grammar Rules

1. Sentences start with a verb (imperative mood)
2. Use present tense for conditions
3. Be explicit about targets (which screen, which field)
4. Conditions use "when", "if", "until", "after", "before"
5. Positions use "on", "at", "to", "in"
6. Lists use commas with "and" optional before last item