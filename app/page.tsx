"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import Header from "@/components/header";
import StatsCards from "@/components/stats-cards";
import BooksGrid from "@/components/books-grid";
import AddBookModal from "@/components/add-book-modal";

interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  isbn: string;
  published_year: number;
  total_copies: number;
  available_copies: number;
  description: string;
}

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All Genres");
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  // Fetch books from Supabase
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        // Check if Supabase client is properly configured
        if (
          !process.env.NEXT_PUBLIC_SUPABASE_URL ||
          !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ) {
          throw new Error(
            "Supabase environment variables are not configured. Please check your .env file."
          );
        }

        const { data, error } = await supabase
          .from("books")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setBooks(data || []);
        setFilteredBooks(data || []);
        setError(null);
      } catch (error: any) {
        console.error("Error fetching books:", error);
        setError(
          error.message ||
            "Failed to fetch books. Please check your Supabase configuration."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Filter books based on search and genre
  useEffect(() => {
    let filtered = books;

    if (searchQuery) {
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
          book.isbn?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedGenre !== "All Genres") {
      filtered = filtered.filter((book) => book.genre === selectedGenre);
    }

    setFilteredBooks(filtered);
  }, [searchQuery, selectedGenre, books]);

  const handleAddBook = (newBook: Book) => {
    setBooks([newBook, ...books]);
    setIsAddBookOpen(false);
  };

  const genres = ["All Genres", ...new Set(books.map((book) => book.genre))];

  return (
    <main className="min-h-screen bg-background">
      <Header onAddBookClick={() => setIsAddBookOpen(true)} />

      <div className="container mx-auto px-4 py-8">
        <StatsCards books={books} />

        {/* Search and Filter Section */}
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search books by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="rounded-lg border border-border bg-card px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary md:w-48"
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        {/* Books Grid */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-heading">
            Browse Books{" "}
            <span className="text-muted-foreground">
              ({filteredBooks.length} books)
            </span>
          </h2>
          {loading ? (
            <div className="mt-8 text-center text-muted-foreground">
              Loading books...
            </div>
          ) : error ? (
            <div className="mt-8 rounded-lg border border-red-500 bg-red-500/10 p-4 text-center text-red-500">
              <p className="font-medium">Error loading books</p>
              <p className="mt-2 text-sm">{error}</p>
              <p className="mt-2 text-xs">
                Make sure you have set up your Supabase environment variables in
                a .env.local file.
              </p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="mt-8 text-center text-muted-foreground">
              No books found. Add your first book!
            </div>
          ) : (
            <BooksGrid
              books={filteredBooks}
              onBooksChange={() => setBooks([...books])}
            />
          )}
        </div>
      </div>

      {/* Add Book Modal */}
      <AddBookModal
        isOpen={isAddBookOpen}
        onClose={() => setIsAddBookOpen(false)}
        onBookAdded={handleAddBook}
      />
    </main>
  );
}
