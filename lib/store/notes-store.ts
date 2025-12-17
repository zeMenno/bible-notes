import { create } from "zustand";
import { generateId } from "@/lib/utils";
import type { JSONContent } from "@tiptap/react";
import { useMemo } from "react";

export interface Note {
  id: string;
  title: string;
  content: JSONContent | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerseReference {
  reference: string;  // USFM format: "JHN.3.16"
  humanRef: string;   // Human readable: "John 3:16"
  noteId: string;
  noteTitle: string;
}

interface NotesState {
  notes: Note[];
  activeNoteId: string | null;
  activeVerseRef: string | null;  // Currently selected verse in editor
  
  // Actions
  addNote: () => string;
  updateNote: (id: string, updates: Partial<Pick<Note, "title" | "content">>) => void;
  deleteNote: (id: string) => void;
  setActiveNote: (id: string | null) => void;
  setActiveVerseRef: (ref: string | null) => void;
  getActiveNote: () => Note | null;
}

// Helper to extract Bible verse references from TipTap JSON content
function extractVersesFromContent(content: JSONContent | null): { reference: string; humanRef: string }[] {
  if (!content) return [];
  
  const verses: { reference: string; humanRef: string }[] = [];
  
  function traverse(node: JSONContent) {
    if (node.type === "bibleVerse" && node.attrs) {
      verses.push({
        reference: node.attrs.reference as string,
        humanRef: node.attrs.humanRef as string,
      });
    }
    
    if (node.content && Array.isArray(node.content)) {
      node.content.forEach(traverse);
    }
  }
  
  traverse(content);
  return verses;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  activeNoteId: null,
  activeVerseRef: null,

  addNote: () => {
    const id = generateId();
    const now = new Date();
    const newNote: Note = {
      id,
      title: "Untitled Note",
      content: null,
      createdAt: now,
      updatedAt: now,
    };
    
    set((state) => ({
      notes: [newNote, ...state.notes],
      activeNoteId: id,
    }));
    
    return id;
  },

  updateNote: (id, updates) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date() }
          : note
      ),
    }));
  },

  deleteNote: (id) => {
    set((state) => {
      const filteredNotes = state.notes.filter((note) => note.id !== id);
      const newActiveId =
        state.activeNoteId === id
          ? filteredNotes[0]?.id || null
          : state.activeNoteId;
      
      return {
        notes: filteredNotes,
        activeNoteId: newActiveId,
      };
    });
  },

  setActiveNote: (id) => {
    set({ activeNoteId: id });
  },

  setActiveVerseRef: (ref) => {
    set({ activeVerseRef: ref });
  },

  getActiveNote: () => {
    const state = get();
    return state.notes.find((note) => note.id === state.activeNoteId) || null;
  },
}));

// Selector hooks for derived data - must use useMemo to avoid infinite loops
export function useAllVerseReferences(): VerseReference[] {
  const notes = useNotesStore((state) => state.notes);
  
  return useMemo(() => {
    const allRefs: VerseReference[] = [];
    
    for (const note of notes) {
      const verses = extractVersesFromContent(note.content);
      for (const verse of verses) {
        allRefs.push({
          ...verse,
          noteId: note.id,
          noteTitle: note.title,
        });
      }
    }
    
    return allRefs;
  }, [notes]);
}

export function useVersesByBook(): Record<string, VerseReference[]> {
  const refs = useAllVerseReferences();
  
  return useMemo(() => {
    const byBook: Record<string, VerseReference[]> = {};
    
    for (const ref of refs) {
      const [book] = ref.reference.split(".");
      if (!byBook[book]) {
        byBook[book] = [];
      }
      byBook[book].push(ref);
    }
    
    return byBook;
  }, [refs]);
}

export function useNotesWithVerse(reference: string): Note[] {
  const notes = useNotesStore((state) => state.notes);
  
  return useMemo(() => {
    return notes.filter((note) => {
      const verses = extractVersesFromContent(note.content);
      return verses.some((v) => v.reference === reference);
    });
  }, [notes, reference]);
}
