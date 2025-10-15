# 🔐 LockIt - Secure Desktop Application

A secure Electron desktop application built with React, TypeScript, and PostgreSQL.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup database (PostgreSQL must be running)
npx prisma migrate dev --name init

# Start development server
npm run dev
```

## 📚 Documentation

**New to this project? Start here:**

- **[📖 ARCHITECTURE.md](./ARCHITECTURE.md)** - Complete architecture guide
  - Understand the 5-layer architecture
  - Learn how data flows through the app
  - See examples of each layer
  
- **[🎯 ARCHITECTURE_PRINCIPLES.md](./ARCHITECTURE_PRINCIPLES.md)** - Design philosophy
  - Why handlers are thin (just routing)
  - Why controllers are smart (logic + error handling)
  - Code templates and patterns
  
- **[⚡ QUICK_START.md](./QUICK_START.md)** - Quick reference
  - Step-by-step guide to add features
  - Common patterns and examples
  - Useful commands
  
- **[🎨 DIAGRAMS.md](./DIAGRAMS.md)** - Visual guides
  - System architecture diagrams
  - Request flow visualization
  - Layer responsibilities
  
- **[🐛 TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Debug guide
  - Common issues and solutions
  - Debugging strategies
  - Error explanations

## 🛠 Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Bootstrap
- **Backend**: Node.js + Prisma ORM
- **Database**: PostgreSQL
- **Desktop**: Electron 38
- **State Management**: React Hooks

## 📁 Project Structure

```
src/
├── electron/          # Electron main process
├── backend/           # Backend logic (handlers, controllers, db)
└── ui/                # React frontend
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed structure.

## 🎯 How It Works

```
React UI → Preload (IPC Bridge) → Handlers → Controllers → Database
```

1. **UI** calls `window.api.user.getUsers()`
2. **Preload** sends IPC message to main process
3. **Handler** routes to appropriate controller
4. **Controller** executes business logic
5. **Database** layer queries PostgreSQL via Prisma

See [DIAGRAMS.md](./DIAGRAMS.md) for visual flow.

## 💻 Development

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Create installer (Windows)
npm run dist:win

# Database commands
npx prisma migrate dev --name migration_name
npx prisma studio              # Open database GUI
npx prisma generate            # Regenerate Prisma Client
```

## 🤝 Contributing

### Adding a New Feature

1. Add database query in `src/backend/db/`
2. Add business logic in `src/backend/controllers/`
3. Register IPC handler in `src/backend/handlers/`
4. Expose method in `src/electron/preload.cts`
5. Use in UI components `src/ui/`

See [QUICK_START.md](./QUICK_START.md) for detailed guide.

## 🐛 Troubleshooting

Having issues? Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for:
- Common error messages and fixes
- Debugging strategies
- Step-by-step problem solving

## 📄 License

MIT

---

**Questions?** Read the documentation files or ask the team!
