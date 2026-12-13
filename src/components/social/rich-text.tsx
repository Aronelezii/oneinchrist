import { Link } from "@/i18n/navigation";
import { hashtagPath } from "@/lib/site";
import { tokenize } from "@/lib/social/tokenize";
import { cn } from "@/lib/utils";

/**
 * Renders member-written text safely: React escapes everything, and only two
 * things become links — #hashtags (internal) and http(s) URLs (external,
 * marked nofollow/ugc). No HTML from users is ever interpreted.
 */
function displayUrl(url: string) {
  const short = url.replace(/^https?:\/\/(www\.)?/, "");
  return short.length > 48 ? `${short.slice(0, 45)}…` : short;
}

export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn("break-words whitespace-pre-line", className)}>
      {tokenize(text).map((token, i) => {
        if (token.kind === "tag") {
          return (
            <Link
              key={i}
              href={hashtagPath(token.value.toLowerCase())}
              className="font-medium text-blue underline-offset-2 hover:underline"
            >
              #{token.value}
            </Link>
          );
        }
        if (token.kind === "url") {
          return (
            <a
              key={i}
              href={token.value}
              target="_blank"
              rel="nofollow ugc noopener noreferrer"
              className="font-medium text-blue underline underline-offset-2 hover:text-navy"
            >
              {displayUrl(token.value)}
            </a>
          );
        }
        return <span key={i}>{token.value}</span>;
      })}
    </p>
  );
}
