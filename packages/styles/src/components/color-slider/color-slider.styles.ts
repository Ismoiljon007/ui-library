/* Modified by heroui-vue: tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge). */
import type {VariantProps} from "tailwind-variants/lite";

import {tv} from "tailwind-variants/lite";

export const colorSliderVariants = tv({
  slots: {
    base: "color-slider",
    output: "color-slider__output",
    thumb: "color-slider__thumb",
    track: "color-slider__track",
  },
});

export type ColorSliderVariants = VariantProps<typeof colorSliderVariants>;
