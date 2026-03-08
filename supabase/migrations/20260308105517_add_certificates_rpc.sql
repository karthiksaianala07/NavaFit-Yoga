-- Function to safely issue a certificate to a user without violating RLS restrictions
CREATE OR REPLACE FUNCTION admin_issue_certificate(p_user_id uuid, p_course_id uuid, p_certificate_url text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.certificates (user_id, course_id, certificate_url)
    VALUES (p_user_id, p_course_id, p_certificate_url)
    ON CONFLICT (user_id, course_id) DO UPDATE SET certificate_url = p_certificate_url, issued_at = now();
END;
$$;
