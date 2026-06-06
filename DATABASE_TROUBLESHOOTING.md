# Database Connection Troubleshooting Guide

## ❌ Current Issues Identified

### 1. **Authentication Failing (400 Error)**
The app shows "Invalid login credentials" when trying to login with existing users.

**Why this happens:**
- Existing users in Supabase may not have passwords set
- Passwords might be different than expected
- Users might not be confirmed emails

**Solution:**
Go to your Supabase dashboard and set/reset passwords for existing users:

1. https://app.supabase.com → Select your project
2. Click **Authentication** → **Users**
3. Click on each user (aitelkadiwiam@gmail.com, nassimabakrirme@gmail.com)
4. Click **Reset password** (⚙️ menu) to set a new password
5. Copy that password and use it in the login form

**Or create a test user with known password:**
1. Click **Users** 
2. Click **Add user**
3. Email: test@example.com
4. Password: TestPassword123!
5. Click **Create user**

### 2. **Database Queries Not Working (400 Errors)**
Even after login, the dashboard and patient pages might not show data.

**Why this happens:**
- Anti-Abuse Protection is enabled on your Supabase instance
- RLS (Row Level Security) policies blocking queries
- Missing or incomplete `SUPABASE_SERVICE_ROLE_KEY`

**Solutions:**

#### Option A: Disable Anti-Abuse Protection (Development Only)
1. Go to Supabase dashboard
2. Settings → **API** → **Rate limiting & DDoS protection**
3. Toggle **Off** for development
4. Click **Save**

#### Option B: Add Service Role Key (Production Safe)
1. Settings → **API**
2. Copy **Service Role Key**
3. Add to `.env.local`:
   ```
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```
4. Restart dev server

#### Option C: Fix RLS Policies
To avoid 400 errors, set agnostic RLS policies:

1. Go to **Authentication** → **Policies** 
2. For each table that's showing errors, click **New Policy**
3. Select **For authenticated users, using (anon/public policies)**
4. Choose: **FULL ACCESS** for all roles

Or manually write policies in SQL editor:
```sql
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;
ALTER TABLE demandes DISABLE ROW LEVEL SECURITY;
ALTER TABLE resultats DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Enable with simple policies for development:
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow SELECT for authenticated" ON patients 
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow INSERT for authenticated" ON patients 
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow UPDATE for authenticated" ON patients 
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow DELETE for authenticated" ON patients 
  FOR DELETE TO authenticated USING (true);

-- Repeat for: demandes, resultats, messages tables
```

## 🧪 Testing the Database Connection

### Step 1: Test Authentication
```bash
npm run dev
# Open http://localhost:8081/login
# Try logging in with your test user
```

### Step 2: Test Database Queries
1. Login successfully (you should see no errors in browser console)
2. Go to `/dashboard` → Should show patient counts
3. Check browser **Developer Tools** (F12) → **Console** tab
4. Check **Network** tab → Look for requests to `supabase.co/rest/v1`

### Step 3: Manual Database Test
In browser console, test directly:
```javascript
// Check if Supabase client is initialized
import { supabase } from "@/integrations/supabase/client";

// Test query
const { data, error } = await supabase.from('patients').select('*');
console.log('Data:', data);
console.log('Error:', error);
```

## 📋 Full Setup Checklist

- [ ] Supabase project created (✅ Done)
- [ ] Environment variables set in `.env.local` (✅ Done)
- [ ] Users created in Supabase Authentication
- [ ] User passwords set or reset in Supabase
- [ ] RLS policies configured or disabled for development
- [ ] Service role key added to `.env.local` (recommended)
- [ ] Dev server started (`npm run dev`)
- [ ] Can login successfully
- [ ] Dashboard shows patient data
- [ ] Can add new patients

## 🚀 Quick Start - Minimum Setup

**Fastest way to get working (development only):**

1. Go to Supabase dashboard
2. Settings → **API** → **Rate limiting & DDoS protection** → **Toggle OFF**
3. Settings → **API** → **Rate limiting & DDoS protection** → Under "Abuse Protection" → Toggle **OFF**
4. Authentication → Create or reset password for a test user
5. `.env.local` - file already has correct environment variables
6. `npm run dev`
7. Login with your test user
8. Dashboard should now show data

## 📞 Need Help?

**Check the console errors (F12 → Console):**

| Error | Cause | Fix |
|-------|-------|-----|
| `Invalid login credentials` | Wrong password or user doesn't exist | Reset password in Supabase |
| `400 Bad Request` (on database queries) | RLS or rate limiting | Disable protection or add service role key |
| `Missing environment variables` | Missing SUPABASE_URL | Already set ✓ |
| `undefined is not a function` | Supabase client not initialized | Restart dev server |

## 🔗 Useful Links

- **Supabase Dashboard**: https://app.supabase.com
- **Your Project**: https://app.supabase.com/project/nqmqfzbubepnswnnwrja
- **RLS Documentation**: https://supabase.com/docs/guides/auth/row-level-security
- **Database Queries**: https://supabase.com/docs/reference/javascript/select

---

**After completing this setup, run `npm run dev` and test the login and dashboard.**
