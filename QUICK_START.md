# Quick Start Guide - LockIt

## 🚀 Setup (First Time)

```bash
# 1. Install dependencies
npm install

# 2. Setup PostgreSQL database
# Make sure PostgreSQL is running on localhost:5432

# 3. Configure environment
# Edit .env file with your database credentials
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/lockItDb?schema=public"

# 4. Run database migrations
npx prisma migrate dev --name init

# 5. Start development
npm run dev
```

---

## 🎯 Adding a New Feature (Step-by-Step)

### Example: Add "Update Username" Feature

#### 1️⃣ **Database Layer** (`src/backend/db/userDb.ts`)
```typescript
const updateUsername = async (id: number, newUsername: string) => {
    return await prisma.user.update({
        where: { id },
        data: { username: newUsername }
    });
}

export { updateUsername };
```

#### 2️⃣ **Controller Layer** (`src/backend/controllers/userController.ts`)
```typescript
import { updateUsername } from '../db/userDb.js';

const UpdateUsername = async (id: number, newUsername: string) => {
    try {
        // Add validation/business logic here
        const user = await updateUsername(id, newUsername);
        return { success: true, data: user };
    } catch (error) {
        console.error('Error updating username:', error);
        return { success: false, error: error.message };
    }
}

export { UpdateUsername };
```

#### 3️⃣ **Handler Layer** (`src/backend/handlers/userHandler.ts`)
```typescript
import { UpdateUsername } from '../controllers/userController.js';

constructor(ipcMain: IpcMain) {
    // Add this inside constructor
    // Just route - controller handles async/errors
    ipcMain.handle('updateUsername', (event, id, newUsername) => {
        return UpdateUsername(id, newUsername);
    });
}
```

#### 4️⃣ **Preload Layer** (`src/electron/preload.cts`)
```typescript
const users = {
    // Add to existing users object
    updateUsername: (id: number, newUsername: string) => 
        ipcRenderer.invoke('updateUsername', id, newUsername),
}
```

#### 5️⃣ **UI Layer** (`src/ui/components/YourComponent.tsx`)
```typescript
const handleUpdate = async () => {
    // @ts-ignore
    const result = await window.api.user.updateUsername(userId, newUsername);
    
    if (result.success) {
        alert('Username updated!');
    } else {
        alert('Error: ' + result.error);
    }
}
```

---

## 🔄 Data Flow Diagram

```
UI Component
    ↓ calls window.api.user.updateUsername(id, name)
Preload Script
    ↓ ipcRenderer.invoke('updateUsername', id, name)
Handler
    ↓ calls UpdateUsername(id, name)
Controller
    ↓ calls updateUsername(id, name)
Database
    ↓ executes UPDATE query
    ↑ returns updated user
Controller
    ↑ returns result
Handler
    ↑ returns { success: true }
Preload
    ↑ forwards response
UI Component
    ↑ receives result
```

---

## 📝 Quick Reference

### **IPC Event Names**
Match these across all layers:

| Feature | IPC Event Name | Preload Method |
|---------|----------------|----------------|
| Get all users | `'getUsers'` | `window.api.user.getUsers()` |
| Get one user | `'getUserById'` | `window.api.user.getUserById(id)` |
| Create user | `'createUser'` | `window.api.user.createUser(data)` |
| Update user | `'updateUserById'` | `window.api.user.updateUserById(id, data)` |
| Delete user | `'deleteUserById'` | `window.api.user.deleteUserById(id)` |

### **File Locations**

| Task | File Path |
|------|-----------|
| Add database query | `src/backend/db/userDb.ts` |
| Add business logic | `src/backend/controllers/userController.ts` |
| Add IPC handler | `src/backend/handlers/userHandler.ts` |
| Expose to UI | `src/electron/preload.cts` |
| Use in React | `src/ui/App.tsx` or components |
| Database schema | `src/backend/prisma/schema.prisma` |

---

## 🐛 Debugging Tips

### **Check Data Flow**

Add console.logs at each layer:

```typescript
// 1. UI
console.log('UI: Calling getUsers');
const users = await window.api.user.getUsers();
console.log('UI: Received', users);

// 2. Handler
ipcMain.handle('getUsers', async (event) => {
    console.log('Handler: getUsers called');
    const result = await GetUsers();
    console.log('Handler: Returning', result);
    return result;
});

// 3. Controller
const GetUsers = async () => {
    console.log('Controller: Getting users');
    const users = await getUsers();
    console.log('Controller: Found', users.length, 'users');
    return users;
}

// 4. Database
const getUsers = async () => {
    console.log('DB: Querying database');
    const users = await prisma.user.findMany();
    console.log('DB: Query returned', users.length, 'rows');
    return users;
}
```

### **Common Issues**

| Error | Cause | Solution |
|-------|-------|----------|
| `window.api is undefined` | Preload not loaded | Check `webPreferences.preload` in main.ts |
| `No handler registered` | Handler not initialized | Check handler is created in main.ts |
| `Function not exported` | Missing export | Add to export statement |
| `Prisma error` | Database issue | Check PostgreSQL is running |

---

## 🔧 Useful Commands

```bash
# Development
npm run dev                          # Start dev server
npm run dev:react                    # Only React (if debugging UI)
npm run dev:electron                 # Only Electron (if debugging backend)

# Database
npx prisma migrate dev --name xyz    # Create migration
npx prisma migrate reset             # Reset database
npx prisma studio                    # Open database GUI
npx prisma generate                  # Regenerate Prisma Client

# Build
npm run build                        # Build for production
npm run dist:win                     # Create Windows installer
npm run dist:mac                     # Create macOS installer
npm run dist:linux                   # Create Linux installer

# Code Quality
npm run lint                         # Check for errors
```

---

## 📦 Project Structure (Simplified)

```
lockit/
├── src/
│   ├── electron/          → Main process (preload, main.ts)
│   ├── backend/           → Business logic
│   │   ├── handlers/      → IPC routing
│   │   ├── controllers/   → Business logic
│   │   ├── db/            → Database queries
│   │   └── prisma/        → Schema
│   └── ui/                → React components
├── .env                   → Database config
└── package.json           → Dependencies
```

---

## ✅ Checklist for New Features

- [ ] Add database function in `db/`
- [ ] Export from `db/`
- [ ] Add controller function in `controllers/`
- [ ] Export from `controllers/`
- [ ] Add IPC handler in `handlers/`
- [ ] Add method to preload in `preload.cts`
- [ ] Use in UI component
- [ ] Test the feature
- [ ] Add error handling (try-catch)
- [ ] Add TypeScript types if needed

---

## 🎓 Learning Path

1. **Day 1**: Understand the 5 layers
2. **Day 2**: Follow existing pattern (copy similar feature)
3. **Day 3**: Add your first simple feature (e.g., get user count)
4. **Day 4**: Add a complex feature (e.g., update with validation)
5. **Day 5**: Refactor and improve

---

## 💡 Pro Tips

1. **Copy existing patterns** - Don't reinvent the wheel
2. **Name consistency** - Use same names across layers
3. **Export everything** - Don't forget exports
4. **Error handling** - Always wrap in try-catch
5. **TypeScript** - Use types from `entities/`
6. **Test as you go** - Don't wait to test everything at once

---

**Questions?** Check `ARCHITECTURE.md` for detailed explanations.
