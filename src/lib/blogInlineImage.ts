import { upload } from "@vercel/blob/client";

const INLINE_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function uploadBlogInlineImage(file: File): Promise<string> {
  if (!INLINE_IMAGE_TYPES.has(file.type)) {
    throw new Error("Escolha uma imagem JPEG, PNG ou WEBP.");
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const blob = await upload(`blog/inline/${Date.now()}-${safeFileName}`, file, {
    access: "public",
    clientPayload: JSON.stringify({ access: "public" }),
    handleUploadUrl: "/api/upload",
  });

  return blob.url;
}

export function insertBlogInlineImage(
  editor: HTMLDivElement,
  savedRange: Range | null,
  imageUrl: string,
  altText: string,
) {
  editor.focus();

  const selection = window.getSelection();
  if (!selection) throw new Error("Não foi possível acessar a seleção do editor.");

  const range = savedRange && editor.contains(savedRange.commonAncestorContainer)
    ? savedRange
    : document.createRange();

  if (range !== savedRange) {
    range.selectNodeContents(editor);
    range.collapse(false);
  }

  selection.removeAllRanges();
  selection.addRange(range);

  const image = document.createElement("img");
  image.src = imageUrl;
  image.alt = altText;
  range.deleteContents();
  range.insertNode(image);
  range.setStartAfter(image);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  editor.dispatchEvent(new Event("input", { bubbles: true }));
}

export function getBlogEditorSelection(editor: HTMLDivElement): Range | null {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;

  const range = selection.getRangeAt(0);
  return editor.contains(range.commonAncestorContainer) ? range.cloneRange() : null;
}
