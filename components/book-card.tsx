"use client";

import { BookOpen, Trash2 } from "lucide-react";
import { createClient } from "@/lib/client";
import { useState } from "react";

interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    genre: string;
    isbn: string;
    published_year: number;
    total_copies: number;
    available_copies: number;
    description: string;
  };
  onBookDeleted?: () => void;
}

export default function BookCard({ book, onBookDeleted }: BookCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const supabase = createClient();

  const isAvailable = book.available_copies > 0;

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this book?")) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase.from("books").delete().eq("id", book.id);
      if (error) throw error;
      onBookDeleted?.();
    } catch (error) {
      console.error("Error deleting book:", error);
      alert("Failed to delete book");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-6 hover:shadow-lg transition-shadow">
      {/* Header with Title and Status */}
      <div className="mb-4 flex items-start justify-between">
        <h3 className="text-lg font-bold text-heading">{book.title}</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isAvailable
              ? "bg-success text-white"
              : "bg-destructive text-destructive-foreground"
          }`}
        >
          {isAvailable ? "Available" : "Out of Stock"}
        </span>
      </div>

      {/* Author */}
      <p className="mb-3 text-sm text-foreground">
        <span className="inline-block mr-1">👤</span>
        {book.author}
      </p>

      {/* Genre and Copies */}
      <div className="mb-4 flex flex-col gap-2 text-sm">
        <div>
          <span className="text-muted-foreground">Genre</span>
          <p className="inline-block ml-2 rounded-full bg-muted px-3 py-1 text-foreground">
            {book.genre}
          </p>
        </div>
        <div>
          <span className="text-muted-foreground">Copies</span>
          <p className="text-foreground font-semibold">
            {book.available_copies} / {book.total_copies}
          </p>
        </div>
        <div>
          <span className="text-muted-foreground">Published</span>
          <p className="text-foreground font-semibold">{book.published_year}</p>
        </div>
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
        {book.description}
      </p>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          disabled={!isAvailable}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors ${
            isAvailable
              ? "bg-primary hover:bg-[#965F20]"
              : "bg-muted cursor-not-allowed opacity-50"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          {isAvailable ? "Borrow Now" : "Not Available"}
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-foreground hover:bg-muted transition-colors disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
