# LockIt - Visual Architecture Guide

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ELECTRON APPLICATION                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  RENDERER PROCESS (Chromium - Isolated)                         │   │
│  │  Location: src/ui/                                               │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │                                                                   │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  React Application                                        │  │   │
│  │  │  - Components (Button, AuthForm, etc.)                   │  │   │
│  │  │  - Pages (HomePage, Layout)                              │  │   │
│  │  │  - State Management (useState, useEffect)                │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓ ↑                                     │   │
│  │                    window.api.user.*                             │   │
│  │                          ↓ ↑                                     │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Preload Script (Security Bridge)                        │  │   │
│  │  │  File: src/electron/preload.cts                          │  │   │
│  │  │  - Exposes safe API to renderer                          │  │   │
│  │  │  - Uses contextBridge                                    │  │   │
│  │  │  - Maps window.api to IPC calls                          │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  └───────────────────────────┬─────────────────────────────────────┘   │
│                              │                                           │
│                        IPC Messages                                      │
│                    (invoke/handle/send/on)                               │
│                              │                                           │
│  ┌───────────────────────────┴─────────────────────────────────────┐   │
│  │  MAIN PROCESS (Node.js - Full Access)                           │   │
│  │  Location: src/electron/ & src/backend/                         │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │                                                                   │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Main Entry Point                                         │  │   │
│  │  │  File: src/electron/main.ts                              │  │   │
│  │  │  - Creates BrowserWindow                                 │  │   │
│  │  │  - Initializes handlers                                  │  │   │
│  │  │  - Manages app lifecycle                                 │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓                                       │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  IPC Handlers (Routing Layer)                            │  │   │
│  │  │  Location: src/backend/handlers/                         │  │   │
│  │  │  - userHandler.ts                                        │  │   │
│  │  │  - Routes IPC events to controllers                      │  │   │
│  │  │  - Like Express.js routers                               │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓                                       │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Controllers (Business Logic)                            │  │   │
│  │  │  Location: src/backend/controllers/                      │  │   │
│  │  │  - userController.ts                                     │  │   │
│  │  │  - Validation, authorization                             │  │   │
│  │  │  - Password hashing (future)                             │  │   │
│  │  │  - Email sending (future)                                │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓                                       │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Database Layer (Data Access)                            │  │   │
│  │  │  Location: src/backend/db/                               │  │   │
│  │  │  - userDb.ts                                             │  │   │
│  │  │  - Pure Prisma queries                                   │  │   │
│  │  │  - No business logic                                     │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓                                       │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Prisma ORM                                              │  │   │
│  │  │  - Generates SQL queries                                 │  │   │
│  │  │  - Type-safe database access                             │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │                          ↓                                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                           │
└──────────────────────────────┼───────────────────────────────────────────┘
                               ↓
                    ┌──────────────────────┐
                    │  PostgreSQL Database  │
                    │  - User table         │
                    │  - Other tables       │
                    └──────────────────────┘
```

---

## 🔄 Request Flow (Detailed)

### Example: Get All Users

```
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 1: User Interaction                                            │
├─────────────────────────────────────────────────────────────────────┤
│ User clicks "Load Users" button in UI                               │
│                                                                      │
│ React Component (src/ui/App.tsx):                                   │
│   const handleClick = async () => {                                 │
│       const users = await window.api.user.getUsers();               │
│   }                                                                  │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 2: Preload Bridge                                              │
├─────────────────────────────────────────────────────────────────────┤
│ Preload Script (src/electron/preload.cts):                          │
│                                                                      │
│   const users = {                                                   │
│       getUsers: () => ipcRenderer.invoke('getUsers')                │
│   }                                                                  │
│                                                                      │
│   contextBridge.exposeInMainWorld('api', { user: users });          │
│                                                                      │
│ → Sends IPC message 'getUsers' to main process                      │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 3: IPC Handler (Router)                                        │
├─────────────────────────────────────────────────────────────────────┤
│ Handler (src/backend/handlers/userHandler.ts):                      │
│                                                                      │
│   ipcMain.handle('getUsers', (event) => {                           │
│       return GetUsers();  // Just route to controller               │
│   });                                                                │
│                                                                      │
│ → Routes request to controller (no await, no try-catch)             │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 4: Controller (Business Logic + Error Handling)                │
├─────────────────────────────────────────────────────────────────────┤
│ Controller (src/backend/controllers/userController.ts):             │
│                                                                      │
│   const GetUsers = async () => {                                    │
│       try {                                                          │
│           const users = await getUsers();                           │
│           return { success: true, data: users };                    │
│       } catch (error) {                                              │
│           return { success: false, error: error.message };          │
│       }                                                               │
│   }                                                                  │
│                                                                      │
│ → Handles async operations and errors                               │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 5: Database Layer                                              │
├─────────────────────────────────────────────────────────────────────┤
│ Database (src/backend/db/userDb.ts):                                │
│                                                                      │
│   const getUsers = async () => {                                    │
│       return await prisma.user.findMany();                          │
│   }                                                                  │
│                                                                      │
│ → Executes Prisma query                                             │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 6: Database Query                                              │
├─────────────────────────────────────────────────────────────────────┤
│ PostgreSQL executes:                                                 │
│   SELECT * FROM "User";                                              │
│                                                                      │
│ Returns: [                                                           │
│   { id: 1, email: 'user1@gmail.com', username: 'user1', ... },      │
│   { id: 2, email: 'user2@gmail.com', username: 'user2', ... }       │
│ ]                                                                    │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
                    ┌───────────────────┐
                    │  Data flows back  │
                    │  through layers   │
                    └───────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 7: UI Updates                                                   │
├─────────────────────────────────────────────────────────────────────┤
│ React Component receives data:                                      │
│                                                                      │
│   const users = await window.api.user.getUsers();                   │
│   setUsers(users);  // Update state                                 │
│                                                                      │
│ → Component re-renders with user list                               │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📁 File Relationships

```
When adding a feature, you touch these files in order:

1. src/backend/db/userDb.ts
   ├─ Write Prisma query
   └─ Export function
        ↓
2. src/backend/controllers/userController.ts
   ├─ Import from db
   ├─ Add business logic
   └─ Export function
        ↓
3. src/backend/handlers/userHandler.ts
   ├─ Import from controller
   ├─ Register IPC handler
   └─ Call controller function
        ↓
4. src/electron/preload.cts
   ├─ Add method to API object
   └─ Expose via contextBridge
        ↓
5. src/ui/App.tsx (or any component)
   ├─ Call window.api.user.yourMethod()
   └─ Handle response
```

---

## 🔐 Security Architecture

```
┌────────────────────────────────────────────────────────────────┐
│  Why We Use Preload Script                                     │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ❌ WITHOUT Preload (Dangerous):                               │
│                                                                 │
│  Renderer Process ──────────────────────> Main Process         │
│  (Can access ALL Node.js APIs)           (Full system access)  │
│                                                                 │
│  Risk: Malicious code can access file system, execute          │
│        commands, steal data, etc.                              │
│                                                                 │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✅ WITH Preload (Secure):                                     │
│                                                                 │
│  Renderer Process ──> Preload ──> IPC ──> Main Process         │
│  (Isolated)           (Bridge)    (Safe)  (Full access)        │
│                                                                 │
│  ┌─────────────┐    ┌──────────┐         ┌──────────┐         │
│  │  Renderer   │───>│ Preload  │───IPC──>│   Main   │         │
│  │             │    │          │         │          │         │
│  │ - No Node   │    │ Only     │         │ Full     │         │
│  │ - No fs     │    │ exposes  │         │ Node.js  │         │
│  │ - No exec   │    │ specific │         │ access   │         │
│  │             │    │ methods  │         │          │         │
│  └─────────────┘    └──────────┘         └──────────┘         │
│                                                                 │
│  Benefit: Renderer can ONLY call methods we explicitly         │
│           expose in preload. Nothing else.                     │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Layer Responsibilities

```
┌──────────────────────────────────────────────────────────────────┐
│  Layer          │  Responsibility           │  Example           │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  UI             │  - Display data           │  Show user list    │
│  (React)        │  - User interactions      │  Handle clicks     │
│                 │  - State management       │  useState/useEffect│
│                 │                                                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Preload        │  - Expose safe API        │  window.api.user   │
│  (Bridge)       │  - Security boundary      │  contextBridge     │
│                 │  - IPC translation        │  invoke/send       │
│                 │                                                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Handlers       │  - Route IPC events       │  'getUsers' →      │
│  (Routing)      │  - Call controllers       │    GetUsers()      │
│                 │  - NO async/await         │  No try/catch      │
│                 │  - NO error handling      │  Just route        │
│                 │                                                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Controllers    │  - Business logic         │  Validate email    │
│  (Logic)        │  - Async/await            │  Hash password     │
│                 │  - Error handling         │  try/catch blocks  │
│                 │  - Validation             │  Check permissions │
│                 │  - Authorization          │  Format response   │
│                 │  - Data transformation    │  Return success/error│
│                 │                                                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Database       │  - Pure data access       │  prisma.user.find  │
│  (Data)         │  - Prisma queries only    │  No business logic │
│                 │  - CRUD operations        │  Simple & focused  │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🚦 Development vs Production

```
┌────────────────────────────────────────────────────────────────┐
│  Development Mode (npm run dev)                                 │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐         ┌─────────────────┐                 │
│  │   Electron   │         │  Vite Dev Server│                 │
│  │ Main Process │<───────>│  (React)        │                 │
│  │              │  HTTP   │  localhost:5133 │                 │
│  └──────────────┘         └─────────────────┘                 │
│                                                                 │
│  Features:                                                      │
│  ✅ Hot reload (UI changes instantly)                          │
│  ✅ Source maps (easy debugging)                               │
│  ✅ Fast refresh                                               │
│  ❌ Need to restart for backend changes                        │
│                                                                 │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│  Production Mode (npm run dist)                                 │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────┐                 │
│  │   Electron Application                   │                 │
│  │                                           │                 │
│  │  ┌──────────────┐   ┌─────────────────┐ │                 │
│  │  │ Main Process │   │  React (bundled)│ │                 │
│  │  │              │<──┤  in dist-react/ │ │                 │
│  │  └──────────────┘   └─────────────────┘ │                 │
│  │                                           │                 │
│  └──────────────────────────────────────────┘                 │
│                                                                 │
│  Features:                                                      │
│  ✅ Single executable                                          │
│  ✅ Optimized & minified                                       │
│  ✅ No need for Node.js installed                              │
│  ✅ Ready for distribution                                     │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

---

## 🔍 Debugging Guide

```
Problem: "window.api is undefined"

Check:
┌─────────────────────────────────────────────────────────┐
│ 1. Is preload script loaded?                            │
│    → main.ts: webPreferences: { preload: ... }          │
│                                                          │
│ 2. Is contextBridge used?                               │
│    → preload.cts: contextBridge.exposeInMainWorld(...)  │
│                                                          │
│ 3. Is method exported?                                  │
│    → preload.cts: Check Window_api object               │
└─────────────────────────────────────────────────────────┘

Problem: "IPC handler not found"

Check:
┌─────────────────────────────────────────────────────────┐
│ 1. Is handler registered?                               │
│    → userHandler.ts: ipcMain.handle('eventName', ...)   │
│                                                          │
│ 2. Is handler initialized?                              │
│    → main.ts: new userHandler(ipcMain)                  │
│                                                          │
│ 3. Are event names matching?                            │
│    → Preload: invoke('getUsers')                        │
│    → Handler: handle('getUsers', ...)                   │
└─────────────────────────────────────────────────────────┘

Problem: "Function is not defined"

Check:
┌─────────────────────────────────────────────────────────┐
│ 1. Is function exported?                                │
│    → db: export { getUsers }                            │
│    → controller: export { GetUsers }                    │
│                                                          │
│ 2. Is function imported?                                │
│    → controller: import { getUsers } from '../db/...'   │
│    → handler: import { GetUsers } from '../controllers/'│
└─────────────────────────────────────────────────────────┘
```

---

**This diagram-focused guide complements the main ARCHITECTURE.md**
