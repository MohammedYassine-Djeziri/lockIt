# Documentation Index

Welcome to the LockIt documentation! Here's what each file covers:

## 📚 Documentation Files

### 1. [README.md](./README.md)
**Start here!** - Project overview and quick links
- Project description
- Quick start commands
- Tech stack overview
- Links to all other docs

### 2. [ARCHITECTURE.md](./ARCHITECTURE.md) 
**For understanding the system** - Complete architecture guide (15 min read)
- 📋 Tech stack details
- 📁 Complete folder structure
- 🏗️ All 5 architecture layers explained
- 🔄 Complete data flow example
- ➕ Step-by-step guide to add features
- 📝 Common coding patterns
- 🎓 Learning guide for new developers

**Read this if you:**
- Are new to the project
- Want to understand how everything works
- Need to add a new feature
- Want to see detailed examples

### 3. [ARCHITECTURE_PRINCIPLES.md](./ARCHITECTURE_PRINCIPLES.md)
**Core design decisions** - Why we do it this way (10 min read)
- 🎯 Thin handlers, smart controllers principle
- 📋 Layer responsibilities
- 💻 Code templates and patterns
- ✅ Evolution path (simple → complex)
- 🎓 Design rationale

**Read this if you:**
- Want to understand WHY handlers are thin
- Need to know where to put logic
- Want to see the design philosophy
- Are reviewing code

### 4. [QUICK_START.md](./QUICK_START.md)
**For daily development** - Quick reference (5 min read)
- 🚀 First-time setup steps
- 🎯 Adding features (copy-paste examples)
- 🔄 Data flow diagram
- 📝 Quick reference tables
- 🐛 Debugging tips
- 🔧 Useful commands
- ✅ Feature checklist

**Read this if you:**
- Need to add a feature quickly
- Want a quick reminder of the pattern
- Need common commands
- Want a checklist

### 5. [DIAGRAMS.md](./DIAGRAMS.md)
**For visual learners** - Architecture diagrams (10 min read)
- 🏗️ System architecture diagram
- 🔄 Complete request flow visualization
- 📁 File relationships
- 🔐 Security architecture
- 🎯 Layer responsibilities
- 🚦 Dev vs Production modes
- 🔍 Debugging flowcharts

**Read this if you:**
- Are a visual learner
- Want to see how data flows
- Need to understand the big picture
- Want to debug issues

### 6. [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
**When things go wrong** - Debug guide (reference)
- 🐛 8 most common issues with solutions
- 🔧 Step-by-step debugging strategy
- 📋 Pre-help checklist
- 💡 Pro debugging tips
- Specific error messages and fixes

**Read this if you:**
- Have an error message
- Something isn't working
- Need to debug an issue
- Tried everything and still stuck

---

## 🎯 Recommended Reading Order

### For New Team Members:
1. **Day 1**: Read [README.md](./README.md) + [ARCHITECTURE.md](./ARCHITECTURE.md)
2. **Day 2**: Read [ARCHITECTURE_PRINCIPLES.md](./ARCHITECTURE_PRINCIPLES.md) + [DIAGRAMS.md](./DIAGRAMS.md)
3. **Day 3**: Read [QUICK_START.md](./QUICK_START.md) and try adding a feature
4. **Ongoing**: Refer to [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) when needed

### For Quick Reference:
- **Adding a feature?** → [QUICK_START.md](./QUICK_START.md)
- **Understanding flow?** → [DIAGRAMS.md](./DIAGRAMS.md)
- **Error message?** → [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Deep dive?** → [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📖 What Each Document Covers

| Document | Purpose | Length | When to Use |
|----------|---------|--------|-------------|
| README | Project overview | 2 min | Starting point |
| ARCHITECTURE | Complete guide | 15 min | Learning the system |
| ARCHITECTURE_PRINCIPLES | Design decisions | 10 min | Understanding WHY |
| QUICK_START | Daily reference | 5 min | Adding features |
| DIAGRAMS | Visual guides | 10 min | Understanding flow |
| TROUBLESHOOTING | Debug help | Reference | Fixing issues |

---

## 🎓 Learning Path

### Week 1: Understanding
- [ ] Read README.md
- [ ] Read ARCHITECTURE.md thoroughly
- [ ] Review DIAGRAMS.md
- [ ] Set up development environment
- [ ] Run the app successfully

### Week 2: Hands-On
- [ ] Trace one complete request from UI to database
- [ ] Add console.logs at each layer
- [ ] Copy an existing feature and modify it
- [ ] Add a simple new feature using QUICK_START.md

### Week 3: Independent Work
- [ ] Add a feature from scratch
- [ ] Debug an issue using TROUBLESHOOTING.md
- [ ] Help another team member
- [ ] Improve documentation (add examples)

---

## 💡 Quick Reference Card

### The 5 Layers (Remember This!)
```
1. UI (src/ui/) 
   → Calls window.api.user.method()
   
2. Preload (src/electron/preload.cts)
   → Exposes API via contextBridge
   
3. Handler (src/backend/handlers/)
   → Routes IPC events
   
4. Controller (src/backend/controllers/)
   → Business logic
   
5. Database (src/backend/db/)
   → Prisma queries
```

### File You'll Edit Most
```
src/backend/db/userDb.ts          # Add database queries
src/backend/controllers/userController.ts  # Add logic
src/backend/handlers/userHandler.ts        # Add IPC handlers
src/electron/preload.cts          # Expose to UI
src/ui/App.tsx                    # Use in UI
```

### Most Common Commands
```bash
npm run dev                       # Start development
npx prisma studio                 # View database
npx prisma migrate dev            # Update schema
```

---

## 🔍 Finding Information

**Want to know...**

- "How does IPC work?" → [ARCHITECTURE.md](./ARCHITECTURE.md#layer-2-preload-script-ipc-bridge)
- "How to add a feature?" → [QUICK_START.md](./QUICK_START.md#adding-a-new-feature-step-by-step)
- "What's the data flow?" → [DIAGRAMS.md](./DIAGRAMS.md#request-flow-detailed)
- "Why isn't it working?" → [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- "What is each layer for?" → [DIAGRAMS.md](./DIAGRAMS.md#layer-responsibilities)
- "Common patterns?" → [ARCHITECTURE.md](./ARCHITECTURE.md#common-patterns)

---

## 🤝 Contributing to Documentation

Found something unclear? Please:
1. Add examples
2. Fix typos
3. Add diagrams
4. Share solutions to issues you faced

Documentation is a living thing - keep it updated!

---

## 📞 Still Need Help?

1. ✅ Read the relevant documentation
2. ✅ Try the debugging steps
3. ✅ Check the troubleshooting guide
4. ✅ Search for similar issues
5. ❓ Ask the team (include error messages and what you tried)

---

**Remember**: Everyone was new once. These docs exist to help you. Use them! 🚀
