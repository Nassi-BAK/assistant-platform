# Database Connection Setup Guide

Your CareFlow Matrix is connected to Supabase with the following schema:

## 📊 Database Tables

### 1. **patients** - Patient information
```sql
- id (uuid) - Primary key
- full_name (text) - Required
- email (text) - Optional
- phone (text) - Optional
- status (text) - active/pending/inactive
- medical_history (text) - Optional
- notes (text) - Optional
- last_activity (timestamp) - Track updates
- created_at (timestamp)
```

### 2. **demandes** - Medical test requests
```sql
- id (uuid) - Primary key
- patient_id (uuid) - Foreign key to patients
- test_type (text) - Type of medical test
- status (text) - pending/completed/etc
- notes (text) - Optional notes
- created_at (timestamp)
```

### 3. **resultats** - Test results
```sql
- id (uuid) - Primary key
- patient_id (uuid) - Foreign key to patients
- demande_id (uuid) - Foreign key to demandes
- title (text) - Result title
- file_url (text) - URL to result file
- status (text) - ready/pending/etc
- created_at (timestamp)
```

### 4. **messages** - Patient-doctor messages
```sql
- id (uuid) - Primary key
- patient_id (uuid) - Foreign key to patients
- sender (text) - 'doctor' or 'patient'
- content (text) - Message content
- read (boolean) - Message read status
- created_at (timestamp)
```

### 5. **profiles** - User profiles (linked to auth)
```sql
- id (uuid) - Primary key (links to auth.users)
- full_name (text) - Optional
- created_at (timestamp)
```

## ⚙️ Complete Environment Setup

Add these to your `.env.local`:

```bash
# Client-side (already set)
VITE_SUPABASE_URL=https://nqmqfzbubepnswnnwrja.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xbXFmemJ1YmVwbnN3bm53cmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMzU2MjQsImV4cCI6MjA5MjYxMTYyNH0.A7D1GLw8dccCWvan_oUa2FoYSex5q1ezHugDNegny3A

# Server-side (already set)
SUPABASE_URL=https://nqmqfzbubepnswnnwrja.supabase.co
SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xbXFmemJ1YmVwbnN3bm53cmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMzU2MjQsImV4cCI6MjA5MjYxMTYyNH0.A7D1GLw8dccCWvan_oUa2FoYSex5q1ezHugDNegny3A

# Service Role Key (REQUIRED for admin queries - Get from Supabase dashboard)
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

## 🔑 Getting Your Service Role Key

**The database connection needs the Service Role Key to work with admin queries.**

### Steps to get the Service Role Key:

1. Go to: https://app.supabase.com
2. Select your project: **nqmqfzbubepnswnnwrja**
3. Click **Settings** (bottom left)
4. Click **API** tab
5. Look for "Service Role Key" (with warning icon)
6. Copy the full key
7. Add to `.env.local`:
   ```
   SUPABASE_SERVICE_ROLE_KEY=your-copied-key
   ```
8. Restart dev server

## 🛡️ Row Level Security (RLS) Status

Check your RLS policies in Supabase:

1. Go to **Authentication** → **Policies**
2. For each table (patients, demandes, resultats, messages, profiles):
   - Enable RLS if needed (for security in production)
   - Add policies to allow:
     - Authenticated users to read/write their own data
     - Admin queries through the service role key

### Recommended RLS Policies:

```sql
-- For patients table
CREATE POLICY "Users can read all patients" ON patients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert patients" ON patients FOR INSERT TO authenticated WITH CHECK (true);

-- For demandes table  
CREATE POLICY "Users can manage demandes" ON demandes FOR ALL TO authenticated USING (true);

-- For resultats table
CREATE POLICY "Users can manage resultats" ON resultats FOR ALL TO authenticated USING (true);

-- For messages table
CREATE POLICY "Users can manage messages" ON messages FOR ALL TO authenticated USING (true);
```

## ✅ Verify Connection Works

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Test database queries:**
   - Go to `/dashboard` → Should see patient counts
   - Go to `/patients` → Should see patient list
   - Add a patient → Should appear immediately

3. **Check browser console for errors** (F12)

## 🐛 Troubleshooting

### Error: "Missing Supabase environment variables"
- ✅ You have the publishable key ✓
- ❌ Add `SUPABASE_SERVICE_ROLE_KEY` (see steps above)
- Restart dev server after adding

### Error: "Unauthorized" on database queries
- Check RLS policies in Supabase
- Ensure your anon key has read permissions
- Service role key bypasses RLS - use for admin queries

### No data shows in dashboard
- Check Network tab in browser dev tools
- Look for failed API requests to `https://nqmqfzbubepnswnnwrja.supabase.co/rest/v1/*`
- Add `SUPABASE_SERVICE_ROLE_KEY` if queries are failing

### Add Patient button doesn't work
- Verify RLS allows INSERT on patients table
- Check browser console for error message
- Ensure Supabase connection is working

## 📚 Database Query Examples

### Reading patients
```typescript
const { data, error } = await supabase
  .from('patients')
  .select('*')
  .order('last_activity', { ascending: false });
```

### Adding a patient
```typescript
const { error } = await supabase
  .from('patients')
  .insert({
    full_name: 'John Doe',
    email: 'john@example.com',
    phone: '123-456-7890'
  });
```

### Getting requests for a patient
```typescript
const { data: demandes } = await supabase
  .from('demandes')
  .select('*')
  .eq('patient_id', patientId);
```

### Getting results for a patient
```typescript
const { data: resultats } = await supabase
  .from('resultats')
  .select('*')
  .eq('patient_id', patientId);
```

## 🚀 Next Steps

1. ✅ Add `SUPABASE_SERVICE_ROLE_KEY` from Supabase dashboard
2. ✅ Restart dev server (`npm run dev`)
3. ✅ Test database operations in `/dashboard` and `/patients`
4. ✅ Verify data appears in Supabase dashboard

---

**Database Status**: Ready to use
**Current Setup**: Anon key connected, awaiting service role key
**Tables**: 5 (patients, demandes, resultats, messages, profiles)
