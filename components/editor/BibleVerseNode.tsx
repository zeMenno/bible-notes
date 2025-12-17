import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { BookOpen } from "lucide-react";
import { useNotesStore } from "@/lib/store/notes-store";

// The React component that renders the verse block
function BibleVerseComponent({
  node,
}: {
  node: { attrs: { reference: string; text: string; humanRef: string } };
}) {
  const { reference, humanRef, text } = node.attrs;
  const setActiveVerseRef = useNotesStore((state) => state.setActiveVerseRef);

  const handleClick = () => {
    setActiveVerseRef(reference);
  };

  return (
    <NodeViewWrapper>
      <div 
        className="bible-verse-block cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all" 
        contentEditable={false}
        onClick={handleClick}
        title="Click to see related verses"
      >
        <span className="verse-reference">
          <BookOpen className="inline-block w-4 h-4 mr-1.5 -mt-0.5" />
          {humanRef}
        </span>
        <span
          className="verse-text"
          dangerouslySetInnerHTML={{ __html: text }}
        />
      </div>
    </NodeViewWrapper>
  );
}

// The TipTap Node extension
export const BibleVerseNode = Node.create({
  name: "bibleVerse",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      reference: {
        default: "",
      },
      text: {
        default: "",
      },
      humanRef: {
        default: "",
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="bible-verse"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-type": "bible-verse" }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(BibleVerseComponent);
  },
});
