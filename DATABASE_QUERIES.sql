-- WhatsApp-Style Medical Chat - Complete Setup Guide
-- Database schema and helpful queries

-- ============================================================
-- 1. MESSAGES TABLE (Core Schema)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  demande_id UUID REFERENCES public.demandes(id) ON DELETE SET NULL,
  contenu TEXT NOT NULL,
  type TEXT DEFAULT 'texte' CHECK (type IN ('texte', 'fichier', 'image')),
  direction TEXT DEFAULT 'sortant' CHECK (direction IN ('sortant', 'entrant')),
  sender TEXT NOT NULL CHECK (sender IN ('patient', 'assistant')),
  statut TEXT DEFAULT 'envoye' CHECK (statut IN ('envoye', 'recu', 'lu')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable real-time replication for live messaging
ALTER TABLE public.messages REPLICA IDENTITY FULL;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_patient_id 
  ON public.messages(patient_id);

CREATE INDEX IF NOT EXISTS idx_messages_created_at 
  ON public.messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_patient_created 
  ON public.messages(patient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_sender 
  ON public.messages(sender);

CREATE INDEX IF NOT EXISTS idx_messages_statut 
  ON public.messages(statut);

-- Enable real-time publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- ============================================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own messages
CREATE POLICY "Users can read their own messages"
  ON public.messages
  FOR SELECT
  USING (auth.uid() IN (
    SELECT id FROM public.profiles 
    WHERE id = (
      SELECT user_id FROM public.patients 
      WHERE id = messages.patient_id
    )
  ));

-- Policy: Users can insert their own messages
CREATE POLICY "Users can insert their own messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (auth.uid() IN (
    SELECT id FROM public.profiles 
    WHERE id = (
      SELECT user_id FROM public.patients 
      WHERE id = messages.patient_id
    )
  ));

-- Policy: Users can update their own messages
CREATE POLICY "Users can update their own messages"
  ON public.messages
  FOR UPDATE
  USING (auth.uid() IN (
    SELECT id FROM public.profiles 
    WHERE id = (
      SELECT user_id FROM public.patients 
      WHERE id = messages.patient_id
    )
  ));

-- ============================================================
-- 3. HELPFUL QUERIES FOR THE UI
-- ============================================================

-- Query: Get all messages for a specific patient (Most Used)
-- Used: When user selects a patient from sidebar
SELECT 
  id,
  patient_id,
  contenu,
  sender,
  statut,
  created_at
FROM public.messages
WHERE patient_id = 'PATIENT_ID_HERE'
ORDER BY created_at ASC;

-- Query: Get last message for each patient (For preview in sidebar)
-- Used: To show "last message" in the patients list
WITH ranked_messages AS (
  SELECT 
    patient_id,
    contenu,
    created_at,
    ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY created_at DESC) as rn
  FROM public.messages
  WHERE contenu IS NOT NULL AND contenu != ''
)
SELECT 
  patient_id,
  contenu,
  created_at
FROM ranked_messages
WHERE rn = 1;

-- Query: Count unread messages per patient
-- Used: To show badge count in sidebar
SELECT 
  patient_id,
  COUNT(*) as unread_count
FROM public.messages
WHERE statut != 'lu'
GROUP BY patient_id;

-- Query: Get messages by time range (for pagination/history)
SELECT 
  id,
  contenu,
  sender,
  created_at
FROM public.messages
WHERE patient_id = 'PATIENT_ID_HERE'
  AND created_at BETWEEN NOW() - INTERVAL '7 days' AND NOW()
ORDER BY created_at DESC;

-- Query: Get conversation statistics
SELECT 
  patient_id,
  COUNT(*) as total_messages,
  SUM(CASE WHEN sender = 'patient' THEN 1 ELSE 0 END) as patient_messages,
  SUM(CASE WHEN sender = 'assistant' THEN 1 ELSE 0 END) as assistant_messages,
  MIN(created_at) as first_message,
  MAX(created_at) as last_message
FROM public.messages
GROUP BY patient_id;

-- Query: Search messages by content
SELECT 
  id,
  patient_id,
  contenu,
  sender,
  created_at
FROM public.messages
WHERE patient_id = 'PATIENT_ID_HERE'
  AND contenu ILIKE '%SEARCH_TERM%'
ORDER BY created_at DESC;

-- ============================================================
-- 4. USEFUL MAINTENANCE QUERIES
-- ============================================================

-- Delete old messages (keep last 90 days)
DELETE FROM public.messages
WHERE created_at < NOW() - INTERVAL '90 days';

-- Mark all messages as read for a patient
UPDATE public.messages
SET statut = 'lu'
WHERE patient_id = 'PATIENT_ID_HERE' AND statut != 'lu';

-- Get database size for messages table
SELECT 
  pg_size_pretty(pg_total_relation_size('public.messages')) as table_size;

-- Analyze table for query optimization
ANALYZE public.messages;

-- ============================================================
-- 5. REAL-TIME SUBSCRIPTION MONITORING
-- ============================================================

-- Check if real-time is enabled
SELECT 
  schemaname,
  tablename,
  subscriptionname
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime';

-- Monitor real-time connections
SELECT 
  client_addr,
  application_name,
  state
FROM pg_stat_activity
WHERE state IS NOT NULL;

-- ============================================================
-- 6. SAMPLE DATA FOR TESTING
-- ============================================================

-- Insert test messages (replace PATIENT_ID with actual UUID)
INSERT INTO public.messages (patient_id, contenu, sender, statut, type)
VALUES 
  (
    'PATIENT_ID_HERE',
    'Bonjour, j''ai un problème avec mes résultats',
    'patient',
    'envoye',
    'texte'
  ),
  (
    'PATIENT_ID_HERE',
    'Bonjour! Pouvez-vous préciser quel test vous concerne?',
    'assistant',
    'envoye',
    'texte'
  ),
  (
    'PATIENT_ID_HERE',
    'C''est le test sanguin du 15 mai',
    'patient',
    'envoye',
    'texte'
  );

-- ============================================================
-- 7. TYPESCRIPT TYPES (For reference in your code)
-- ============================================================

/*
interface Message {
  id: string;                    // UUID
  patient_id: string;            // Foreign key to patients
  demande_id?: string | null;    // Optional request reference
  contenu: string;               // Message text
  type: 'texte' | 'fichier' | 'image';  // Message type
  direction: 'sortant' | 'entrant';     // Outgoing/Incoming
  sender: 'patient' | 'assistant';      // Who sent it
  statut: 'envoye' | 'recu' | 'lu';    // Message status
  created_at: string;            // ISO timestamp
  updated_at: string;            // ISO timestamp
}

interface MessageListItem extends Message {
  patient?: {
    id: string;
    nom: string;
    email: string;
  };
}
*/

-- ============================================================
-- 8. COMMON OPERATIONS REFERENCE
-- ============================================================

-- Mark message as read
UPDATE public.messages
SET statut = 'lu', updated_at = NOW()
WHERE id = 'MESSAGE_ID_HERE';

-- Delete a message (with soft delete pattern recommended)
-- Option 1: Hard delete (not recommended for audit trail)
DELETE FROM public.messages
WHERE id = 'MESSAGE_ID_HERE';

-- Option 2: Soft delete (keep record but mark as deleted)
ALTER TABLE public.messages ADD COLUMN deleted_at TIMESTAMP DEFAULT NULL;
UPDATE public.messages
SET deleted_at = NOW()
WHERE id = 'MESSAGE_ID_HERE';

-- Get only non-deleted messages
SELECT * FROM public.messages
WHERE deleted_at IS NULL;

-- ============================================================
-- 9. PERFORMANCE TUNING
-- ============================================================

-- Check index sizes
SELECT 
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_indexes
WHERE tablename = 'messages'
ORDER BY pg_relation_size(indexrelid) DESC;

-- Check for missing indexes (messages most commonly queried by patient_id and date)
-- Already created above, but verify with:
SELECT * FROM pg_indexes WHERE tablename = 'messages';

-- Vacuum and analyze for optimization
VACUUM ANALYZE public.messages;

-- ============================================================
-- 10. MIGRATION CHECKLIST
-- ============================================================

/*
□ Create messages table with all columns
□ Add indexes for (patient_id), (created_at), (patient_id, created_at)
□ Enable RLS on messages table
□ Create RLS policies for SELECT, INSERT, UPDATE
□ Enable real-time replication
□ Add messages table to publication
□ Verify column types (text, UUID, timestamp)
□ Test real-time subscription
□ Verify Supabase client can connect
□ Verify environment variables set (.env.local)
□ Migrate any existing messages data if applicable
□ Test UI component loads without errors
*/
