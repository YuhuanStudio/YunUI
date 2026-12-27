"use client";

// Apart from the editor, which a chat fetches: the pencil stands in every row that can be edited.
import * as React from "react";
import { Pencil } from "lucide-react";
import { IconAction } from "../primitives/parts";

/** The pencil under a sent message that opens its editor. */
export function MessageEditButton({ label = "Edit message", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label?: string }) {
  return (
    <IconAction label={label} data-yunui="message-edit-button" {...props}>
      <Pencil aria-hidden />
    </IconAction>
  );
}
