-- Enrollments: Admins can view all enrollments
CREATE POLICY "Admins can view all enrollments" ON public.enrollments FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Attendance: Admins can view all attendance
CREATE POLICY "Admins can view all attendance" ON public.attendance FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Certificates: Admins can view all certificates
CREATE POLICY "Admins can view all certificates" ON public.certificates FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
