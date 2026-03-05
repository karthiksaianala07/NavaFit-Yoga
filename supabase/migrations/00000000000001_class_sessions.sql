-- Create Class Sessions Table
CREATE TABLE IF NOT EXISTS public.class_sessions (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('live', 'recorded')),
    title TEXT NOT NULL,
    description TEXT,
    date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    meet_link TEXT,   -- populated for 'live' classes
    video_url TEXT,   -- populated for 'recorded' classes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.class_sessions ENABLE ROW LEVEL SECURITY;

-- Students can view class sessions for courses they are enrolled in (or we can just make them public for simplicity of browsing). 
-- For a strict setup, we require them to be enrolled:
CREATE POLICY "Class sessions viewable by enrolled students" ON public.class_sessions FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.enrollments 
        WHERE enrollments.course_id = class_sessions.course_id 
        AND enrollments.user_id = auth.uid()
        AND enrollments.status = 'active'
    )
    OR EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'admin'
    )
);

-- Admins can insert, update, delete
CREATE POLICY "Admins can insert class sessions" ON public.class_sessions FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can update class sessions" ON public.class_sessions FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can delete class sessions" ON public.class_sessions FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Trigger for updated_at
CREATE TRIGGER update_class_sessions_updated_at BEFORE UPDATE ON public.class_sessions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
