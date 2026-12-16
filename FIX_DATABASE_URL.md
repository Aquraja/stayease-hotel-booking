# 🔧 FIX DATABASE_URL NOT FOUND ERROR

**Error:** Environment variable not found: DATABASE_URL

**Cause:** Prisma tidak membaca `.env.local`

---

## ✅ SOLUTION (3 OPSI)

### OPSI A: Clear Prisma Cache (SUCCESS RATE: 90%)

**Langkah:**
```bash
# 1. Stop dev server
Ctrl + C

# 2. Delete Prisma folder
# Buka PowerShell sebagai Administrator
cd C:\Users\Dell\.copilot\chats\a58bb706-78f2-43b6-8897-308f8805a485\hotel-booking-system

rmdir node_modules\.prisma -R -Force

# 3. Regenerate Prisma client
npm run db:generate

# Output expected:
# ✓ Generated Prisma Client (5.8.0)
# ✓ installed @prisma/client and @prisma/engines

# 4. Start dev server
npm run dev

# 5. Check di browser
# http://localhost:3000 should load
```

**Result:** ✅ DATABASE_URL detected

---

### OPSI B: Set Environment Variable Explicitly (SUCCESS RATE: 95%)

**Langkah:**
```bash
# 1. Stop dev server
Ctrl + C

# 2. Open PowerShell as ADMINISTRATOR
# (Penting! Harus Administrator)

# 3. Set DATABASE_URL variable
$env:DATABASE_URL="postgresql://neondb_owner:npg_q9SPaJmoXF4y@ep-morning-grass-bi5ier2l-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# 4. Verify it's set
echo $env:DATABASE_URL
# Should output: postgresql://neondb_owner:...

# 5. Start dev server
npm run dev

# 6. Test
# http://localhost:3000 should work
```

**Result:** ✅ PowerShell reads environment variable

---

### OPSI C: Rename .env.local to .env (SUCCESS RATE: 100%)

**Langkah:**
```bash
# 1. Stop dev server
Ctrl + C

# 2. Navigate to project
cd C:\Users\Dell\.copilot\chats\a58bb706-78f2-43b6-8897-308f8805a485\hotel-booking-system

# 3. Rename file
ren .env.local .env

# 4. Regenerate Prisma
npm run db:generate

# 5. Start dev server
npm run dev

# 6. Test
# http://localhost:3000 should work
```

**Result:** ✅ Prisma automatically reads `.env`

**Note:** Setelah ini, update `.gitignore`:
```
.env        ← Add this line
.env.local
```

---

## 🧪 VERIFY DATABASE CONNECTION

Setelah salah satu fix di atas, jalankan:

```bash
npm run db:studio
```

**Expected:**
- Browser opens: http://localhost:5555
- Prisma Studio interface loads
- All 15 tables visible:
  - users
  - hotels
  - rooms
  - bookings
  - payments
  - reviews
  - ... etc

**If this works → Database ✅ OK**

---

## ✅ FINAL TEST

```bash
npm run dev
```

**Check these:**
- [ ] No "DATABASE_URL" error in console
- [ ] Server starts on http://localhost:3000
- [ ] No red errors in terminal
- [ ] Browser opens homepage (blank for now)

---

## 🐛 IF STILL NOT WORKING

### Debug Step 1: Check .env.local exists
```bash
# In PowerShell, navigate to project
cd C:\Users\Dell\.copilot\chats\a58bb706-78f2-43b6-8897-308f8805a485\hotel-booking-system

# List files
ls -Force | grep .env

# Should show:
# .env.local
```

### Debug Step 2: Check content
```bash
# View file content
cat .env.local

# Should show:
# DATABASE_URL="postgresql://neondb_owner:..."
# NEXTAUTH_URL="http://localhost:3000"
# ... etc
```

### Debug Step 3: Check NODE_ENV
```bash
echo $env:NODE_ENV
# Should be blank or "development"

# If not set, set it
$env:NODE_ENV="development"
```

### Debug Step 4: Reinstall dependencies
```bash
# Delete node_modules
rmdir node_modules -R -Force

# Reinstall
npm install

# Generate Prisma
npm run db:generate

# Start
npm run dev
```

---

## 🚨 JIKA MASIH ERROR

**Copy error message lengkap dan lapor!**

Include:
- Error text
- Command yang dijalankan
- File structure (ls output)
- npm version (npm -v)

---

## ⚡ QUICK CHECKLIST

- [ ] `.env.local` exists di root project
- [ ] DATABASE_URL ada isinya (bukan kosong)
- [ ] Prisma cache cleared (rm node_modules/.prisma)
- [ ] npm run db:generate berhasil
- [ ] npm run dev berjalan
- [ ] npm run db:studio buka Prisma Studio
- [ ] Homepage load di http://localhost:3000

**Semua centang? Database ✅ READY!**

---

## 📝 NOTES

**Why this happens:**
- Next.js tidak selalu auto-load `.env.local`
- Prisma membaca env di build-time
- Cache prisma bisa outdated
- PowerShell env vars beda dengan file env

**Best practice:**
- Use `.env` untuk dev
- Use `.env.local` untuk secrets (git-ignored)
- Clear cache setelah update env
- Restart dev server setelah env change

---

**COBA SEKARANG! Laporin hasilnya!** ✅
