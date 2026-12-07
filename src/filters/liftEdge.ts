import type { Image } from '../Image.ts';
import { getClamp } from '../utils/clamp.ts';
import { getOutputImage } from '../utils/getOutputImage.ts';
import { round } from '../utils/round.ts';

import type { GaussianBlurOptions } from './gaussianBlur.ts';
import { gaussianBlur } from './gaussianBlur.ts';

/**
 * Options for {@link liftEdge}. The same Gaussian options as
 * {@link gaussianBlur} are used: the sigma and kernel size define the soft
 * edge that has to be lifted.
 */
export type LiftEdgeOptions = GaussianBlurOptions;

/**
 * Lift the soft edges of an image back into sharp relief.
 *
 * The image is first blurred with the existing Gaussian filter. The blurred
 * image estimates the soft edge component, and the high-frequency detail is
 * added back to the original with a factor of one:
 *
 * ```text
 * lifted = original + (original - blurred) = 2 * original - blurred
 * ```
 *
 * The result is rounded and clamped to the bit depth of the image. A new
 * image is returned and the input image is not modified.
 * @param image - Image whose edges have to be lifted.
 * @param options - Gaussian blur options used to estimate the soft edges.
 * @returns The edge-lifted image.
 */
export function liftEdge(image: Image, options: LiftEdgeOptions): Image {
  const blurred = gaussianBlur(image, options);
  const result = getOutputImage(image, options);
  const clamp = getClamp(result);

  for (let index = 0; index < image.size; index++) {
    for (let channel = 0; channel < image.channels; channel++) {
      const originalValue = image.getValueByIndex(index, channel);
      const blurredValue = blurred.getValueByIndex(index, channel);
      const liftedValue = round(
        clamp(originalValue + (originalValue - blurredValue)),
      );
      result.setValueByIndex(index, channel, liftedValue);
    }
  }

  return result;
}
