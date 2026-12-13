/**
 * Splits member-written text into plain text, #hashtags and http(s) URLs.
 * Nothing else ever becomes a link.
 */
const pattern = /(^|[^\p{L}\p{N}_&/])#([\p{L}\p{N}_]{1,50})(?![\p{L}\p{N}_])|(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]}])/gu;

export type Token = { kind: "text"; value: string } | { kind: "tag"; value: string } | { kind: "url"; value: string };

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (match[2]) {
      const prefix = match[1] ?? "";
      if (start + prefix.length > last) tokens.push({ kind: "text", value: text.slice(last, start + prefix.length) });
      tokens.push({ kind: "tag", value: match[2] });
    } else if (match[3]) {
      if (start > last) tokens.push({ kind: "text", value: text.slice(last, start) });
      tokens.push({ kind: "url", value: match[3] });
    }
    last = start + match[0].length;
  }
  if (last < text.length) tokens.push({ kind: "text", value: text.slice(last) });
  return tokens;
}
