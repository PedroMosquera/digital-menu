-- Digital Menu Database Setup Script
-- Run this in Supabase SQL Editor to set up everything needed

-- 1. Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  section VARCHAR(100) NOT NULL,
  image_url TEXT,
  video_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create storage buckets for media files
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('images', 'images', true),
  ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Create trigger function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 4. Create trigger to automatically update updated_at on dish updates
CREATE TRIGGER update_dishes_updated_at 
  BEFORE UPDATE ON dishes 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- 5. Set up Row Level Security (RLS) policies
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

-- Allow public read access to dishes
CREATE POLICY "Allow public read access" ON dishes 
  FOR SELECT USING (true);

-- Allow authenticated users to insert dishes
CREATE POLICY "Allow authenticated insert" ON dishes 
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update dishes
CREATE POLICY "Allow authenticated update" ON dishes 
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete dishes
CREATE POLICY "Allow authenticated delete" ON dishes 
  FOR DELETE USING (auth.role() = 'authenticated');

-- 6. Set up storage policies for images bucket
CREATE POLICY "Allow public read access on images" ON storage.objects 
  FOR SELECT USING (bucket_id = 'images');

CREATE POLICY "Allow authenticated upload to images" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated update images" ON storage.objects 
  FOR UPDATE USING (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated delete images" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'images' AND 
    auth.role() = 'authenticated'
  );

-- 7. Set up storage policies for videos bucket
CREATE POLICY "Allow public read access on videos" ON storage.objects 
  FOR SELECT USING (bucket_id = 'videos');

CREATE POLICY "Allow authenticated upload to videos" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated update videos" ON storage.objects 
  FOR UPDATE USING (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Allow authenticated delete videos" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

-- 8. Insert sample data (optional)
INSERT INTO dishes (title, description, price, section, image_url) VALUES
  ('Grilled Salmon', 'Fresh Atlantic salmon with herbs and lemon', 24.99, 'Main Dishes', null),
  ('Caesar Salad', 'Crisp romaine lettuce with parmesan and croutons', 12.99, 'Salads', null),
  ('Chocolate Cake', 'Rich chocolate cake with vanilla ice cream', 8.99, 'Desserts', null),
  ('Margherita Pizza', 'Classic pizza with tomato, mozzarella, and basil', 16.99, 'Main Dishes', null),
  ('Tiramisu', 'Traditional Italian dessert with coffee and mascarpone', 9.99, 'Desserts', null)
ON CONFLICT DO NOTHING;

-- Setup complete!
-- Your database is now ready for the Digital Menu application.
-- The updated_at field will automatically be set to the current timestamp whenever a dish is updated.
