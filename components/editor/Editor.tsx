"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useCallback, useState } from "react";
import { EditorToolbar } from "./EditorToolbar";
import { BibleVerseNode } from "./BibleVerseNode";
import { BibleMentionExtension } from "./MentionExtension";
import { useNotesStore } from "@/lib/store/notes-store";
import type { JSONContent } from "@tiptap/react";

export function Editor() {
  const { activeNoteId, notes, updateNote } = useNotesStore();
  const activeNote = notes.find((n) => n.id === activeNoteId);
  const [title, setTitle] = useState(activeNote?.title || "");

  // Sync title when active note changes
  useEffect(() => {
    setTitle(activeNote?.title || "");
  }, [activeNote?.id, activeNote?.title]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (activeNoteId) {
      updateNote(activeNoteId, { title: newTitle || "Untitled Note" });
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      editor?.commands.focus();
    }
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: "Start writing your sermon notes... (type @ to insert a Bible verse)",
      }),
      BibleVerseNode,
      BibleMentionExtension,
    ],
    content: activeNote?.content || "",
    editorProps: {
      attributes: {
        class: "tiptap prose prose-stone dark:prose-invert max-w-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      if (activeNoteId) {
        updateNote(activeNoteId, { content: editor.getJSON() });
      }
    },
    immediatelyRender: false,
  });

  // Update editor content when active note changes
  useEffect(() => {
    if (editor && activeNote) {
      // Defer setContent to avoid flushSync error when TipTap renders React node views
      queueMicrotask(() => {
        const newContent = activeNote.content || "";
        editor.commands.setContent(newContent);
      });
    } else if (editor && !activeNote) {
      queueMicrotask(() => {
        editor.commands.clearContent();
      });
    }
  }, [editor, activeNote?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const insertBibleVerse = useCallback(
    (reference: string, text: string, humanRef: string) => {
      if (!editor) return;

      editor
        .chain()
        .focus()
        .insertContent({
          type: "bibleVerse",
          attrs: {
            reference,
            text,
            humanRef,
          },
        })
        .run();
    },
    [editor]
  );

  if (!activeNoteId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No note selected</p>
          <p className="text-sm mt-1">Create a new note or select one from the sidebar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <EditorToolbar editor={editor} onInsertVerse={insertBibleVerse} />
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          onKeyDown={handleTitleKeyDown}
          placeholder="Note title..."
          className="w-full text-3xl font-bold bg-transparent border-none outline-none mb-4 text-foreground placeholder:text-muted-foreground/50"
        />
        <EditorContent editor={editor} className="min-h-full" />
      </div>
    </div>
  );
}

