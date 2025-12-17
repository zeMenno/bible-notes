"use client";

import { useNotesStore } from "@/lib/store/notes-store";
import { NoteCard } from "./NoteCard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, FileText } from "lucide-react";

export function NotesList() {
  const { notes, activeNoteId, addNote, setActiveNote } = useNotesStore();

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Button onClick={addNote} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          New Note
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground">No notes yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Create your first note to get started
              </p>
            </div>
          ) : (
            notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                isActive={note.id === activeNoteId}
                onClick={() => setActiveNote(note.id)}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

