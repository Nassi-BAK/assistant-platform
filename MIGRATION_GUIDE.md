# Migration & Database Setup Instructions

## ❌ Current Problem
The database schema is not deployed to Supabase. The migration file exists locally but hasn't been pushed.

Error: `column patients.last_activity does not exist`

## ✅ Solution: Run the Migration

### Option 1: Using Supabase SQL Editor (Fastest)

1. Go to https://app.supabase.com
2. Select your project: **nqmqfzbubepnswnnwrja**
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy the contents of: `supabase/migrations/20260518233028_923f3a98-1efa-4da6-8709-7cc7f73d19f1.sql`
6. Paste into the editor
7. Click **Run** (▶ button, top right)
8. Wait for success message
9. Go back to app and **Refresh** the Patients page

### Option 2: Using Supabase CLI (Recommended for Production)

#### Step 1: Install Supabase CLI
```bash
npm install -g supabase
# or brew install supabase/tap/supabase (macOS)
```

#### Step 2: Login to Supabase
```bash
supabase login
# Opens browser - authorize the app
```

#### Step 3: Link Project
```bash
cd c:\Users\nassi\Downloads\careflow-matrix-main
supabase link --project-ref nqmqfzbubepnswnnwrja
```

#### Step 4: Push Migrations
```bash
supabase db push
# This will run all pending migrations
```

#### Step 5: Restart Dev Server
```bash
npm run dev
```

## 🔍 Verify Migration Ran Successfully

1. Go to Supabase Dashboard → **Table Editor**
2. Look for these tables:
   - ✅ profiles
   - ✅ patients
   - ✅ demandes
   - ✅ resultats
   - ✅ messages

3. Click on **patients** table
4. Verify columns exist:
   - ✅ id
   - ✅ full_name
   - ✅ phone
   - ✅ email
   - ✅ status
   - ✅ medical_history
   - ✅ notes
   - ✅ **last_activity** ← This was missing!
   - ✅ created_at

## 📝 Migration Contents

The migration file creates:
- `profiles` table (linked to auth.users)
- `patients` table with all medical fields
- `demandes` table (test requests linked to patients)
- `resultats` table (test results)
- `messages` table (doctor-patient messages)
- All necessary RLS policies (Row Level Security)
- Indexes for performance
- Realtime subscriptions for messages
- Storage bucket for lab results

## 🚀 After Migration Completes

1. Return to browser
2. Click **Retry** button on error message
3. Or refresh the page
4. Patients list should now work!

---

**Migration Status**: ❌ Not deployed yet
**Next Step**: Execute SQL migration using one of the options above
