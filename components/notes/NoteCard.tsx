"use client";

import { useState } from "react";
import { Note, useNotesStore } from "@/lib/store/notes-store";
import { formatDate, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Pencil, Check, X } from "lucide-react";

interface NoteCardProps {
  note: Note;
  isActive: boolean;
  onClick: () => void;
}

export function NoteCard({ note, isActive, onClick }: NoteCardProps) {
  const { updateNote, deleteNote } = useNotesStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title);

  const handleSaveTitle = () => {
    if (editTitle.trim()) {
      updateNote(note.id, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(note.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveTitle();
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  // Extract plain text preview from content
  const getPreview = () => {
    if (!note.content) return "Empty note";
    
    const extractText = (node: { type?: string; text?: string; content?: unknown[]; attrs?: { humanRef?: string; text?: string } }): string => {
      // Handle Bible verse nodes
      if (node.type === "bibleVerse" && node.attrs) {
        return `📖 ${node.attrs.humanRef || ""}`;
      }
      if (node.text) return node.text;
      if (node.content) {
        return node.content.map((child) => extractText(child as { type?: string; text?: string; content?: unknown[]; attrs?: { humanRef?: string; text?: string } })).join(" ");
      }
      return "";
    };
    
    const text = extractText(note.content as { type?: string; text?: string; content?: unknown[]; attrs?: { humanRef?: string; text?: string } });
    return text.trim().slice(0, 100) || "Empty note";
  };

  return (
    <div
      className={cn(
        "group relative rounded-lg p-3 cursor-pointer transition-all",
        isActive
          ? "bg-primary/10 border border-primary/20"
          : "hover:bg-accent/50 border border-transparent"
      )}
      onClick={onClick}
    >
      {isEditing ? (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-7 text-sm"
            autoFocus
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleSaveTitle}
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleCancelEdit}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-sm line-clamp-1 flex-1">
              {note.title}
            </h3>
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
              >
                <Pencil className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {getPreview()}
          </p>
          <p className="text-[10px] text-muted-foreground/70 mt-2">
            {formatDate(note.updatedAt)}
          </p>
        </>
      )}
    </div>
  );
}

