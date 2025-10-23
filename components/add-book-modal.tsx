"use client";

import type React from "react";

import { X } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/client";

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookAdded: (book: any) => void;
}

interface FormData {
  title: string;
  author: string;
  genre: string;
  isbn: string;
  published_year: number;
  total_copies: number;
  available_copies: number;
  description: string;
}

type FormField = keyof FormData;

export default function AddBookModal({
  isOpen,
  onClose,
  onBookAdded,
}: AddBookModalProps) {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    author: "",
    genre: "Fiction",
    isbn: "",
    published_year: new Date().getFullYear(),
    total_copies: 1,
    available_copies: 1,
    description: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const fieldName = name as FormField;

    setFormData((prev) => {
      // Handle numeric fields
      if (
        fieldName === "published_year" ||
        fieldName === "total_copies" ||
        fieldName === "available_copies"
      ) {
        return {
          ...prev,
          [fieldName]: value === "" ? 0 : Number.parseInt(value) || 0,
        };
      }

      // Handle string fields
      return {
        ...prev,
        [fieldName]: value,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from("books")
        .insert([formData])
        .select()
        .single();

      if (error) throw error;

      onBookAdded(data);
      setFormData({
        title: "",
        author: "",
        genre: "Fiction",
        isbn: "",
        published_year: new Date().getFullYear(),
        total_copies: 1,
        available_copies: 1,
        description: "",
      });
    } catch (error) {
      console.error("Error adding book:", error);
      alert("Failed to add book");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-card p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-heading">Add a New Book</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">
              Author
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground">
                Genre
              </label>
              <select
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Fiction</option>
                <option>Non-Fiction</option>
                <option>Mystery</option>
                <option>Self-Help</option>
                <option>Machine Learning</option>
                <option>Science</option>
                <option>History</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground">
                Published Year
              </label>
              <input
                type="number"
                name="published_year"
                value={formData.published_year || ""}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">
              ISBN
            </label>
            <input
              type="text"
              name="isbn"
              value={formData.isbn}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground">
                Total Copies
              </label>
              <input
                type="number"
                name="total_copies"
                value={formData.total_copies || ""}
                onChange={handleChange}
                min="1"
                className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground">
                Available Copies
              </label>
              <input
                type="number"
                name="available_copies"
                value={formData.available_copies || ""}
                onChange={handleChange}
                min="0"
                className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border bg-card px-4 py-2 font-medium text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-[#965F20] transition-colors disabled:opacity-50"
            >
              {isLoading ? "Adding..." : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
