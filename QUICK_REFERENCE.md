# ⚡ QUICK REFERENCE - BUKA SAAT CODING

## 🎨 WARNA STAYEASE (Copy-paste)
```
Primary Blue:     #2563EB  → Button primary, hover, active
Ink Dark:         #0F172A  → Text default
Canvas Light:     #F8FAFC  → Background
Border Gray:      #E2E8F0  → Borders, dividers
Success Green:    #16A34A  → Success, confirmation
Warning Orange:   #D97706  → Alert, warning
Danger Red:       #DC2626  → Error, danger
```

## 📏 SPACING (Tailwind)
```
8px   → gap-2, p-2
16px  → gap-4, p-4 ← STANDARD
24px  → gap-6, p-6
32px  → gap-8, p-8
```

## 📝 TYPOGRAPHY
```
Display:  32px bold      → page titles
Heading:  24px semi-bold → section headers
Body:     14px regular   → main text ← STANDARD
Caption:  12px medium    → labels, helper text
```

## 🔘 BUTTON VARIANTS
```
Primary:    #2563EB blue    → "Book Now", "Sign In"
Secondary:  #E2E8F0 gray    → "View Details", "Cancel"
Danger:     #DC2626 red     → "Delete", "Reject"
Success:    #16A34A green   → "Confirm", "Pay"
Warning:    #D97706 orange  → "Alert", "Pending"
```

## 📦 COMPONENTS YANG ADA (Gunakan!)
```
<Button variant="primary">    ← Sudah ready
<Card>                        ← Sudah ready
<Badge variant="success">     ← Sudah ready
<Alert variant="warning">     ← Sudah ready
<StatusBadge status="confirmed">  ← Sudah ready
<PriceDisplay amount={850000} />  ← Sudah ready
<Rating rating={4.9} />           ← Sudah ready
<Skeleton />                      ← Sudah ready
<Input />                         ← Sudah ready
```

## 🎯 IMPORT PATTERN
```typescript
// ✅ BENAR
import { Button, Card, Badge } from "@/components/ui"
import { formatPrice } from "@/lib/utils"
import type { Room } from "@/types"

// ❌ SALAH
import Button from "@/components/ui/Button"
import { formatPrice } from "../lib/utils"
```

## 📐 RESPONSIVE BREAKPOINTS
```
Mobile:   < 768px   (default)
Tablet:   md: 768px
Desktop:  lg: 1024px
```

## 📊 GRID LAYOUTS
```
// 1 column (mobile)
grid-cols-1

// 2 columns (tablet)
md:grid-cols-2

// 4 columns (desktop)
lg:grid-cols-4

// STANDARD USAGE:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
```

## 🔗 ROUTING (Next.js)
```
Homepage:         /
Room Detail:      /booking/[roomId]
Checkout:         /booking/checkout
Confirmation:     /booking/confirmation
Login:            /auth/login
Register:         /auth/register
Dashboard:        /dashboard
```

## 📋 COMMON PATTERNS

### Form Input
```tsx
<div className="space-y-2">
  <label className="text-caption font-medium text-stayease-ink">
    Full Name
  </label>
  <input
    type="text"
    className="w-full px-4 py-2 rounded-lg border border-stayease-border focus:outline-none focus:ring-2 focus:ring-stayease-primary"
    placeholder="Your name"
  />
</div>
```

### Card Wrapper
```tsx
<Card className="p-6">
  <h3 className="text-heading mb-4">Title</h3>
  <p className="text-body text-gray-600">Content</p>
</Card>
```

### Button Group
```tsx
<div className="flex gap-2">
  <Button variant="primary">Save</Button>
  <Button variant="secondary">Cancel</Button>
</div>
```

### Price Display
```tsx
<PriceDisplay amount={850000} currency="IDR" />
```

### Status Badge
```tsx
<StatusBadge status="confirmed" />
```

### Responsive Grid
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Items */}
</div>
```

## ✅ CHECKLIST PER COMPONENT

Sebelum push ke repo:
- [ ] Semua imports absolute (@/)
- [ ] No unused imports
- [ ] TypeScript types lengkap
- [ ] Props interface defined
- [ ] No console.log
- [ ] No hardcoded colors (use theme)
- [ ] Responsive tested (mobile + desktop)
- [ ] npm run type-check pass
- [ ] npm run lint pass

## 🧪 TESTING COMMAND
```bash
npm run dev              # Start dev server
npm run type-check      # Check TypeScript errors
npm run lint            # Check code quality
npm run db:studio       # Open database UI
```

## 📱 RESPONSIVE TEST
```
Mobile:  360px
Tablet:  768px
Desktop: 1024px

Chrome DevTools → Toggle device toolbar (Ctrl+Shift+M)
```

## 🐛 DEBUG
```
Console error?       → Check imports
Browser blank?       → npm run dev (restart)
Style not applied?   → Check className, Tailwind syntax
Button not working?  → Check onClick handler
Database error?      → Check .env.local DATABASE_URL
```

## 🎯 PRIORITY (Jika stuck)
```
1. Check imports → Absolute paths (@/)
2. Check components → Use existing UI library
3. Check styling → Use Tailwind classes
4. Check responsive → Test mobile + desktop
5. Check TypeScript → Run npm run type-check
```

## 📞 FAST FIXES

**"Module not found"**
→ Check import path using @/

**"Component is undefined"**
→ Check if component exists in src/components/

**"Style not applying"**
→ Check Tailwind class spelling (not custom CSS)

**"Button not clickable"**
→ Check onClick handler in component

**"Database connection fail"**
→ Check .env.local has DATABASE_URL

---

**Simpan file ini! Buka saat coding untuk referensi cepat!**
