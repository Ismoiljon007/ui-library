/* Modified by heroui-vue: tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge). */
import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const tagGroupVariants = tv({
  slots: {
    base: "tag-group",
    list: "tag-group__list",
  },
});

export type TagGroupVariants = VariantProps<typeof tagGroupVariants>;
