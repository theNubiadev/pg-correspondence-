-- ---------------------------------------------------------------------------
-- Supabase Storage: private bucket for scanned correspondence.
--
-- The bucket is private. The application never hands the anon key a path;
-- every read goes through a short-lived signed URL minted server-side with the
-- service role, and every write goes through a Server Action that has already
-- checked the caller's role and department. Public policies are therefore
-- deliberately absent.
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'correspondence',
  'correspondence',
  false,
  26214400, -- 25 MB
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/tiff'
  ]
)
ON CONFLICT (id) DO UPDATE
  SET file_size_limit    = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types,
      public             = false;

-- Belt and braces: revoke any inherited access for anonymous/authenticated
-- Supabase roles on this bucket's objects.
DROP POLICY IF EXISTS "correspondence_no_anon_read" ON storage.objects;
CREATE POLICY "correspondence_no_anon_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id <> 'correspondence');

DROP POLICY IF EXISTS "correspondence_no_anon_write" ON storage.objects;
CREATE POLICY "correspondence_no_anon_write"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id <> 'correspondence');
