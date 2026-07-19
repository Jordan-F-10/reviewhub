import { Platform } from "../lib/types";

// A little pill showing "Google" or "Yelp" with a matching dot color.
// Colors are deliberately muted/desaturated versions of each brand color —
// bright enough to recognize, quiet enough not to fight our own palette.
const PLATFORM_STYLES: Record<Platform, { label: string; dot: string; bg: string; text: string }> = {
  google: { label: "Google", dot: "#4285F4", bg: "#EAF1FD", text: "#1A4C99" },
  yelp: { label: "Yelp", dot: "#D32323", bg: "#FBEAEA", text: "#A31C1C" },
};

export function PlatformBadge({ platform }: { platform: Platform }) {
  const style = PLATFORM_STYLES[platform]; // look up the colors/label for this platform

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ backgroundColor: style.bg, color: style.text }} // inline style since these colors are data-driven, not fixed design tokens
    >
      <span
        className="h-1.5 w-1.5 rounded-full" // small solid dot before the text
        style={{ backgroundColor: style.dot }}
      />
      {style.label}
    </span>
  );
}
