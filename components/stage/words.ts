/** What the stage writes itself, in the language of the page: on the drawing, and beside the cut. */
export type Words = Record<
  "name" | "part" | "scale" | "units" | "madeWith" | "version" | "size" | "sheet" | "wall" | "lid",
  string
>;
