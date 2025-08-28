# PRD Language Specification
*A requirements language that looks like what PMs actually write*

## Philosophy
Write requirements exactly how you'd describe them to a designer. Each line is a simple, clear instruction that both humans and machines understand.

---

## Basic Structure

### Defining a Product
```
Product: Spotify Onboarding
Description: New user signup and initial preferences
```

### Defining Screens
```
Screen: Login
The user can enter their email address.
The user can enter their password.
The user can click Sign In to proceed.
```

### More Natural Variations (All Valid)
```
Screen: User Preferences

Users should be able to select their notification preferences.
There should be a dropdown for notification method with options Email, SMS, and Push.
The notification method should default to Email.
Users need to choose their preferred language.
The Save button should be at the bottom.
```

---

## Core Patterns

### 1. Input Fields
```
The user can enter their [field name].
Users can type their [field name].
There should be a field for [field name].
[Field name] is required.
[Field name] is optional.
```

Examples:
- The user can enter their email address.
- Users can type their full name.
- There should be a field for phone number.
- Email address is required.

### 2. Dropdowns/Selects
```
The user can select [field name] from [option1, option2, option3].
There should be a dropdown for [field name] with options [list].
[Field name] options are [list].
[Field name] defaults to [value].
```

Examples:
- The user can select country from USA, Canada, Mexico.
- There should be a dropdown for language with options English, Spanish, French.
- Notification method defaults to Email.

### 3. Toggles/Checkboxes
```
The user can enable/disable [setting name].
The user can turn on/off [setting name].
There should be a toggle for [setting name].
[Setting name] is on/off by default.
The user must accept [terms/conditions].
```

Examples:
- The user can enable notifications.
- There should be a toggle for dark mode.
- Autoplay is on by default.
- The user must accept terms of service.

### 4. Buttons/Actions
```
The user can click [button name] to [action].
There should be a [button name] button.
When the user clicks [button], [result].
The [button] should be disabled until [condition].
```

Examples:
- The user can click Continue to go to the next step.
- There should be a Save button.
- When the user clicks Submit, navigate to Dashboard.
- The Submit button should be disabled until all required fields are complete.

### 5. Layout Instructions
```
Use a [single column / two column / three column] layout.
Place [element] at the [top/bottom/left/right].
Group [element1, element2] together.
Show [element] above/below [element].
```

Examples:
- Use a two column layout.
- Place the logo at the top.
- Group email and password fields together.

### 6. Conditional Logic
```
Show [element] when [condition].
Hide [element] if [condition].
Enable [element] only when [condition].
[Element] appears after [action].
```

Examples:
- Show email field when notification method is Email.
- Hide advanced options by default.
- Enable Submit only when form is valid.
- Success message appears after form submission.

### 7. Validation Rules
```
[Field] must be a valid [type].
[Field] should be at least [N] characters.
[Field] cannot be empty.
[Field] must match [pattern].
Show "[message]" if [condition].
```

Examples:
- Email must be a valid email address.
- Password should be at least 8 characters.
- Phone number must match XXX-XXX-XXXX format.
- Show "Email already exists" if email is taken.

---

## Multi-Screen Flows

### Navigation Flow
```
Flow: Onboarding
1. User starts on Welcome screen
2. Clicking Get Started goes to Sign Up
3. After Sign Up, go to Preferences
4. Clicking Finish goes to Dashboard
```

### User Journey
```
Journey: First Time User
- User lands on Welcome page
- User creates account on Sign Up
- User sets preferences on Settings
- User reaches Dashboard
```

---

## Complete Example

```
Product: Task Management App
Description: A simple app for managing daily tasks

Screen: Sign Up
Use a single column layout.
The user can enter their email address.
The user can enter their password.
Password should be at least 8 characters.
The user can enter their full name.
The user must accept terms of service.
There should be a Sign Up button at the bottom.
The Sign Up button should be disabled until all fields are complete.
Show "Email already exists" if email is taken.

Screen: Task List
Use a two column layout.
The left side shows the list of tasks.
The right side shows task details.
The user can click Add Task to create a new task.
Each task shows its title and due date.
Completed tasks should be crossed out.
The user can filter tasks by status from All, Active, Completed.
Status filter defaults to All.

Screen: Task Creation
The user can enter task title.
Task title is required.
The user can enter task description.
The user can select priority from Low, Medium, High.
Priority defaults to Medium.
The user can pick a due date.
The user can assign the task to a team member.
There should be a Cancel button and a Create button.
When the user clicks Create, return to Task List.

Flow: Creating a Task
1. User clicks Add Task on Task List
2. User fills in task details on Task Creation
3. Clicking Create returns to Task List
4. New task appears in the list
```

---

## Parsing Rules

1. **Each line = one requirement**
2. **Natural variations are accepted** (AI learns synonyms)
3. **Values use plain text** (not quotes unless in lists)
4. **Lists use commas** (option1, option2, option3)
5. **Screens must be defined** before referencing
6. **Common words are ignored** ("should be", "need to", etc.)

---

## Why This Works

- **Reads like real requirements** - PMs don't need training
- **Strict enough to parse** - Each pattern maps to UI elements  
- **Flexible vocabulary** - "user can", "should be able to", "needs to" all work
- **Progressive enhancement** - Start simple, add validation/logic later
- **LLM-friendly** - Easy to generate from natural language prompts

---

## Implementation Note

The parser uses NLP techniques to:
1. Extract intent (create field, add button, set default)
2. Identify element type (field → textInput, dropdown → select)
3. Extract properties (required, default values, options)
4. Build prototype spec (internal JSON structure)
5. Render UI components

This keeps the language natural while maintaining deterministic output.