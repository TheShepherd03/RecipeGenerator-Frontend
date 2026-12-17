import { ImageLoaderConfig } from '@angular/common';

/** Recipe photos on TheMealDB; their URLs accept /small, /medium, /large. */
const MEAL_IMAGE = /^https:\/\/www\.themealdb\.com\/images\/media\/meals\/[^/]+\.(?:jpe?g|png)$/i;

/**
 * NgOptimizedImage loader for TheMealDB. Recipe photos are 700px squares
 * with smaller renditions at /small (250px), /medium (350px) and
 * /large (500px), so the browser can pick the lightest one from the srcset.
 * Any other image is used as is.
 */
export function mealDbImageLoader({ src, width }: ImageLoaderConfig): string {
  if (!width || !MEAL_IMAGE.test(src)) {
    return src;
  }
  if (width <= 250) {
    return `${src}/small`;
  }
  if (width <= 350) {
    return `${src}/medium`;
  }
  if (width <= 500) {
    return `${src}/large`;
  }
  return src;
}
