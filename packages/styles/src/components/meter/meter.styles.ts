/* Modified by heroui-vue: tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge). */
import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const meterVariants = tv({
  defaultVariants: {
    color: "accent",
    size: "md",
  },
  slots: {
    base: "meter",
    fill: "meter__fill",
    output: "meter__output",
    track: "meter__track",
  },
  variants: {
    color: {
      accent: {
        base: "meter--accent",
      },
      danger: {
        base: "meter--danger",
      },
      default: {
        base: "meter--default",
      },
      success: {
        base: "meter--success",
      },
      warning: {
        base: "meter--warning",
      },
    },
    size: {
      lg: {
        base: "meter--lg",
      },
      md: {
        base: "meter--md",
      },
      sm: {
        base: "meter--sm",
      },
    },
  },
});

export type MeterVariants = VariantProps<typeof meterVariants>;
