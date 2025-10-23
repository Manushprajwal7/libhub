"use client";

import BookCard from "./book-card";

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

interface BooksGridProps {
  books: Book[];
  onBooksChange: () => void;
}

export default function BooksGrid({ books, onBooksChange }: BooksGridProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <BookCard key={book.id} book={book} onBookDeleted={onBooksChange} />
      ))}
    </div>
  );
}
