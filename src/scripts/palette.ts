/** Evening light over the Sound: water stays dark, high ground catches the last of the sun. */

export const DEEP = "#0a2233";

/** One entry per terrain layer, lowest first. `lit` is the side facing the light. */
export const LAYER_COLORS = [
  { shade: "#103549", lit: "#143d53" },
  { shade: "#1b5166", lit: "#226076" },
  { shade: "#2f4f50", lit: "#3a5e5c" },
  { shade: "#46645d", lit: "#55766b" },
  { shade: "#68806f", lit: "#7d9580" },
  { shade: "#9a9f8c", lit: "#b3b39c" },
  { shade: "#d6b6a2", lit: "#ecccb7" },
  { shade: "#f7e1d4", lit: "#fff1e8" },
] as const;
