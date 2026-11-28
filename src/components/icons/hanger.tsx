import { createLucideIcon } from "lucide-react";

/**
 * A coat hanger for the closet, drawn on lucide's 24px grid with its stroke and round caps so it sits
 * with the other icons. Lucide has no hanger of its own.
 */
export const Hanger = createLucideIcon("hanger", [
  // The hook, curling over the top and down into the neck.
  ["path", { d: "M9.5 5.5a2.5 2.5 0 1 1 2.5 2.5v1.75", key: "hook" }],
  // The shoulders and bar, with softened corners.
  ["path", { d: "M12 9.75 2.95 16.9a1.6 1.6 0 0 0 .95 2.85h16.2a1.6 1.6 0 0 0 .95-2.85Z", key: "body" }],
]);
