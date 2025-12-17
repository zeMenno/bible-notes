"use client";

import { useMemo } from "react";
import { useNotesStore, useVersesByBook, VerseReference } from "@/lib/store/notes-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { BookOpen, FileText, ChevronRight } from "lucide-react";
import { fromUSFMReference } from "@/lib/utils";

// Book order for sorting
const BOOK_ORDER = [
  "GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA",
  "1KI", "2KI", "1CH", "2CH", "EZR", "NEH", "EST", "JOB", "PSA", "PRO",
  "ECC", "SNG", "ISA", "JER", "LAM", "EZK", "DAN", "HOS", "JOL", "AMO",
  "OBA", "JON", "MIC", "NAM", "HAB", "ZEP", "HAG", "ZEC", "MAL",
  "MAT", "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL", "EPH",
  "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB", "JAS",
  "1PE", "2PE", "1JN", "2JN", "3JN", "JUD", "REV"
];

const BOOK_NAMES: Record<string, string> = {
  "GEN": "Genesis", "EXO": "Exodus", "LEV": "Leviticus", "NUM": "Numbers",
  "DEU": "Deuteronomy", "JOS": "Joshua", "JDG": "Judges", "RUT": "Ruth",
  "1SA": "1 Samuel", "2SA": "2 Samuel", "1KI": "1 Kings", "2KI": "2 Kings",
  "1CH": "1 Chronicles", "2CH": "2 Chronicles", "EZR": "Ezra", "NEH": "Nehemiah",
  "EST": "Esther", "JOB": "Job", "PSA": "Psalms", "PRO": "Proverbs",
  "ECC": "Ecclesiastes", "SNG": "Song of Solomon", "ISA": "Isaiah", "JER": "Jeremiah",
  "LAM": "Lamentations", "EZK": "Ezekiel", "DAN": "Daniel", "HOS": "Hosea",
  "JOL": "Joel", "AMO": "Amos", "OBA": "Obadiah", "JON": "Jonah",
  "MIC": "Micah", "NAM": "Nahum", "HAB": "Habakkuk", "ZEP": "Zephaniah",
  "HAG": "Haggai", "ZEC": "Zechariah", "MAL": "Malachi", "MAT": "Matthew",
  "MRK": "Mark", "LUK": "Luke", "JHN": "John", "ACT": "Acts",
  "ROM": "Romans", "1CO": "1 Corinthians", "2CO": "2 Corinthians", "GAL": "Galatians",
  "EPH": "Ephesians", "PHP": "Philippians", "COL": "Colossians", "1TH": "1 Thessalonians",
  "2TH": "2 Thessalonians", "1TI": "1 Timothy", "2TI": "2 Timothy", "TIT": "Titus",
  "PHM": "Philemon", "HEB": "Hebrews", "JAS": "James", "1PE": "1 Peter",
  "2PE": "2 Peter", "1JN": "1 John", "2JN": "2 John", "3JN": "3 John",
  "JUD": "Jude", "REV": "Revelation"
};

interface VerseIndexProps {
  onSelectNote?: (noteId: string) => void;
}

export function VerseIndex({ onSelectNote }: VerseIndexProps) {
  const versesByBook = useVersesByBook();
  const setActiveNote = useNotesStore((state) => state.setActiveNote);
  
  // Sort books by canonical order
  const sortedBooks = useMemo(() => {
    return Object.keys(versesByBook).sort((a, b) => {
      const indexA = BOOK_ORDER.indexOf(a);
      const indexB = BOOK_ORDER.indexOf(b);
      return indexA - indexB;
    });
  }, [versesByBook]);

  const totalVerses = useMemo(() => {
    return Object.values(versesByBook).reduce((sum, refs) => sum + refs.length, 0);
  }, [versesByBook]);

  const handleSelectNote = (noteId: string) => {
    setActiveNote(noteId);
    onSelectNote?.(noteId);
  };

  if (sortedBooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <BookOpen className="h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-sm font-medium text-muted-foreground">No verses yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Add Bible verses to your notes to see them here
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b bg-muted/30">
        <p className="text-xs text-muted-foreground">
          {totalVerses} verse{totalVerses !== 1 ? "s" : ""} across {sortedBooks.length} book{sortedBooks.length !== 1 ? "s" : ""}
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-3">
          {sortedBooks.map((book) => (
            <BookSection
              key={book}
              bookCode={book}
              bookName={BOOK_NAMES[book] || book}
              verses={versesByBook[book]}
              onSelectNote={handleSelectNote}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

interface BookSectionProps {
  bookCode: string;
  bookName: string;
  verses: VerseReference[];
  onSelectNote: (noteId: string) => void;
}

function BookSection({ bookCode, bookName, verses, onSelectNote }: BookSectionProps) {
  // Group verses by unique reference
  const uniqueRefs = useMemo(() => {
    const map = new Map<string, VerseReference[]>();
    for (const verse of verses) {
      const existing = map.get(verse.reference) || [];
      existing.push(verse);
      map.set(verse.reference, existing);
    }
    return Array.from(map.entries()).sort((a, b) => {
      // Sort by chapter then verse
      const [, chapterA, verseA] = a[0].split(".");
      const [, chapterB, verseB] = b[0].split(".");
      const chapterDiff = parseInt(chapterA) - parseInt(chapterB);
      if (chapterDiff !== 0) return chapterDiff;
      return parseInt(verseA.split("-")[0]) - parseInt(verseB.split("-")[0]);
    });
  }, [verses]);

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-2">
        <BookOpen className="h-3.5 w-3.5 text-primary" />
        <span className="text-sm font-medium">{bookName}</span>
        <span className="text-xs text-muted-foreground">({verses.length})</span>
      </div>
      
      <div className="ml-4 space-y-0.5">
        {uniqueRefs.map(([reference, noteRefs]) => (
          <VerseItem
            key={reference}
            reference={reference}
            noteRefs={noteRefs}
            onSelectNote={onSelectNote}
          />
        ))}
      </div>
    </div>
  );
}

interface VerseItemProps {
  reference: string;
  noteRefs: VerseReference[];
  onSelectNote: (noteId: string) => void;
}

function VerseItem({ reference, noteRefs, onSelectNote }: VerseItemProps) {
  const humanRef = noteRefs[0]?.humanRef || fromUSFMReference(reference);
  // Get just chapter:verse part
  const shortRef = humanRef.split(" ").slice(1).join(" ");

  return (
    <div className="group">
      <div className="flex items-center justify-between px-2 py-1 rounded hover:bg-accent/50">
        <span className="text-sm text-muted-foreground">{shortRef}</span>
        <span className="text-xs text-muted-foreground">
          {noteRefs.length} note{noteRefs.length !== 1 ? "s" : ""}
        </span>
      </div>
      
      {/* Notes containing this verse */}
      <div className="ml-3 space-y-0.5">
        {noteRefs.map((ref, idx) => (
          <Button
            key={`${ref.noteId}-${idx}`}
            variant="ghost"
            size="sm"
            className="w-full justify-start h-7 px-2 text-xs gap-1.5"
            onClick={() => onSelectNote(ref.noteId)}
          >
            <FileText className="h-3 w-3 text-muted-foreground" />
            <span className="truncate flex-1 text-left">{ref.noteTitle}</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
          </Button>
        ))}
      </div>
    </div>
  );
}

