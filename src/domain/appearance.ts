import { z } from "zod";

/** Device-level choice, never part of a `Hunt`. A missing or unknown value means "system". */
export const appearanceSchema = z.enum(["system", "light", "dark"]).catch("system");

export type Appearance = z.infer<typeof appearanceSchema>;

export function resolveMode(
  appearance: Appearance,
  system: string | null | undefined,
): "light" | "dark" {
  if (appearance !== "system") return appearance;
  return system === "dark" ? "dark" : "light";
}
