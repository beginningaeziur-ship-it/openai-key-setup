DROP POLICY "Authenticated users can upload app assets" ON storage.objects;

CREATE POLICY "Authenticated users can upload app assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'app-assets'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);