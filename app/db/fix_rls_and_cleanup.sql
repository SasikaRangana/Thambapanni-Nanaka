-- =========================================================================
-- THAMBAPANNI NANAKA - Enable RLS, Diagnose Bloat & Clean Up Base64 Images
-- Run this in Supabase Dashboard -> SQL Editor once your project is healthy.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. FIX "RLS Disabled in Public" CRITICAL WARNING & TIGHTEN WRITE ACCESS
-- -------------------------------------------------------------------------
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;

-- Remove old permissive policies (if any)
DROP POLICY IF EXISTS "Public Read Access" ON public.currencies;
DROP POLICY IF EXISTS "Service Role Full Access" ON public.currencies;

-- Public storefront can ONLY read catalog items
CREATE POLICY "Public Read Access"
ON public.currencies
FOR SELECT
TO anon, authenticated
USING (true);

-- Only server-side API using SUPABASE_SERVICE_ROLE_KEY can insert/update/delete
CREATE POLICY "Service Role Full Access"
ON public.currencies
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- -------------------------------------------------------------------------
-- 2. DIAGNOSTICS: CHECK TABLE SIZE & FIND BASE64 IMAGE BLOAT
-- -------------------------------------------------------------------------
SELECT
    pg_size_pretty(pg_total_relation_size('public.currencies')) AS total_table_size,
    pg_size_pretty(pg_relation_size('public.currencies')) AS heap_size,
    pg_size_pretty(pg_total_relation_size('public.currencies') - pg_relation_size('public.currencies')) AS toast_and_index_size,
    COUNT(*) AS total_rows
FROM public.currencies;

-- List rows that contain inline base64 data:image strings, largest first
SELECT
    id,
    item_code,
    title,
    length(image_url) AS image_url_bytes,
    pg_size_pretty(length(image_url)::bigint) AS image_url_size,
    created_at
FROM public.currencies
WHERE image_url ILIKE '%data:image%'
   OR length(image_url) > 8192
ORDER BY length(image_url) DESC;

-- -------------------------------------------------------------------------
-- 3. CLEANUP (UNCOMMENT ONLY AFTER REVIEWING ROWS ABOVE!)
-- -------------------------------------------------------------------------
-- Option A: Keep the item metadata, replace bloated base64 image with placeholder
--           so you can re-upload clean Cloudinary photos via /admin:
--
-- UPDATE public.currencies
-- SET image_url = '["/images/note_200_temple_tooth_1998.jpg"]'
-- WHERE image_url ILIKE '%data:image%'
--    OR length(image_url) > 8192;

-- Option B: Delete bloated rows completely:
--
-- DELETE FROM public.currencies
-- WHERE image_url ILIKE '%data:image%'
--    OR length(image_url) > 8192;

-- Reclaim disk space on Postgres after Option A or B:
-- VACUUM FULL public.currencies;
