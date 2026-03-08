-- Ensure bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('certificates-pdf', 'certificates-pdf', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Anyone can read certificates
CREATE POLICY "Certificate PDFs are publicly accessible."
    ON storage.objects FOR SELECT
    USING ( bucket_id = 'certificates-pdf' );

-- Admins can upload certificates
CREATE POLICY "Admins can upload certificates."
    ON storage.objects FOR INSERT
    WITH CHECK ( 
        bucket_id = 'certificates-pdf' 
        AND EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );

-- Admins can update certificates
CREATE POLICY "Admins can update certificates."
    ON storage.objects FOR UPDATE
    USING ( 
        bucket_id = 'certificates-pdf' 
        AND EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );

-- Admins can delete certificates
CREATE POLICY "Admins can delete certificates."
    ON storage.objects FOR DELETE
    USING ( 
        bucket_id = 'certificates-pdf' 
        AND EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );
