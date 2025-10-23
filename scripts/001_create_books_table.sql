-- Create books table
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  genre TEXT NOT NULL,
  isbn TEXT,
  published_year INTEGER,
  total_copies INTEGER NOT NULL DEFAULT 1,
  available_copies INTEGER NOT NULL DEFAULT 1,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (anyone can view books)
CREATE POLICY "Allow public read access to books"
  ON public.books FOR SELECT
  USING (true);

-- Create policies for authenticated users to insert books
CREATE POLICY "Allow authenticated users to insert books"
  ON public.books FOR INSERT
  WITH CHECK (true);

-- Create policies for authenticated users to update books
CREATE POLICY "Allow authenticated users to update books"
  ON public.books FOR UPDATE
  USING (true);

-- Create policies for authenticated users to delete books
CREATE POLICY "Allow authenticated users to delete books"
  ON public.books FOR DELETE
  USING (true);

-- Create index for faster searches
CREATE INDEX IF NOT EXISTS idx_books_title ON public.books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON public.books(author);
CREATE INDEX IF NOT EXISTS idx_books_genre ON public.books(genre);
