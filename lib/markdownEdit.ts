// Text edits for the update editor's Markdown box.

const PLACEHOLDER = "Describe the photo";

// Inserts a Markdown image at the cursor (replacing any selected text), on
// its own paragraph so it renders as a block. Returns the new text and the
// range to select: the placeholder description, ready to type over.
export function insertPhoto(
  text: string,
  start: number,
  end: number,
  url: string,
): { text: string; selectStart: number; selectEnd: number } {
  const before = text.slice(0, start);
  const after = text.slice(end);

  // A blank line before and after separates the image from the paragraphs
  // around it; skip what's already there.
  const lead = before === "" || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
  const trail = after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";

  const image = `![${PLACEHOLDER}](${url})`;
  const selectStart = before.length + lead.length + 2; // past "!["
  return {
    text: before + lead + image + trail + after,
    selectStart,
    selectEnd: selectStart + PLACEHOLDER.length,
  };
}
