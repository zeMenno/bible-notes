"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toUSFMReference, fromUSFMReference } from "@/lib/utils";
import { BookOpen, Loader2, Info, Check } from "lucide-react";

// Try to import YouVersion hooks
let usePassage: ((versionId: number, reference: string) => {
  passage: { content: string } | null;
  loading: boolean;
  error: Error | null;
}) | null = null;

let useVersion: ((versionId: number) => {
  version: { name: string; copyright_short: string } | null;
  loading: boolean;
}) | null = null;

try {
  const yvHooks = require("@youversion/platform-react-hooks");
  usePassage = yvHooks.usePassage;
  useVersion = yvHooks.useVersion;
} catch {
  // YouVersion SDK not available
}

interface BibleVerseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (reference: string, text: string, humanRef: string) => void;
}

const BIBLE_BOOKS = [
  { id: "GEN", name: "Genesis" },
  { id: "EXO", name: "Exodus" },
  { id: "LEV", name: "Leviticus" },
  { id: "NUM", name: "Numbers" },
  { id: "DEU", name: "Deuteronomy" },
  { id: "JOS", name: "Joshua" },
  { id: "JDG", name: "Judges" },
  { id: "RUT", name: "Ruth" },
  { id: "1SA", name: "1 Samuel" },
  { id: "2SA", name: "2 Samuel" },
  { id: "1KI", name: "1 Kings" },
  { id: "2KI", name: "2 Kings" },
  { id: "1CH", name: "1 Chronicles" },
  { id: "2CH", name: "2 Chronicles" },
  { id: "EZR", name: "Ezra" },
  { id: "NEH", name: "Nehemiah" },
  { id: "EST", name: "Esther" },
  { id: "JOB", name: "Job" },
  { id: "PSA", name: "Psalms" },
  { id: "PRO", name: "Proverbs" },
  { id: "ECC", name: "Ecclesiastes" },
  { id: "SNG", name: "Song of Solomon" },
  { id: "ISA", name: "Isaiah" },
  { id: "JER", name: "Jeremiah" },
  { id: "LAM", name: "Lamentations" },
  { id: "EZK", name: "Ezekiel" },
  { id: "DAN", name: "Daniel" },
  { id: "HOS", name: "Hosea" },
  { id: "JOL", name: "Joel" },
  { id: "AMO", name: "Amos" },
  { id: "OBA", name: "Obadiah" },
  { id: "JON", name: "Jonah" },
  { id: "MIC", name: "Micah" },
  { id: "NAM", name: "Nahum" },
  { id: "HAB", name: "Habakkuk" },
  { id: "ZEP", name: "Zephaniah" },
  { id: "HAG", name: "Haggai" },
  { id: "ZEC", name: "Zechariah" },
  { id: "MAL", name: "Malachi" },
  { id: "MAT", name: "Matthew" },
  { id: "MRK", name: "Mark" },
  { id: "LUK", name: "Luke" },
  { id: "JHN", name: "John" },
  { id: "ACT", name: "Acts" },
  { id: "ROM", name: "Romans" },
  { id: "1CO", name: "1 Corinthians" },
  { id: "2CO", name: "2 Corinthians" },
  { id: "GAL", name: "Galatians" },
  { id: "EPH", name: "Ephesians" },
  { id: "PHP", name: "Philippians" },
  { id: "COL", name: "Colossians" },
  { id: "1TH", name: "1 Thessalonians" },
  { id: "2TH", name: "2 Thessalonians" },
  { id: "1TI", name: "1 Timothy" },
  { id: "2TI", name: "2 Timothy" },
  { id: "TIT", name: "Titus" },
  { id: "PHM", name: "Philemon" },
  { id: "HEB", name: "Hebrews" },
  { id: "JAS", name: "James" },
  { id: "1PE", name: "1 Peter" },
  { id: "2PE", name: "2 Peter" },
  { id: "1JN", name: "1 John" },
  { id: "2JN", name: "2 John" },
  { id: "3JN", name: "3 John" },
  { id: "JUD", name: "Jude" },
  { id: "REV", name: "Revelation" },
];

// Popular Bible versions
const BIBLE_VERSIONS = [
  { id: 111, name: "NIV", fullName: "New International Version" },
  { id: 59, name: "ESV", fullName: "English Standard Version" },
  { id: 1, name: "KJV", fullName: "King James Version" },
  { id: 116, name: "NLT", fullName: "New Living Translation" },
  { id: 97, name: "MSG", fullName: "The Message" },
  { id: 8, name: "AMP", fullName: "Amplified Bible" },
  { id: 12, name: "ASV", fullName: "American Standard Version" },
  { id: 37, name: "CSB", fullName: "Christian Standard Bible" },
];

// Mock verses for demo/fallback mode
const MOCK_VERSES: Record<string, string> = {
  "JHN.3.16": "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
  "GEN.1.1": "In the beginning God created the heavens and the earth.",
  "PSA.23.1": "The Lord is my shepherd, I lack nothing.",
  "PSA.23.1-6": "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul. He guides me along the right paths for his name's sake. Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me. You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows. Surely your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever.",
  "ROM.8.28": "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
  "PHP.4.13": "I can do all this through him who gives me strength.",
  "JER.29.11": "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
  "PRO.3.5": "Trust in the Lord with all your heart and lean not on your own understanding.",
  "PRO.3.5-6": "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
  "ISA.40.31": "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.",
  "MAT.28.19": "Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.",
  "MAT.28.19-20": "Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, and teaching them to obey everything I have commanded you. And surely I am with you always, to the very end of the age.",
  "JHN.14.6": "Jesus answered, I am the way and the truth and the life. No one comes to the Father except through me.",
  "ROM.3.23": "For all have sinned and fall short of the glory of God.",
  "ROM.6.23": "For the wages of sin is death, but the gift of God is eternal life in Christ Jesus our Lord.",
  "EPH.2.8-9": "For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God— not by works, so that no one can boast.",
  "HEB.11.1": "Now faith is confidence in what we hope for and assurance about what we do not see.",
  "1JN.1.9": "If we confess our sins, he is faithful and just and will forgive us our sins and purify us from all unrighteousness.",
  "GAL.5.22-23": "But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control. Against such things there is no law.",
  "JOS.1.9": "Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
  "2TI.3.16": "All Scripture is God-breathed and is useful for teaching, rebuking, correcting and training in righteousness.",
};

// Mock passage hook for fallback
function useMockPassage(reference: string) {
  let content = MOCK_VERSES[reference];
  
  if (!content && reference) {
    const baseRef = reference.split("-")[0];
    content = MOCK_VERSES[baseRef];
    
    if (!content) {
      const [book, chapter] = reference.split(".");
      const chapterPrefix = `${book}.${chapter}`;
      const matchingKey = Object.keys(MOCK_VERSES).find(key => key.startsWith(chapterPrefix));
      if (matchingKey) {
        content = MOCK_VERSES[matchingKey];
      }
    }
  }
  
  return {
    passage: content ? { content } : null,
    loading: false,
    error: content ? null : "Verse not found in demo mode",
  };
}

export function BibleVerseModal({
  open,
  onOpenChange,
  onInsert,
}: BibleVerseModalProps) {
  const [searchMode, setSearchMode] = useState<"quick" | "browse">("quick");
  const [quickSearch, setQuickSearch] = useState("John 3:16");
  const [selectedBook, setSelectedBook] = useState("JHN");
  const [chapter, setChapter] = useState("3");
  const [verseStart, setVerseStart] = useState("16");
  const [verseEnd, setVerseEnd] = useState("");
  const [versionId, setVersionId] = useState(111); // NIV by default

  // Check if YouVersion SDK is available
  const hasYouVersionSDK = Boolean(usePassage && useVersion);

  // Build reference based on mode
  const currentReference =
    searchMode === "quick"
      ? toUSFMReference(quickSearch) || ""
      : `${selectedBook}.${chapter}.${verseStart}${verseEnd ? `-${verseEnd}` : ""}`;

  // Use YouVersion SDK if available, otherwise use mock
  const passageData = usePassageWithFallback(versionId, currentReference, hasYouVersionSDK);
  const versionData = useVersionWithFallback(versionId, hasYouVersionSDK);

  const selectedVersionName = BIBLE_VERSIONS.find(v => v.id === versionId)?.name || "NIV";

  const handleInsert = () => {
    if (passageData.content && currentReference) {
      const humanRef = fromUSFMReference(currentReference);
      onInsert(currentReference, passageData.content, humanRef);
      onOpenChange(false);
      setQuickSearch("John 3:16");
    }
  };

  // Reset when opening
  useEffect(() => {
    if (open) {
      setQuickSearch("John 3:16");
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Insert Bible Verse
          </DialogTitle>
          <DialogDescription>
            Search for a verse to insert into your notes
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Mode indicator */}
          <div className="flex items-start gap-2 p-3 bg-muted rounded-lg text-sm">
            <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div>
              {hasYouVersionSDK ? (
                <>
                  <p className="font-medium flex items-center gap-1">
                    <Check className="h-3 w-3 text-green-600" />
                    YouVersion Connected
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Access to all Bible versions and verses
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium">Demo Mode</p>
                  <p className="text-muted-foreground text-xs">
                    Try: John 3:16, Psalm 23:1-6, Romans 8:28, Philippians 4:13
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Version Selector */}
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium whitespace-nowrap">Version:</label>
            <Select value={versionId.toString()} onValueChange={(v) => setVersionId(Number(v))}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BIBLE_VERSIONS.map((version) => (
                  <SelectItem key={version.id} value={version.id.toString()}>
                    {version.name} - {version.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={searchMode === "quick" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchMode("quick")}
            >
              Quick Search
            </Button>
            <Button
              variant={searchMode === "browse" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchMode("browse")}
            >
              Browse
            </Button>
          </div>

          {searchMode === "quick" ? (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Type a reference (e.g., John 3:16, Genesis 1:1-3)
              </label>
              <Input
                placeholder="John 3:16"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                autoFocus
              />
              {quickSearch && !toUSFMReference(quickSearch) && (
                <p className="text-xs text-destructive">
                  Invalid reference format. Try &quot;Book Chapter:Verse&quot;
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-2">
                <label className="text-sm font-medium mb-1.5 block">Book</label>
                <Select value={selectedBook} onValueChange={setSelectedBook}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <ScrollArea className="h-[200px]">
                      {BIBLE_BOOKS.map((book) => (
                        <SelectItem key={book.id} value={book.id}>
                          {book.name}
                        </SelectItem>
                      ))}
                    </ScrollArea>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Chapter
                </label>
                <Input
                  type="number"
                  min="1"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Verse</label>
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min="1"
                    placeholder="1"
                    value={verseStart}
                    onChange={(e) => setVerseStart(e.target.value)}
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="number"
                    min="1"
                    placeholder=""
                    value={verseEnd}
                    onChange={(e) => setVerseEnd(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Preview */}
          {currentReference && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Preview</label>
              <div className="bible-verse-block min-h-[80px]">
                {passageData.loading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span className="ml-2 text-sm text-muted-foreground">
                      Loading verse...
                    </span>
                  </div>
                ) : passageData.error ? (
                  <p className="text-muted-foreground text-sm italic">
                    {passageData.error}
                  </p>
                ) : passageData.content ? (
                  <>
                    <span className="verse-reference">
                      {fromUSFMReference(currentReference)} ({selectedVersionName})
                    </span>
                    <span className="verse-text">{passageData.content}</span>
                    {versionData.copyright && (
                      <p className="text-[10px] text-muted-foreground mt-2 border-t pt-2">
                        {versionData.copyright}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm italic">
                    Enter a valid reference to see preview
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleInsert}
            disabled={!passageData.content || passageData.loading}
          >
            Insert Verse
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Custom hook that uses YouVersion SDK or falls back to mock
function usePassageWithFallback(versionId: number, reference: string, hasSDK: boolean) {
  const mockData = useMockPassage(reference);
  
  // Try to use the real hook if available
  let sdkData = { passage: null as { content: string } | null, loading: false, error: null as Error | null };
  
  if (hasSDK && usePassage) {
    try {
      sdkData = usePassage(versionId, reference);
    } catch {
      // Hook failed, use mock
    }
  }

  // If SDK is available and working, use it
  if (hasSDK && sdkData.passage?.content) {
    return {
      content: stripHtmlTags(sdkData.passage.content),
      loading: sdkData.loading,
      error: sdkData.error?.message || null,
    };
  }

  // If SDK is loading, show loading state
  if (hasSDK && sdkData.loading) {
    return {
      content: null,
      loading: true,
      error: null,
    };
  }

  // If SDK has an error or isn't available, use mock
  return {
    content: mockData.passage?.content || null,
    loading: mockData.loading,
    error: hasSDK && sdkData.error ? sdkData.error.message : mockData.error,
  };
}

function useVersionWithFallback(versionId: number, hasSDK: boolean) {
  if (hasSDK && useVersion) {
    try {
      const { version, loading } = useVersion(versionId);
      return {
        name: version?.name || null,
        copyright: version?.copyright_short || null,
        loading,
      };
    } catch {
      // Hook failed
    }
  }
  
  const version = BIBLE_VERSIONS.find(v => v.id === versionId);
  return {
    name: version?.name || null,
    copyright: null,
    loading: false,
  };
}

// Helper to strip HTML tags from YouVersion response
function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
