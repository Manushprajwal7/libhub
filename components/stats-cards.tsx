"use client";

import { BookOpen, TrendingUp, Calendar, Users } from "lucide-react";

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

interface StatsCardsProps {
  books: Book[];
}

export default function StatsCards({ books }: StatsCardsProps) {
  const totalBooks = books.length;
  const availableNow = books.reduce(
    (sum, book) => sum + book.available_copies,
    0
  );
  const currentlyBorrowed = books.reduce(
    (sum, book) => sum + (book.total_copies - book.available_copies),
    0
  );
  const activeMembers = 1; // Placeholder

  const stats = [
    {
      label: "Total Books",
      value: totalBooks,
      icon: BookOpen,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Available Now",
      value: availableNow,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Currently Borrowed",
      value: currentlyBorrowed,
      icon: Calendar,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      label: "Active Members",
      value: activeMembers,
      icon: Users,
      color: "text-muted-foreground",
      bgColor: "bg-muted",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-lg border border-border bg-card p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-heading">
                  {stat.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
