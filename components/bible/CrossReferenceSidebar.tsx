"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { VerseIndex } from "./VerseIndex";
import { RelatedVerses } from "./RelatedVerses";
import { BookOpen, Link2, PanelRightClose, PanelRight } from "lucide-react";

interface CrossReferenceSidebarProps {
  onSelectNote?: (noteId: string) => void;
  onInsertVerse?: (reference: string, text: string, humanRef: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function CrossReferenceSidebar({
  onSelectNote,
  onInsertVerse,
  isCollapsed = false,
  onToggleCollapse,
}: CrossReferenceSidebarProps) {
  const [activeTab, setActiveTab] = useState<"index" | "related">("index");

  if (isCollapsed) {
    return (
      <div className="w-12 border-l bg-card/30 flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onToggleCollapse}
          title="Expand sidebar"
        >
          <PanelRight className="h-4 w-4" />
        </Button>
        <div className="h-px w-6 bg-border my-1" />
        <Button
          variant={activeTab === "index" ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          onClick={() => {
            setActiveTab("index");
            onToggleCollapse?.();
          }}
          title="Verse Index"
        >
          <BookOpen className="h-4 w-4" />
        </Button>
        <Button
          variant={activeTab === "related" ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          onClick={() => {
            setActiveTab("related");
            onToggleCollapse?.();
          }}
          title="Related Verses"
        >
          <Link2 className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-72 border-l bg-card/30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <h2 className="text-sm font-semibold">Cross References</h2>
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
          >
            <PanelRightClose className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "index" | "related")}
        className="flex-1 flex flex-col"
      >
        <TabsList className="grid w-full grid-cols-2 p-1 mx-2 mt-2 h-auto">
          <TabsTrigger value="index" className="gap-1.5 text-xs py-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            Verse Index
          </TabsTrigger>
          <TabsTrigger value="related" className="gap-1.5 text-xs py-1.5">
            <Link2 className="h-3.5 w-3.5" />
            Related
          </TabsTrigger>
        </TabsList>

        <TabsContent value="index" className="flex-1 m-0 overflow-hidden">
          <VerseIndex onSelectNote={onSelectNote} />
        </TabsContent>

        <TabsContent value="related" className="flex-1 m-0 overflow-hidden">
          <RelatedVerses onInsertVerse={onInsertVerse} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

