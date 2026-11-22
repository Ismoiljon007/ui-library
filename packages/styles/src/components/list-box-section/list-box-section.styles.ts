/* Modified by heroui-vue: tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge). */
import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const listboxSectionVariants = tv({
  base: "list-box-section",
});

export type ListBoxSectionVariants = VariantProps<typeof listboxSectionVariants>;
