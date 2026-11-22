/* Modified by heroui-vue: tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge). */
import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const datePickerVariants = tv({
  slots: {
    base: "date-picker",
    popover: "date-picker__popover",
    trigger: "date-picker__trigger",
    triggerIndicator: "date-picker__trigger-indicator",
  },
});

export type DatePickerVariants = VariantProps<typeof datePickerVariants>;
