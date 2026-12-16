# ✅ PRE-CODING CHECKLIST

**Before starting Phase 3 Frontend Coding**

---

## 🔍 VERIFY DATABASE CONNECTION

```bash
# Check if database connects
npm run db:studio

# Expected:
# ✓ Prisma Studio opens at http://localhost:5555
# ✓ All 15 tables visible
# ✓ Tables include: users, hotels, rooms, bookings, payments, reviews, etc
```

If this works → Database ✅ OK, proceed to Step 2

---

## 🚀 START DEV SERVER

```bash
# Start development server
npm run dev

# Expected:
# ready - started server on 0.0.0.0:3000
# ✓ compiled client and server successfully
```

If this works → Dev server ✅ OK, proceed to Step 3

---

## 🌐 VERIFY BROWSER

```
1. Open: http://localhost:3000
2. Expected: Blank page (no components built yet)
3. Expected: No red errors in console
4. Check browser console (F12):
   - No red errors
   - No DATABASE errors
   - Should be clean
```

If this works → Browser ✅ OK, proceed to Step 4

---

## 📂 VERIFY FILES

```bash
# Check these files exist:
ls src/lib/theme.ts              # ✓ Design tokens
ls src/components/ui/            # ✓ UI components exist
ls PROMPT_COPILOT_READY.md       # ✓ Prompts ready
ls QUICK_REFERENCE.md            # ✓ Cheat sheet ready
```

If all exist → Files ✅ OK, proceed to Step 5

---

## ✅ FINAL PRE-CODING CHECKLIST

- [ ] npm run db:studio opens Prisma Studio
- [ ] All 15 tables visible in database
- [ ] npm run dev starts without errors
- [ ] http://localhost:3000 loads (blank)
- [ ] Browser console is clean (no red errors)
- [ ] src/lib/theme.ts exists
- [ ] src/components/ui/ folder exists
- [ ] PROMPT_COPILOT_READY.md readable
- [ ] QUICK_REFERENCE.md readable
- [ ] Design PDF opened in separate window/tab

---

## 🎯 READY TO START CODING

If all items checked ✅, you're ready for:

**BAGIAN 1.1: HEADER NAVIGATION**

```
1. Open PROMPT_COPILOT_READY.md
2. Find "BAGIAN 1.1: HEADER NAVIGATION"
3. Copy the prompt (entire section)
4. Open Claude Copilot in VS Code
5. Paste prompt
6. Wait for code generation
7. File created: src/components/layout/Header.tsx
8. Check browser: Should see styled header
9. No errors? → Next BAGIAN 1.2
```

---

## 📋 DURING CODING

**Keep these open:**
1. VS Code (left panel: Code, right panel: Design PDF)
2. Browser (http://localhost:3000)
3. PROMPT_COPILOT_READY.md (for copy-paste)
4. QUICK_REFERENCE.md (for colors/spacing)

**After each component:**
- [ ] No console errors
- [ ] Component renders correctly
- [ ] Styling matches design PDF
- [ ] Responsive check (F12 toggle device)
- [ ] All buttons functional

**Before moving to next section:**
- [ ] npm run type-check passes
- [ ] npm run lint passes
- [ ] No unused imports

---

## 🆘 IF STUCK

1. Check QUICK_REFERENCE.md
2. Check FIX_DATABASE_URL.md if DB errors
3. Check BACKUP_PLAN.md if setup errors
4. Run: npm run type-check (for TS errors)
5. Run: npm run lint (for code quality)

---

## ⏱️ EXPECTED TIMELINE

- **Checklist:** 5 min
- **Section 1 (Homepage):** 1 hour
- **Section 2 (Room Detail):** 1 hour
- **Section 3 (Checkout):** 1 hour
- **Section 4 (Admin):** 1-2 hours
- **Section 5 (Auth):** 30 min
- **Testing:** 1 hour
- **Total:** 5-7 hours

---

## ✨ YOU'RE READY!

Everything is prepared:
- ✅ Database synced
- ✅ Branding configured
- ✅ Prompts ready
- ✅ Components structured
- ✅ Documentation complete

**Just execute and build! 🚀**

---

**Status: READY FOR CODING**
**Next: Run checklist items above**
**Start: Section 1.1 when all checked ✅**
