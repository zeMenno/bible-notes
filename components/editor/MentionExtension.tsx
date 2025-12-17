"use client";

import { Extension } from "@tiptap/core";
import Suggestion, { SuggestionOptions } from "@tiptap/suggestion";
import { ReactRenderer } from "@tiptap/react";
import tippy, { Instance as TippyInstance } from "tippy.js";
import { BibleMentionList, BibleMentionListRef } from "./BibleMention";

export interface BibleMentionOptions {
  suggestion: Partial<SuggestionOptions>;
}

export const BibleMentionExtension = Extension.create<BibleMentionOptions>({
  name: "bibleMention",

  addOptions() {
    return {
      suggestion: {
        char: "@",
        startOfLine: false,
        allowSpaces: true,
        command: ({ editor, range, props }) => {
          // Delete the mention trigger and query
          editor
            .chain()
            .focus()
            .deleteRange(range)
            .insertContent({
              type: "bibleVerse",
              attrs: {
                reference: props.reference,
                text: props.text,
                humanRef: props.humanRef,
              },
            })
            .run();
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
        render: () => {
          let component: ReactRenderer<BibleMentionListRef>;
          let popup: TippyInstance[];

          return {
            onStart: (props) => {
              component = new ReactRenderer(BibleMentionList, {
                props,
                editor: props.editor,
              });

              if (!props.clientRect) {
                return;
              }

              popup = tippy("body", {
                getReferenceClientRect: props.clientRect as () => DOMRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: "manual",
                placement: "bottom-start",
              });
            },

            onUpdate(props) {
              component.updateProps(props);

              if (!props.clientRect) {
                return;
              }

              popup[0].setProps({
                getReferenceClientRect: props.clientRect as () => DOMRect,
              });
            },

            onKeyDown(props) {
              if (props.event.key === "Escape") {
                popup[0].hide();
                return true;
              }

              return component.ref?.onKeyDown(props) ?? false;
            },

            onExit() {
              popup[0].destroy();
              component.destroy();
            },
          };
        },
      }),
    ];
  },
});

