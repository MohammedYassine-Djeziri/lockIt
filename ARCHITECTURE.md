# LockIt - Architecture Documentation

## 📚 Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [Architecture Layers](#architecture-layers)
5. [Data Flow](#data-flow)
6. [How to Add New Features](#how-to-add-new-features)
7. [Common Patterns](#common-patterns)

---

## 📋 Project Overview

**LockIt** is an Electron desktop application built with:
- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Prisma + PostgreSQL
- **Desktop Framework**: Electron

The app follows a **3-layer architecture**:
```
UI Layer (React) → IPC Bridge → Backend (Handlers → Controllers → Database)
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Bootstrap, React Router |
| **Backend** | Node.js, TypeScript, Prisma ORM |
| **Database** | PostgreSQL |
| **Desktop** | Electron 38 |
| **Build** | Vite, esbuild |

---

## 📁 Folder Structure

```
lockit/
├── src/
│   ├── electron/                    # Electron main process
│   │   ├── main.ts                  # App entry point
│   │   ├── preload.cts              # IPC bridge (renderer ↔ main)
│   │   ├── util.ts                  # Helper utilities
│   │   └── pathResolver.ts          # Path management
│   │
│   ├── backend/                     # Backend logic (runs in main process)
│   │   ├── handlers/                # IPC event handlers (routing)
│   │   │   └── userHandler.ts       # Routes user-related IPC events
│   │   │
│   │   ├── controllers/             # Business logic layer
│   │   │   └── userController.ts    # User business logic
│   │   │
│   │   ├── db/                      # Data access layer
│   │   │   └── userDb.ts            # Prisma queries for users
│   │   │
│   │   ├── entities/                # TypeScript type definitions
│   │   │   └── user.ts              # User types/interfaces
│   │   │
│   │   └── prisma/                  # Database schema & migrations
│   │       └── schema.prisma        # Database schema
│   │
│   └── ui/                          # React frontend (renderer process)
│       ├── components/              # React components
│       │   ├── Button.tsx
│       │   ├── AuthForm.tsx
│       │   └── ...
│       ├── pages/                   # Page components
│       │   ├── HomePage.tsx
│       │   ├── Layout.tsx
│       │   └── ...
│       ├── App.tsx                  # Main app component
│       └── main.tsx                 # React entry point
│
├── dist-electron/                   # Compiled Electron/backend code
├── dist-react/                      # Compiled React code
├── .env                             # Environment variables (DATABASE_URL)
└── package.json                     # Dependencies & scripts
```

---

## 🏗 Architecture Layers

### **Layer 1: UI (React - Renderer Process)**
- **Location**: `src/ui/`
- **Role**: User interface, user interactions
- **Runs in**: Renderer process (browser context)
- **Communication**: Uses `window.api` to call backend

**Example:**
```tsx
// src/ui/App.tsx
function App() {
    const [users, setUsers] = useState([]);
    
    useEffect(() => {
        // Call backend through window.api
        const fetchUsers = async () => {
            const users = await window.api.user.getUsers();
            setUsers(users);
        };
        fetchUsers();
    }, []);
}
```

---

### **Layer 2: Preload Script (IPC Bridge)**
- **Location**: `src/electron/preload.cts`
- **Role**: Securely exposes backend functions to the UI
- **Why needed**: Security - renderer can't directly access Node.js/Electron APIs

**How it works:**
```typescript
// src/electron/preload.cts
const { ipcRenderer, contextBridge } = require('electron');

// Define API methods
const users = {
    getUserById: (id: number) => ipcRenderer.invoke('getUserById', id),
    getUsers: () => ipcRenderer.invoke('getUsers'),
    createUser: (newUser) => ipcRenderer.invoke('createUser', newUser),
    // ... more methods
}

// Expose to renderer as window.api.user
contextBridge.exposeInMainWorld('api', {
    user: users
});
```

**Result**: Frontend can call `window.api.user.getUsers()`

---

### **Layer 3: Handlers (IPC Routing)**
- **Location**: `src/backend/handlers/`
- **Role**: Listen to IPC events and route to correct controller
- **Think of it as**: Express.js router for Electron

**Example:**
```typescript
// src/backend/handlers/userHandler.ts
import { IpcMain } from "electron";
import { GetUsers, CreateUser } from '../controllers/userController.js';

class userHandler {
    constructor(ipcMain: IpcMain) {
        // Listen for 'getUsers' event from renderer
        // Just route - no await, no try/catch (that's in controller)
        ipcMain.handle('getUsers', (event) => {
            return GetUsers();
        });
        
        // Listen for 'createUser' event
        ipcMain.handle('createUser', (event, newUser) => {
            return CreateUser(newUser);
        });
    }
}
```

**Key principle:** Handlers are THIN - they just route IPC events to controllers. All async/await and error handling happens in the controller layer.

**Registered in main.ts:**
```typescript
// src/electron/main.ts
import { userHandler } from '../backend/handlers/userHandler.js';

app.on('ready', () => {
    // Initialize handlers
    new userHandler(ipcMain);
});
```

---

### **Layer 4: Controllers (Business Logic)**
- **Location**: `src/backend/controllers/`
- **Role**: Business logic, validation, data transformation
- **Future**: Password hashing, email sending, authorization

**Example:**
```typescript
// src/backend/controllers/userController.ts
import { getUsers, createUser } from '../db/userDb.js';

const GetUsers = async () => {
    try {
        // Could add business logic here:
        // - Check permissions
        // - Filter data
        // - Transform response
        const users = await getUsers();
        return { success: true, data: users };
    } catch (error) {
        console.error('Error getting users:', error);
        return { success: false, error: error.message };
    }
}

const CreateUser = async (newUser) => {
    try {
        // Future: Validate input
        // Future: Hash password
        // Future: Send welcome email
        
        await createUser(newUser);
        return { success: true };
    } catch (error) {
        console.error('Error creating user:', error);
        return { success: false, error: error.message };
    }
}

export { GetUsers, CreateUser };
```

**Key principle:** Controllers handle async/await and errors. They return consistent response objects with success/error status.

---

### **Layer 5: Database Layer (Data Access)**
- **Location**: `src/backend/db/`
- **Role**: Pure Prisma queries - NO business logic
- **Principle**: One function = One database operation

**Example:**
```typescript
// src/backend/db/userDb.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const getUsers = async () => {
    return await prisma.user.findMany();
}

const createUser = async (data) => {
    return await prisma.user.create({ data });
}

const getUserById = async (id: number) => {
    return await prisma.user.findUnique({ 
        where: { id } 
    });
}

export { getUsers, createUser, getUserById };
```

---

## 🔄 Data Flow (Complete Example)

Let's trace a "Get Users" request from UI to Database:

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. UI (React Component)                                          │
│    src/ui/App.tsx                                                │
├─────────────────────────────────────────────────────────────────┤
│  const users = await window.api.user.getUsers();                │
│                        ↓                                         │
└─────────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. Preload Script (IPC Bridge)                                  │
│    src/electron/preload.cts                                     │
├─────────────────────────────────────────────────────────────────┤
│  getUsers: () => ipcRenderer.invoke('getUsers')                 │
│                        ↓                                         │
│  [Sends IPC message 'getUsers' to main process]                 │
└─────────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Handler (IPC Router)                                         │
│    src/backend/handlers/userHandler.ts                          │
├─────────────────────────────────────────────────────────────────┤
│  ipcMain.handle('getUsers', (event) => {                        │
│      return GetUsers();  // Just route to controller            │
│  });                                                             │
└─────────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. Controller (Business Logic + Error Handling)                 │
│    src/backend/controllers/userController.ts                    │
├─────────────────────────────────────────────────────────────────┤
│  const GetUsers = async () => {                                 │
│      try {                                                       │
│          const users = await getUsers();                        │
│          return { success: true, data: users };                 │
│      } catch (error) {                                           │
│          return { success: false, error: error.message };       │
│      }                                                            │
│  }                                                               │
└─────────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. Database Layer (Data Access)                                 │
│    src/backend/db/userDb.ts                                     │
├─────────────────────────────────────────────────────────────────┤
│  const getUsers = async () => {                                 │
│      return await prisma.user.findMany();                       │
│  }                                                               │
└─────────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. PostgreSQL Database                                          │
├─────────────────────────────────────────────────────────────────┤
│  SELECT * FROM "User";                                          │
│                        ↓                                         │
│  Returns: [{ id: 1, email: '...', ... }, ...]                   │
└─────────────────────────────────────────────────────────────────┘
                         ↓
        [Data flows back up through all layers]
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. Back to UI                                                   │
├─────────────────────────────────────────────────────────────────┤
│  setUsers(users);  // Update React state                        │
│  // Component re-renders with data                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## ➕ How to Add New Features

### **Example: Add "Delete User" Feature**

#### **Step 1: Add Database Query**
```typescript
// src/backend/db/userDb.ts
const deleteUserById = async (id: number) => {
    return await prisma.user.delete({
        where: { id }
    });
}

export { deleteUserById }; // Export it
```

#### **Step 2: Add Controller Logic**
```typescript
// src/backend/controllers/userController.ts
import { deleteUserById } from '../db/userDb.js';

const DeleteUserById = async (id: number) => {
    // Future: Add validation
    // Future: Check permissions
    await deleteUserById(id);
}

export { DeleteUserById }; // Export it
```

#### **Step 3: Add IPC Handler**
```typescript
// src/backend/handlers/userHandler.ts
import { DeleteUserById } from '../controllers/userController.js';

constructor(ipcMain: IpcMain) {
    // ... existing handlers
    
    // Add new handler - just route, no await/try-catch
    ipcMain.handle('deleteUserById', (event, id: number) => {
        return DeleteUserById(id);
    });
}
```

#### **Step 4: Expose in Preload**
```typescript
// src/electron/preload.cts
const users = {
    // ... existing methods
    
    // Add new method
    deleteUserById: (id: number) => ipcRenderer.invoke('deleteUserById', id),
}
```

#### **Step 5: Use in UI**
```tsx
// src/ui/App.tsx
const handleDelete = async (id: number) => {
    // @ts-ignore
    await window.api.user.deleteUserById(id);
    
    // Update UI
    setUsers(users.filter(u => u.id !== id));
}

return (
    <button onClick={() => handleDelete(user.id)}>
        Delete
    </button>
);
```

---

## 📝 Common Patterns

### **Pattern 1: IPC Request/Response**

**UI calls backend and waits for response:**
```typescript
// Preload - Use invoke/handle
const api = {
    getUser: (id) => ipcRenderer.invoke('getUser', id)
}

// Handler
ipcMain.handle('getUser', async (event, id) => {
    const user = await GetUserById(id);
    return user; // Response sent back to UI
});

// UI
const user = await window.api.user.getUser(5);
```

### **Pattern 2: Fire-and-Forget**

**UI sends event, doesn't wait for response:**
```typescript
// Preload - Use send/on
const api = {
    logActivity: (action) => ipcRenderer.send('logActivity', action)
}

// Handler
ipcMain.on('logActivity', (event, action) => {
    console.log('User action:', action);
    // No response sent
});

// UI
window.api.logActivity('clicked button'); // Doesn't wait
```

### **Pattern 3: Error Handling**

**Controllers handle errors and return consistent objects:**
```typescript
// Controller with error handling
const CreateUser = async (newUser) => {
    try {
        const user = await createUser(newUser);
        return { success: true, data: user };
    } catch (error) {
        console.error('Error creating user:', error);
        return { success: false, error: error.message };
    }
}

// Handler just routes (no try-catch needed)
ipcMain.handle('createUser', (event, newUser) => {
    return CreateUser(newUser);
});

// UI handles response
const result = await window.api.user.createUser(data);
if (result.success) {
    alert('User created!');
} else {
    alert('Error: ' + result.error);
}
```

---

## 🔧 Development Workflow

### **1. Start Development Server**
```bash
npm run dev
```
This runs:
- `dev:react` - Vite dev server (http://localhost:5133)
- `dev:electron` - Compiles TypeScript + launches Electron

### **2. Make Changes**

**Frontend changes** (React):
- Edit files in `src/ui/`
- Hot reload is automatic ✅

**Backend changes** (Node/Electron):
- Edit files in `src/backend/` or `src/electron/`
- Stop app (Ctrl+C)
- Run `npm run dev` again

### **3. Database Changes**

**Modify schema:**
```bash
# 1. Edit src/backend/prisma/schema.prisma
# 2. Create migration
npx prisma migrate dev --name add_new_field
# 3. Restart app
```

---

## 🚀 Build & Distribution

```bash
# Windows
npm run dist:win

# macOS
npm run dist:mac

# Linux
npm run dist:linux
```

Output: `dist/` folder with installer

---

## 🎓 For New Developers

### **Quick Start Checklist**

1. ✅ Understand the 5 layers (UI → Preload → Handler → Controller → DB)
2. ✅ Know data flows: UI calls `window.api` → triggers IPC → backend responds
3. ✅ Follow the pattern: Always add features in all 5 layers
4. ✅ Use TypeScript types from `entities/` folder
5. ✅ Keep database queries simple in `db/` layer
6. ✅ Add business logic in `controllers/` layer (future: validation, auth)

### **Common Mistakes to Avoid**

❌ **Don't** access Node.js APIs directly from UI (security risk)
✅ **Do** use `window.api` (exposed by preload)

❌ **Don't** put business logic in `db/` files
✅ **Do** put it in `controllers/`

❌ **Don't** skip error handling
✅ **Do** wrap handlers in try-catch

❌ **Don't** forget to export functions
✅ **Do** export from db → controller → handler → preload

---

## 📞 Need Help?

**Common issues:**

1. **"Cannot find window.api"**
   - Did you add the method to `preload.cts`?
   - Did you expose it with `contextBridge`?

2. **"IPC handler not found"**
   - Did you register it in `userHandler.ts`?
   - Did you initialize the handler in `main.ts`?

3. **"Prisma error"**
   - Is PostgreSQL running?
   - Is `DATABASE_URL` set in `.env`?
   - Did you run `npx prisma migrate dev`?

---

## 📚 Additional Resources

- [Electron IPC Documentation](https://www.electronjs.org/docs/latest/tutorial/ipc)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Router Documentation](https://reactrouter.com/)

---

**Last Updated**: October 15, 2025
**Maintained by**: LockIt Team
