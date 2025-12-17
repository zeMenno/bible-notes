"use client";

import { useState, useCallback } from "react";
import { NotesList } from "@/components/notes/NotesList";
import { Editor } from "@/components/editor/Editor";
import { AuthButton } from "@/components/auth/AuthButton";
import { CrossReferenceSidebar } from "@/components/bible/CrossReferenceSidebar";
import { BookOpen } from "lucide-react";

export default function Home() {
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);

  const handleToggleRightSidebar = useCallback(() => {
    setRightSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-semibold text-lg tracking-tight">Bible Notes</h1>
              <p className="text-xs text-muted-foreground">Sermon Notes with Scripture</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Type</span>
              <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono">@</kbd>
              <span>to insert verse</span>
            </div>
            <AuthButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Notes List */}
        <aside className="w-72 border-r bg-card/30 flex-shrink-0">
          <NotesList />
        </aside>

        {/* Editor Area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-background">
          <Editor />
        </main>

        {/* Right Sidebar - Cross References */}
        <CrossReferenceSidebar
          isCollapsed={rightSidebarCollapsed}
          onToggleCollapse={handleToggleRightSidebar}
        />
      </div>
    </div>
  );
}
