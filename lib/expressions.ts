export const expressions = [
  { handle: "quiet-defiance", title: "Quiet Defiance", text: "Small marks. A quiet way to stand your ground.", image: "/home/card_mark.webp" },
  { handle: "art-and-soul", title: "Art & Soul", text: "Personal stories told through artwork.", image: "/home/c_thorn.webp" },
  { handle: "no-signal", title: "No Signal", text: "Find your own frequency.", image: "/home/card_rings.webp" },
  { handle: "underground", title: "Underground", text: "Dark artwork. Independent minds.", image: "/home/card_skull.webp" },
] as const;
export const expressionTitle = (handle?: string) => expressions.find((e) => e.handle === handle)?.title ?? "";
