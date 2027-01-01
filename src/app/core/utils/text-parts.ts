export interface TextPart {
  text: string;
  url: boolean;
}

// splits a text so its links can be shown as links
export function textParts(text: string): TextPart[] {
  return text
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, url: /^https?:\/\//.test(part) }));
}
