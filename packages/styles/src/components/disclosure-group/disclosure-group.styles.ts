import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const disclosureGroupVariants = tv({
  defaultVariants: {},
  slots: {
    base: "disclosure-group",
  },
  variants: {},
});

export type DisclosureGroupVariants = VariantProps<typeof disclosureGroupVariants>;
