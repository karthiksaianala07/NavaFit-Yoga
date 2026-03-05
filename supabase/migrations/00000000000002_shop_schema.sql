-- Add price to courses
ALTER TABLE courses ADD COLUMN IF NOT EXISTS price NUMERIC(10, 2) DEFAULT 0.00;

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    amount NUMERIC(10, 2) NOT NULL,
    currency TEXT DEFAULT 'INR',
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for payments
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Admins can view all payments
CREATE POLICY "Admins can view all payments."
    ON payments FOR SELECT
    USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Users can view their own payments
CREATE POLICY "Users can view their own payments."
    ON payments FOR SELECT
    USING ( auth.uid() = user_id );

-- Only service role / webhook can insert/update payments (handled implicitly by not having an insert/update policy for public/authenticated)
