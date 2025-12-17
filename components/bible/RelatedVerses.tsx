"use client";

import { useMemo } from "react";
import { useNotesStore, useAllVerseReferences } from "@/lib/store/notes-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { BookOpen, Link2, Plus, ExternalLink } from "lucide-react";
import { fromUSFMReference } from "@/lib/utils";

// Cross-reference data for common verses
// Maps verse references to related verses with brief explanations
const CROSS_REFERENCES: Record<string, { reference: string; theme: string }[]> = {
  "JHN.3.16": [
    { reference: "ROM.5.8", theme: "God's love demonstrated" },
    { reference: "1JN.4.9-10", theme: "God's love through His Son" },
    { reference: "EPH.2.4-5", theme: "God's great love" },
    { reference: "ROM.6.23", theme: "Gift of eternal life" },
    { reference: "JHN.1.12", theme: "Becoming children of God" },
  ],
  "ROM.8.28": [
    { reference: "JER.29.11", theme: "God's good plans" },
    { reference: "GEN.50.20", theme: "Evil turned to good" },
    { reference: "PHP.1.6", theme: "God completes His work" },
    { reference: "ROM.8.29-30", theme: "God's purpose" },
    { reference: "EPH.1.11", theme: "Predestined according to plan" },
  ],
  "PHP.4.13": [
    { reference: "2CO.12.9-10", theme: "Strength in weakness" },
    { reference: "ISA.40.31", theme: "Renewed strength" },
    { reference: "EPH.6.10", theme: "Strong in the Lord" },
    { reference: "JHN.15.5", theme: "Apart from Christ, nothing" },
    { reference: "PHP.4.19", theme: "God supplies needs" },
  ],
  "PSA.23.1": [
    { reference: "JHN.10.11", theme: "Jesus the Good Shepherd" },
    { reference: "ISA.40.11", theme: "Shepherd who tends flock" },
    { reference: "EZK.34.11-12", theme: "God seeks His sheep" },
    { reference: "HEB.13.20", theme: "Great Shepherd" },
    { reference: "1PE.2.25", theme: "Shepherd of souls" },
  ],
  "JER.29.11": [
    { reference: "ROM.8.28", theme: "All things for good" },
    { reference: "PRO.3.5-6", theme: "Trust God's direction" },
    { reference: "PSA.37.4", theme: "Delight in the Lord" },
    { reference: "ISA.55.8-9", theme: "God's higher thoughts" },
    { reference: "PHP.1.6", theme: "God completes His work" },
  ],
  "PRO.3.5-6": [
    { reference: "PSA.37.5", theme: "Commit your way" },
    { reference: "ISA.26.3", theme: "Perfect peace" },
    { reference: "JER.17.7-8", theme: "Trust brings blessing" },
    { reference: "PSA.125.1", theme: "Those who trust" },
    { reference: "PRO.16.3", theme: "Commit works to Lord" },
  ],
  "GEN.1.1": [
    { reference: "JHN.1.1-3", theme: "In the beginning was the Word" },
    { reference: "HEB.11.3", theme: "By faith we understand" },
    { reference: "COL.1.16-17", theme: "All created through Christ" },
    { reference: "PSA.33.6", theme: "By the word of the Lord" },
    { reference: "ISA.45.18", theme: "God formed the earth" },
  ],
  "ROM.3.23": [
    { reference: "ROM.6.23", theme: "Wages of sin" },
    { reference: "1JN.1.8", theme: "All have sinned" },
    { reference: "ISA.53.6", theme: "All have gone astray" },
    { reference: "PSA.14.3", theme: "None does good" },
    { reference: "GAL.3.22", theme: "All under sin" },
  ],
  "EPH.2.8-9": [
    { reference: "ROM.3.24", theme: "Justified by grace" },
    { reference: "TIT.3.5", theme: "Not by works" },
    { reference: "ROM.4.5", theme: "Faith credited as righteousness" },
    { reference: "GAL.2.16", theme: "Justified by faith" },
    { reference: "ROM.11.6", theme: "Grace, not works" },
  ],
  "ISA.40.31": [
    { reference: "PHP.4.13", theme: "Strength through Christ" },
    { reference: "2CO.12.9", theme: "Sufficient grace" },
    { reference: "PSA.27.14", theme: "Wait on the Lord" },
    { reference: "NEH.8.10", theme: "Joy of the Lord is strength" },
    { reference: "HAB.3.19", theme: "God is my strength" },
  ],
};

// Get related verses for any reference (find closest match)
function getRelatedVerses(reference: string): { reference: string; theme: string }[] {
  // Direct match
  if (CROSS_REFERENCES[reference]) {
    return CROSS_REFERENCES[reference];
  }
  
  // Try base reference without verse range
  const baseRef = reference.split("-")[0];
  if (CROSS_REFERENCES[baseRef]) {
    return CROSS_REFERENCES[baseRef];
  }
  
  // Try to match chapter (for range references like PSA.23.1-6)
  const [book, chapter] = reference.split(".");
  const chapterKey = `${book}.${chapter}.1`;
  if (CROSS_REFERENCES[chapterKey]) {
    return CROSS_REFERENCES[chapterKey];
  }
  
  return [];
}

interface RelatedVersesProps {
  onInsertVerse?: (reference: string, text: string, humanRef: string) => void;
}

export function RelatedVerses({ onInsertVerse }: RelatedVersesProps) {
  const activeVerseRef = useNotesStore((state) => state.activeVerseRef);
  const allRefs = useAllVerseReferences();
  
  // Get the most recently used verse if no active selection
  const currentRef = activeVerseRef || (allRefs.length > 0 ? allRefs[allRefs.length - 1]?.reference : null);
  
  const relatedVerses = useMemo(() => {
    if (!currentRef) return [];
    return getRelatedVerses(currentRef);
  }, [currentRef]);

  if (!currentRef) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <Link2 className="h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-sm font-medium text-muted-foreground">No verse selected</p>
        <p className="text-xs text-muted-foreground mt-1">
          Add a verse to your note to see related passages
        </p>
      </div>
    );
  }

  const humanRef = fromUSFMReference(currentRef);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b bg-muted/30">
        <p className="text-xs text-muted-foreground">Related to:</p>
        <p className="text-sm font-medium flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-primary" />
          {humanRef}
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        {relatedVerses.length > 0 ? (
          <div className="p-2 space-y-1">
            {relatedVerses.map((related) => (
              <RelatedVerseItem
                key={related.reference}
                reference={related.reference}
                theme={related.theme}
                onInsert={onInsertVerse}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-40 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No cross-references available for this verse
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Try a common verse like John 3:16 or Romans 8:28
            </p>
          </div>
        )}
      </ScrollArea>
      
      {/* YouVersion link */}
      <div className="p-3 border-t">
        <a
          href={`https://www.bible.com/bible/111/${currentRef.replace(/\./g, "/")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-3 w-3" />
          View on YouVersion
        </a>
      </div>
    </div>
  );
}

interface RelatedVerseItemProps {
  reference: string;
  theme: string;
  onInsert?: (reference: string, text: string, humanRef: string) => void;
}

function RelatedVerseItem({ reference, theme, onInsert }: RelatedVerseItemProps) {
  const humanRef = fromUSFMReference(reference);

  const handleInsert = () => {
    // For now, just insert a placeholder - the actual verse text would come from API
    onInsert?.(reference, `[${humanRef}]`, humanRef);
  };

  return (
    <div className="group rounded-lg border p-2 hover:bg-accent/30 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{humanRef}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{theme}</p>
        </div>
        {onInsert && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleInsert}
            title="Insert verse"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      <a
        href={`https://www.bible.com/bible/111/${reference.replace(/\./g, "/")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary mt-1"
      >
        <ExternalLink className="h-2.5 w-2.5" />
        Read on YouVersion
      </a>
    </div>
  );
}

