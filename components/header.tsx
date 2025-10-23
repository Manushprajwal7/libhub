"use client";

import { BookOpen, MessageCircle, Plus, User } from "lucide-react";
import { useState } from "react";
import ChatbotModal from "./chatbot-modal";

interface HeaderProps {
  onAddBookClick: () => void;
}

export default function Header({ onAddBookClick }: HeaderProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      <header className="border-b border-border bg-sidebar">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-heading">LibraryHub</h1>
              <p className="text-xs text-muted-foreground">
                Smart Library Management
              </p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Library AI Assist
            </button>

            <button
              onClick={onAddBookClick}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-[#965F20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add a New Book
            </button>

            <button className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted transition-colors">
              <User className="h-5 w-5 text-foreground" />
            </button>
          </div>
        </div>
      </header>

      {/* Chatbot Modal */}
      <ChatbotModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
}
