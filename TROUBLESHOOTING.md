# Troubleshooting Guide - LockIt

## 🐛 Common Issues & Solutions

---

### Issue 1: `window.api is undefined`

**Symptoms:**
- Error in browser console: `Cannot read property 'user' of undefined`
- UI can't call backend functions

**Possible Causes:**

#### ❌ Cause A: Preload script not loaded
```typescript
// Check src/electron/main.ts
const mainWindow = new BrowserWindow({
   webPreferences: {
      preload: getPreloadPath(), // ← Is this present?
    },
});
```

**Solution:**
```typescript
import { getPreloadPath } from './pathResolver.js';

const mainWindow = new BrowserWindow({
   webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true, // Should be true
      nodeIntegration: false, // Should be false
    },
});
```

#### ❌ Cause B: contextBridge not used properly
```typescript
// Check src/electron/preload.cts
// ❌ Wrong:
window.api = { ... }

// ✅ Correct:
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('api', { ... });
```

#### ❌ Cause C: TypeScript errors preventing compilation
**Solution:** Check terminal for TypeScript errors during `npm run dev`

---

### Issue 2: IPC Event Not Working

**Symptoms:**
- UI calls `window.api.user.getUsers()` but nothing happens
- No error in console
- Or error: "No handler registered for 'getUsers'"

**Debug Steps:**

#### Step 1: Check Preload
```typescript
// src/electron/preload.cts
const users = {
    getUsers: () => ipcRenderer.invoke('getUsers'), // ← Event name
}
```

#### Step 2: Check Handler
```typescript
// src/backend/handlers/userHandler.ts
ipcMain.handle('getUsers', (event) => { // ← Same event name?
    return GetUsers();
});
```

#### Step 3: Check Handler is Initialized
```typescript
// src/electron/main.ts
import { userHandler } from '../backend/handlers/userHandler.js';

app.on('ready', () => {
    // ...
    new userHandler(ipcMain); // ← Is this called?
});
```

**Common Mistake:**
```typescript
// ❌ Event names don't match
// Preload
ipcRenderer.invoke('getAllUsers')
// Handler
ipcMain.handle('getUsers', ...) // Different name!

// ✅ Names must match exactly
```

---

### Issue 3: Database Errors

#### Error: `Environment variable not found: DATABASE_URL`

**Solution:**

1. Check `.env` file exists at project root:
```bash
# .env
DATABASE_URL="postgresql://postgres:sa123456@localhost:5432/lockItDb?schema=public"
```

2. Check dotenv is loaded in main.ts:
```typescript
// src/electron/main.ts - FIRST LINES
import dotenv from 'dotenv';
dotenv.config();

// Then other imports...
```

3. Check no trailing comma in .env:
```bash
# ❌ Wrong
DATABASE_URL="postgresql://..."

# ✅ Correct
DATABASE_URL="postgresql://..."
```

#### Error: `Can't reach database server`

**Causes:**
1. PostgreSQL not running
2. Wrong credentials
3. Wrong port

**Solution:**
```bash
# Check PostgreSQL is running (Windows)
# Open Services → Look for "PostgreSQL"

# Test connection manually
psql -U postgres -h localhost -p 5432

# If fails, check:
# - Username (default: postgres)
# - Password (set during installation)
# - Port (default: 5432)
```

#### Error: `Prisma Client not generated`

**Solution:**
```bash
# Regenerate Prisma Client
npx prisma generate

# If schema changed, also migrate
npx prisma migrate dev --name update_schema
```

---

### Issue 4: TypeScript Errors

#### Error: `Cannot find module`

**Example:**
```
Cannot find module '../db/userDb.js'
```

**Common Causes:**

1. **Wrong import path**
```typescript
// ❌ Wrong
import { getUsers } from '../db/userDb.ts' // Don't use .ts

// ✅ Correct
import { getUsers } from '../db/userDb.js' // Use .js even for .ts files
```

2. **Not exported**
```typescript
// db/userDb.ts
// ❌ Not exported
const getUsers = async () => { ... }

// ✅ Exported
export const getUsers = async () => { ... }
// or
export { getUsers };
```

#### Error: `Property 'user' does not exist on type 'Window'`

**Solution:** Create type declaration file
```typescript
// src/ui/window.d.ts
export interface IElectronAPI {
  user: {
    getUsers: () => Promise<any>;
    getUserById: (id: number) => Promise<any>;
    createUser: (user: any) => Promise<any>;
    // ... other methods
  }
}

declare global {
  interface Window {
    api: IElectronAPI;
  }
}
```

---

### Issue 5: React Not Updating

**Symptoms:**
- Data fetched from backend but UI doesn't update
- Console.log shows data but screen stays the same

**Common Causes:**

#### ❌ Cause A: Not using state
```typescript
// ❌ Wrong
let users = [];
const fetchUsers = async () => {
    users = await window.api.user.getUsers(); // Doesn't trigger re-render
}

// ✅ Correct
const [users, setUsers] = useState([]);
const fetchUsers = async () => {
    const data = await window.api.user.getUsers();
    setUsers(data); // Triggers re-render
}
```

#### ❌ Cause B: Mutating state directly
```typescript
// ❌ Wrong
const handleDelete = (id) => {
    users.splice(id, 1); // Direct mutation
}

// ✅ Correct
const handleDelete = (id) => {
    setUsers(users.filter(u => u.id !== id)); // New array
}
```

---

### Issue 6: "Module not found" in Production

**Symptoms:**
- Works in dev (`npm run dev`)
- Fails in production build (`npm run dist`)

**Common Causes:**

1. **Relative imports in main process**
```typescript
// ❌ Wrong in production
import something from './file.js'

// ✅ Use absolute paths or proper resolution
import path from 'path';
import { app } from 'electron';
const filePath = path.join(app.getAppPath(), 'dist-electron', 'file.js');
```

2. **Dependencies not installed as production dependencies**
```bash
# Check package.json
# Items in devDependencies won't be included in production build

# If prisma/dotenv are in devDependencies, move to dependencies:
npm install @prisma/client dotenv --save
```

---

### Issue 7: Hot Reload Not Working

**Symptoms:**
- Change React component but UI doesn't update
- Have to restart `npm run dev`

**Solutions:**

1. **Clear cache and restart**
```bash
# Stop dev server
# Delete cache
rm -rf node_modules/.vite
# Restart
npm run dev
```

2. **Check Vite config**
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 5133,
    strictPort: true,
  },
  // ...
});
```

---

### Issue 8: Build Errors

#### Error: `Cannot resolve module`

**Check tsconfig.json paths:**
```json
{
  "compilerOptions": {
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ES2020"
  }
}
```

#### Error: `Electron Builder failed`

**Common fixes:**
```bash
# Clear dist folders
rm -rf dist dist-electron dist-react

# Rebuild
npm run build
npm run dist:win
```

---

## 🔧 General Debugging Strategy

### Step-by-Step Debugging

```typescript
// 1. Add console.log in UI
console.log('1. UI: Calling API');
const result = await window.api.user.getUsers();
console.log('2. UI: Received', result);

// 2. Add console.log in Preload
// src/electron/preload.cts
getUsers: () => {
    console.log('3. Preload: Invoking IPC');
    return ipcRenderer.invoke('getUsers');
}

// 3. Add console.log in Handler
// src/backend/handlers/userHandler.ts
ipcMain.handle('getUsers', (event) => {
    console.log('4. Handler: Received IPC event, routing to controller');
    return GetUsers();
});

// 4. Add console.log in Controller
const GetUsers = async () => {
    console.log('6. Controller: Getting users');
    try {
        const users = await getUsers();
        console.log('7. Controller: Got', users.length, 'users');
        return { success: true, data: users };
    } catch (error) {
        console.error('7. Controller: Error', error);
        return { success: false, error: error.message };
    }
}

// 5. Add console.log in DB
const getUsers = async () => {
    console.log('8. DB: Querying database');
    const users = await prisma.user.findMany();
    console.log('9. DB: Query returned', users.length, 'rows');
    return users;
}
```

**Analysis:**
- If logs stop at step 3 → Preload issue
- If logs stop at step 4 → Handler not registered
- If logs stop at step 6 → Controller not imported
- If logs stop at step 8 → Database connection issue

---

## 📋 Checklist Before Asking for Help

- [ ] Checked all console logs (both renderer and main process)
- [ ] Verified all imports/exports
- [ ] Confirmed event names match across layers
- [ ] Checked PostgreSQL is running
- [ ] Tried restarting dev server
- [ ] Cleared node_modules and reinstalled (`npm install`)
- [ ] Checked TypeScript compilation succeeded
- [ ] Verified .env file is present and correct

---

## 🆘 Getting Help

When asking for help, provide:

1. **Error message** (full text)
2. **What you tried** to do
3. **What actually happened**
4. **Relevant code** (the specific function/file)
5. **Console logs** (from both main and renderer)
6. **Your environment**:
   - OS: Windows/Mac/Linux
   - Node version: `node --version`
   - npm version: `npm --version`

---

## 💡 Pro Tips

1. **Use TypeScript errors as guidance** - They usually point to the exact problem
2. **Check both consoles** - Renderer (browser) and Main (terminal)
3. **Start simple** - Test with a simple "hello" function first
4. **Follow the pattern** - Copy existing working code and modify
5. **Read error messages carefully** - They often tell you exactly what's wrong

---

**Still stuck?** Check the main documentation:
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Detailed architecture
- [QUICK_START.md](./QUICK_START.md) - Quick reference
- [DIAGRAMS.md](./DIAGRAMS.md) - Visual guides
