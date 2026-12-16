# 🗄️ Neon Database Setup Checklist

## Phase 1: Create Neon Account & Project

### Step 1: Sign Up
- [ ] Go to https://neon.tech
- [ ] Click "Start Free"
- [ ] Sign up with email or GitHub
- [ ] Verify email
- [ ] Create password

### Step 2: Create First Project
- [ ] Dashboard opens automatically after signup
- [ ] Click "Create Project" or use default project
- [ ] Project name: `stayease-hotel`
- [ ] PostgreSQL version: Select latest (usually 15 or 16)
- [ ] Region: Select Asia (Singapore or closest to users)
- [ ] Click "Create Project"
- [ ] Wait for provisioning (usually 10-30 seconds)

### Step 3: Get Connection String
- [ ] Project dashboard loads
- [ ] In top-right, find "Connection String"
- [ ] Select "Nodejs" from dropdown
- [ ] Copy the full string (starts with `postgresql://`)
- [ ] Looks like:
  ```
  postgresql://neon_user:password@ep-silent-name.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
  ```

---

## Phase 2: Local Project Setup

### Step 4: Create `.env.local`
```bash
# In project root directory
cp .env.example .env.local
```

### Step 5: Add Database URL
Edit `.env.local` and replace `DATABASE_URL` with your Neon connection string:
```env
DATABASE_URL=postgresql://neon_user:password@ep-silent-name.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

### Step 6: Generate NEXTAUTH_SECRET
```bash
npx auth secret
```
Copy the generated secret to `.env.local`:
```env
NEXTAUTH_SECRET=your-copied-secret-here
```

### Step 7: Final `.env.local` Should Look Like:
```env
DATABASE_URL=postgresql://neon_user:password@ep-...@neon.tech/neondb?sslmode=require
NEXTAUTH_SECRET=abc123def456...
NEXTAUTH_URL=http://localhost:3000
MIDTRANS_SERVER_KEY=your-key-here
MIDTRANS_CLIENT_KEY=your-key-here
API_BASE_URL=http://localhost:3000
NODE_ENV=development
```

---

## Phase 3: Connect Project to Database

### Step 8: Install Dependencies
```bash
npm install
```

### Step 9: Generate Prisma Client
```bash
npm run db:generate
```
Expected output:
```
✓ Generated Prisma Client (5.8.0) to ./node_modules/@prisma/client
```

### Step 10: Push Schema to Neon
```bash
npm run db:push
```

Expected output:
```
✓ Your database is now in sync with your schema
✓ 11 models created:
  • User
  • Hotel
  • RoomType
  • Amenity
  • Room
  • RoomAmenity
  • RoomStatusLog
  • Booking
  • BookingItem
  • Payment
  • CheckInLog
  • CheckOutLog
  • Review
  • ActivityLog
  • SystemSettings
```

---

## Phase 4: Verification

### Step 11: Verify Tables Created
Option A - Using Prisma Studio (GUI):
```bash
npm run db:studio
```
- Opens http://localhost:5555 in browser
- Shows all tables and can browse data

Option B - Using Neon Console:
- Go to https://console.neon.tech
- Select your project
- Click "Tables" tab
- Should see all 11 tables listed

### Step 12: Test Local Development Server
```bash
npm run dev
```
- Should start on http://localhost:3000
- No database connection errors in console
- Pages load without errors

---

## ✅ Success Indicators

If you see these, setup is complete:

1. ✅ Neon project created and accessible
2. ✅ `.env.local` has DATABASE_URL from Neon
3. ✅ `npm run db:push` completes successfully
4. ✅ Tables visible in Prisma Studio or Neon console
5. ✅ `npm run dev` starts dev server without errors
6. ✅ No "DATABASE_URL is not set" errors

---

## 🚨 Common Issues & Fixes

### Issue: "Cannot find module '@prisma/client'"
**Solution:**
```bash
npm install
npm run db:generate
```

### Issue: "DATABASE_URL is not set"
**Solution:**
- Check `.env.local` exists in project root
- Verify DATABASE_URL line is not commented (#)
- Restart dev server: `npm run dev`

### Issue: "ssl: certificate problem"
**Solution:**
- Ensure connection string has `?sslmode=require` at end
- Try without sslmode if above fails: remove `?sslmode=require`

### Issue: "Authentication failed"
**Solution:**
- Copy connection string again from Neon console
- Verify username and password are correct
- Check no special characters in .env.local

### Issue: "Neon project not provisioning"
**Solution:**
- Wait 1-2 minutes
- Refresh Neon console
- Try creating new project if first one fails

---

## 📞 Getting Help

**Neon Support:**
- Website: https://neon.tech/docs
- Status: https://status.neon.tech
- Email: support@neon.tech

**Prisma Support:**
- Docs: https://www.prisma.io/docs
- Forum: https://github.com/prisma/prisma/discussions

**StayEase Project:**
- Schema file: `prisma/schema.prisma`
- Database lib: `src/lib/db.ts`

---

## 📋 Setup Completion Checklist

- [ ] Neon account created
- [ ] Project provisioned in Neon
- [ ] Connection string copied
- [ ] `.env.local` created
- [ ] DATABASE_URL added to `.env.local`
- [ ] NEXTAUTH_SECRET generated and added
- [ ] `npm install` completed
- [ ] `npm run db:generate` succeeded
- [ ] `npm run db:push` succeeded
- [ ] Tables verified in Prisma Studio or Neon console
- [ ] `npm run dev` starts without errors
- [ ] Ready for Phase 2 tasks!

---

**Current Status:** Ready for Neon setup ✅

**Next:** Follow the steps above, then we'll verify and move to code cleanup & branding!
