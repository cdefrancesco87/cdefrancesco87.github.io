import { ArticleValidationError, type ArticleImage, type ContentfulLocales } from './article';

/** A plain JSON object. */
export type JsonObject = Readonly<Record<string, unknown>>;

export function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `value` as an object, or a validation error naming `what`. */
export function requireObject(value: unknown, what: string): JsonObject {
  if (!isObject(value)) throw new ArticleValidationError(`${what} is not an object`);
  return value;
}

/** The value of a localized field in `locale`, if any. */
export function localized(fields: JsonObject, name: string, locale: string): unknown {
  const field = fields[name];
  return isObject(field) ? field[locale] : undefined;
}

/** A non-empty string, or undefined. */
export function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

/** The id of a link (`{ sys: { id } }`), if any. */
export function linkId(value: unknown): string | undefined {
  return isObject(value) && isObject(value['sys']) ? text(value['sys']['id']) : undefined;
}

function positiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && value > 0 ? value : undefined;
}

/** Width and height from an asset file's details, when known. */
function imageSize(file: JsonObject): { width?: number; height?: number } {
  const details = isObject(file['details']) ? file['details'] : {};
  const image = isObject(details['image']) ? details['image'] : {};
  return { width: positiveNumber(image['width']), height: positiveNumber(image['height']) };
}

/** An image asset as an {@link ArticleImage}; undefined if it has no file. */
export function readImage(asset: JsonObject, locales: ContentfulLocales): ArticleImage | undefined {
  const fields = requireObject(asset['fields'], 'asset fields');
  const file = localized(fields, 'file', locales.it);
  if (!isObject(file)) return undefined;
  const url = text(file['url']);
  if (!url) return undefined;
  const size = imageSize(file);
  const altIn = (locale: string) =>
    text(localized(fields, 'description', locale)) ?? text(localized(fields, 'title', locale));
  return {
    url: url.startsWith('//') ? `https:${url}` : url,
    ...size,
    alt: { it: altIn(locales.it) ?? '', en: altIn(locales.en) ?? altIn(locales.it) ?? '' },
  };
}
