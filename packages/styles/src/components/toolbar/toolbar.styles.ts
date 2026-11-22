import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

const toolbarVariants = tv({
  base: "toolbar",
  defaultVariants: {
    isAttached: false,
    orientation: "horizontal",
  },
  variants: {
    isAttached: {
      true: "toolbar--attached",
    },
    orientation: {
      horizontal: "toolbar--horizontal",
      vertical: "toolbar--vertical",
    },
  },
});

export {toolbarVariants};
export type ToolbarVariants = VariantProps<typeof toolbarVariants>;
