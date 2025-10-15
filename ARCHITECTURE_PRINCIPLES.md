# Architecture Principles - LockIt

## 🎯 Core Design Principles

### **Principle 1: Thin Handlers, Smart Controllers**

This is the KEY architectural decision in LockIt:

```
❌ Don't do this (handlers with logic):
┌─────────────────────────────────────────┐
│ Handler                                  │
│  - Receives IPC event                   │
│  - async/await                          │
│  - try/catch                            │
│  - Error handling                       │
│  - Returns response                     │
└─────────────────────────────────────────┘

✅ Do this (thin handlers, smart controllers):
┌─────────────────────────────────────────┐
│ Handler (THIN)                          │
│  - Receives IPC event                   │
│  - Routes to controller                 │
│  - Returns controller result            │
│  - That's it!                           │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│ Controller (SMART)                      │
│  - async/await                          │
│  - try/catch                            │
│  - Error handling                       │
│  - Business logic                       │
│  - Returns {success, data/error}        │
└─────────────────────────────────────────┘
```

---

## 📋 Why This Matters

### **Separation of Concerns**

```typescript
// ❌ BAD: Handler doing too much
class userHandler {
    constructor(ipcMain) {
        ipcMain.handle('createUser', async (event, newUser) => {
            try {
                // Validation here
                if (!newUser.email) throw new Error('Email required');
                
                // Hashing here
                const hash = await bcrypt.hash(newUser.password, 10);
                
                // Database here
                await prisma.user.create({...});
                
                // Email here
                await sendWelcomeEmail(newUser.email);
                
                return { success: true };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
}
// Problem: Handler is doing EVERYTHING!
```

```typescript
// ✅ GOOD: Clean separation
class userHandler {
    constructor(ipcMain) {
        ipcMain.handle('createUser', (event, newUser) => {
            return CreateUser(newUser);  // Just route!
        });
    }
}

// Controller has all the logic
const CreateUser = async (newUser) => {
    try {
        // Validation
        if (!newUser.email) throw new Error('Email required');
        
        // Hashing
        const hash = await bcrypt.hash(newUser.password, 10);
        
        // Database
        await createUser({ ...newUser, password: hash });
        
        // Email
        await sendWelcomeEmail(newUser.email);
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

---

## 🎯 Benefits of This Approach

### **1. Testability**
```typescript
// Easy to test controllers without IPC
describe('CreateUser', () => {
    it('should hash password', async () => {
        const result = await CreateUser({...});
        // Test logic
    });
});

// No need to mock ipcMain!
```

### **2. Reusability**
```typescript
// Controller can be called from anywhere
const CreateUser = async (newUser) => { ... }

// Called from IPC handler
ipcMain.handle('createUser', (event, data) => CreateUser(data));

// Called from CLI script
await CreateUser({ email: '...', ... });

// Called from another controller
const result = await CreateUser(userData);
```

### **3. Clarity**
```typescript
// Handler file stays small and focused
class userHandler {
    constructor(ipcMain) {
        ipcMain.handle('getUsers', () => GetUsers());
        ipcMain.handle('getUserById', (e, id) => GetUserById(id));
        ipcMain.handle('createUser', (e, data) => CreateUser(data));
        ipcMain.handle('updateUser', (e, id, data) => UpdateUser(id, data));
        ipcMain.handle('deleteUser', (e, id) => DeleteUser(id));
    }
}
// Clear routing table - easy to see all IPC events
```

### **4. Maintainability**
```typescript
// Want to change error handling? 
// Change controllers, not handlers

// Want to add validation?
// Add to controllers, handlers unchanged

// Want to add logging?
// Add to controllers, handlers unchanged
```

---

## 📐 The Layer Responsibilities

```
┌──────────────────────────────────────────────────────────────┐
│ Layer       │ Responsibility                │ Contains        │
├──────────────────────────────────────────────────────────────┤
│ Handler     │ IPC Routing ONLY              │ - ipcMain.handle│
│             │ - No async/await              │ - Return call   │
│             │ - No try/catch                │ - That's it!    │
├──────────────────────────────────────────────────────────────┤
│ Controller  │ Business Logic                │ - async/await   │
│             │ - Error handling              │ - try/catch     │
│             │ - Validation                  │ - Validation    │
│             │ - Orchestration               │ - Call DB/APIs  │
│             │                               │ - Return objects│
├──────────────────────────────────────────────────────────────┤
│ DB          │ Data Access ONLY              │ - Prisma calls  │
│             │ - Pure queries                │ - No logic      │
│             │ - CRUD operations             │ - Simple        │
└──────────────────────────────────────────────────────────────┘
```

---

## 💻 Code Examples

### **Handler Pattern (Always the Same)**

```typescript
// This is the template - ALL handlers look like this:
ipcMain.handle('eventName', (event, ...args) => {
    return ControllerFunction(...args);
});

// Examples:
ipcMain.handle('getUsers', (event) => GetUsers());
ipcMain.handle('getUserById', (event, id) => GetUserById(id));
ipcMain.handle('createUser', (event, data) => CreateUser(data));
ipcMain.handle('updateUser', (event, id, data) => UpdateUser(id, data));
ipcMain.handle('deleteUser', (event, id) => DeleteUser(id));

// Notice:
// - No async keyword (not needed)
// - No await keyword (not needed)
// - No try/catch (controller handles it)
// - Just routing!
```

### **Controller Pattern (Always Similar)**

```typescript
// This is the template - ALL controllers look similar:
const ControllerFunction = async (...args) => {
    try {
        // 1. Validate inputs (future)
        // 2. Business logic
        // 3. Call DB layer
        const result = await dbFunction(...args);
        
        // 4. Return success
        return { success: true, data: result };
    } catch (error) {
        // 5. Handle errors
        console.error('Error in ControllerFunction:', error);
        return { success: false, error: error.message };
    }
}

// Examples:
const GetUsers = async () => {
    try {
        const users = await getUsers();
        return { success: true, data: users };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

const CreateUser = async (newUser) => {
    try {
        // Future: validate
        // Future: hash password
        await createUser(newUser);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

---

## 🚦 Evolution Path

### **Current State (Simple)**
```typescript
// Handler
ipcMain.handle('createUser', (event, data) => CreateUser(data));

// Controller
const CreateUser = async (data) => {
    try {
        await createUser(data);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

### **Future (With Validation)**
```typescript
// Handler (unchanged!)
ipcMain.handle('createUser', (event, data) => CreateUser(data));

// Controller (evolved)
const CreateUser = async (data) => {
    try {
        // Add validation
        const validated = createUserSchema.parse(data);
        
        await createUser(validated);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

### **Future (With Auth & Validation)**
```typescript
// Handler (still unchanged!)
ipcMain.handle('createUser', (event, data) => CreateUser(data));

// Controller (more evolved)
const CreateUser = async (data) => {
    try {
        // Validation
        const validated = createUserSchema.parse(data);
        
        // Business logic
        const hashedPassword = await hashPassword(validated.password);
        
        // Create user
        await createUser({ ...validated, password: hashedPassword });
        
        // Send email
        await sendWelcomeEmail(validated.email);
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**Notice:** Handler NEVER changes! All complexity goes in controller.

---

## ✅ Quick Checklist

When writing code, ask yourself:

**For Handlers:**
- [ ] Is it just one line returning a controller call? ✅
- [ ] Does it have async/await? ❌ (Remove it)
- [ ] Does it have try/catch? ❌ (Move to controller)
- [ ] Does it have business logic? ❌ (Move to controller)

**For Controllers:**
- [ ] Does it have try/catch? ✅
- [ ] Does it return {success, data/error}? ✅
- [ ] Does it have business logic? ✅
- [ ] Is it testable without IPC? ✅

**For DB Layer:**
- [ ] Is it just Prisma queries? ✅
- [ ] No business logic? ✅
- [ ] Simple and focused? ✅

---

## 🎯 Summary

**The Golden Rule:**
> Handlers route. Controllers think. Database queries.

**Handler:**
```typescript
(event, ...args) => ControllerFunction(...args)
```

**Controller:**
```typescript
async (...args) => {
    try { 
        /* logic */ 
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**DB:**
```typescript
async (...args) => prisma.model.operation({ ... })
```

---

**This architecture keeps code clean, testable, and maintainable!** 🚀
