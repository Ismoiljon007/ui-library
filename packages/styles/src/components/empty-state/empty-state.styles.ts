import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const emptyStateVariants = tv({
  base: "empty-state",
});

export type EmptyStateVariants = VariantProps<typeof emptyStateVariants>;
