import path from "node:path";
import { Font } from "@react-pdf/renderer";

let registered = false;

// Source Serif 4 (SIL Open Font License) is bundled locally under public/fonts
// instead of fetched from a versioned Google Fonts CDN URL. Those gstatic URLs
// rotate (v8 -> v14 ...) and 404 once Google bumps the version, which would fail
// every PDF render at runtime. A local file path removes the network dependency
// entirely and is reliably included in the Vercel deployment bundle.
const FONT_DIR = path.join(process.cwd(), "public", "fonts");

export function registerFonts() {
  if (registered) return;
  registered = true;

  Font.register({
    family: "SourceSerif4",
    fonts: [
      {
        src: path.join(FONT_DIR, "SourceSerif4-Regular.ttf"),
        fontWeight: 400,
        fontStyle: "normal",
      },
      {
        src: path.join(FONT_DIR, "SourceSerif4-Italic.ttf"),
        fontWeight: 400,
        fontStyle: "italic",
      },
      {
        src: path.join(FONT_DIR, "SourceSerif4-SemiBold.ttf"),
        fontWeight: 600,
        fontStyle: "normal",
      },
    ],
  });

  // Disable automatic hyphenation: keep words intact in the one-page layout.
  Font.registerHyphenationCallback((word: string) => [word]);
}
