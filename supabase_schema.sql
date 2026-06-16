-- Profiles table structure for EVE Onboarding System
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT,
    preferred_name TEXT,
    gender TEXT,
    age_group TEXT,
    country TEXT,
    state TEXT,
    city TEXT,
    education_level TEXT,
    occupation TEXT,
    languages TEXT[] DEFAULT '{}',
    email TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    mobile TEXT,
    mobile_verified BOOLEAN DEFAULT FALSE,
    profile_img TEXT, -- Base64 image data or preset identifier
    avatar_type TEXT,
    preset_avatar_id TEXT,
    step INTEGER DEFAULT 1,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Anonymous Select Policy
CREATE POLICY "Allow public select by ID" ON public.profiles FOR SELECT USING (true);

-- Anonymous Insert Policy
CREATE POLICY "Allow public insert" ON public.profiles FOR INSERT WITH CHECK (true);

-- Anonymous Update Policy
CREATE POLICY "Allow public update by ID" ON public.profiles FOR UPDATE USING (true) WITH CHECK (true);

-- Trigger for updated_at tracking
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE TRIGGER on_profile_update
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
