import { Font } from "@react-pdf/renderer";

let registered = false;

export function registerFonts() {
  if (registered) return;
  registered = true;

  // Source Serif 4 from Google Fonts — used for PDF body and headings
  Font.register({
    family: "SourceSerif4",
    fonts: [
      {
        src: "https://fonts.gstatic.com/s/sourceserif4/v8/vEFy2_tTDB4M7-auWDn0_h26OMIGzA.ttf",
        fontWeight: 400,
        fontStyle: "normal",
      },
      {
        src: "https://fonts.gstatic.com/s/sourceserif4/v8/vEFt2_tTDB4M7-auWDn0_h26OMKG7A2z.ttf",
        fontWeight: 400,
        fontStyle: "italic",
      },
      {
        src: "https://fonts.gstatic.com/s/sourceserif4/v8/vEFy2_tTDB4M7-auWDn0_h26ON4HzA.ttf",
        fontWeight: 600,
        fontStyle: "normal",
      },
    ],
  });

  // Fallback hyphenation
  Font.registerHyphenationCallback((word: string) => [word]);
}
