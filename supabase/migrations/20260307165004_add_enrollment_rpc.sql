-- Function to lookup a user's UUID by their Auth email
CREATE OR REPLACE FUNCTION get_user_id_by_email(lookup_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    found_id uuid;
BEGIN
    SELECT id INTO found_id FROM auth.users WHERE email = lookup_email LIMIT 1;
    RETURN found_id;
END;
$$;

-- Function to safely enroll a user without violating RLS restrictions
CREATE OR REPLACE FUNCTION admin_enroll_user(p_user_id uuid, p_course_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.enrollments (user_id, course_id, status)
    VALUES (p_user_id, p_course_id, 'active')
    ON CONFLICT (user_id, course_id) DO UPDATE SET status = 'active';
END;
$$;
