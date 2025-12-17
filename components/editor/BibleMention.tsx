"use client";

import { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import { useMockPassage } from "@/lib/bible-context";
import { toUSFMReference, fromUSFMReference } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Loader2 } from "lucide-react";

interface BibleMentionListProps {
  query: string;
  command: (item: { reference: string; text: string; humanRef: string }) => void;
}

export interface BibleMentionListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

export const BibleMentionList = forwardRef<BibleMentionListRef, BibleMentionListProps>(
  ({ query, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    // Parse the query to get USFM reference
    const usfmRef = toUSFMReference(query);
    const humanRef = usfmRef ? fromUSFMReference(usfmRef) : query;

    const { passage, loading, error } = useMockPassage(usfmRef || "");

    const selectItem = useCallback(
      (index: number) => {
        if (passage?.content && usfmRef) {
          command({
            reference: usfmRef,
            text: passage.content,
            humanRef,
          });
        }
      },
      [command, passage, usfmRef, humanRef]
    );

    const upHandler = useCallback(() => {
      setSelectedIndex((prev) => (prev === 0 ? 0 : prev - 1));
    }, []);

    const downHandler = useCallback(() => {
      setSelectedIndex((prev) => prev + 1);
    }, []);

    const enterHandler = useCallback(() => {
      selectItem(selectedIndex);
    }, [selectItem, selectedIndex]);

    useEffect(() => {
      setSelectedIndex(0);
    }, [query]);

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }: { event: KeyboardEvent }) => {
        if (event.key === "ArrowUp") {
          upHandler();
          return true;
        }

        if (event.key === "ArrowDown") {
          downHandler();
          return true;
        }

        if (event.key === "Enter") {
          enterHandler();
          return true;
        }

        return false;
      },
    }));

    if (!query) {
      return (
        <div className="bg-popover border rounded-lg shadow-lg p-3 w-80">
          <p className="text-sm text-muted-foreground">
            Type a Bible reference (e.g., @John 3:16)
          </p>
        </div>
      );
    }

    if (!usfmRef) {
      return (
        <div className="bg-popover border rounded-lg shadow-lg p-3 w-80">
          <p className="text-sm text-muted-foreground">
            &quot;{query}&quot; - Invalid format. Try &quot;Book Chapter:Verse&quot;
          </p>
        </div>
      );
    }

    return (
      <div className="bg-popover border rounded-lg shadow-lg w-96 overflow-hidden">
        <div className="p-2 border-b bg-muted/30">
          <div className="flex items-center gap-2 text-sm font-medium">
            <BookOpen className="h-4 w-4 text-primary" />
            {humanRef}
          </div>
        </div>
        <ScrollArea className="max-h-48">
          <div className="p-3">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading verse...
              </div>
            ) : error ? (
              <p className="text-sm text-muted-foreground">
                {error}
              </p>
            ) : passage?.content ? (
              <button
                className={`w-full text-left p-2 rounded-md transition-colors ${
                  selectedIndex === 0 ? "bg-accent" : "hover:bg-accent/50"
                }`}
                onClick={() => selectItem(0)}
              >
                <span className="text-sm leading-relaxed line-clamp-3">
                  {passage.content}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  Press Enter to insert
                </p>
              </button>
            ) : (
              <p className="text-sm text-muted-foreground">No verse found</p>
            )}
          </div>
        </ScrollArea>
      </div>
    );
  }
);

BibleMentionList.displayName = "BibleMentionList";
