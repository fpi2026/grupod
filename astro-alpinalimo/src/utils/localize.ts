/**
 * Applies a translation on top of the base (Spanish) content.
 *
 * The translation file only holds texts. Prices, photo paths, coordinates and
 * the rest of the shared data stay in the base file, so they are edited once.
 */

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function merge(base: unknown, overlay: unknown, path: string): unknown {
    if (Array.isArray(base)) {
        // Why: lists are matched by position, so a missing item would shift every translation after it.
        if (!Array.isArray(overlay) || overlay.length !== base.length) {
            throw new Error(`Translation "${path}" must be a list with ${base.length} items.`);
        }
        return base.map((item, index) => merge(item, overlay[index], `${path}[${index}]`));
    }

    if (isObject(base)) {
        if (!isObject(overlay)) throw new Error(`Translation "${path}" must be an object.`);
        if ('id' in overlay && overlay.id !== base.id) {
            throw new Error(`Translation "${path}" has id "${overlay.id}" but the base content has "${base.id}".`);
        }
        for (const key of Object.keys(overlay)) {
            if (!(key in base)) throw new Error(`Translation "${path}.${key}" does not exist in the base content.`);
        }
        return Object.fromEntries(
            Object.entries(base).map(([key, value]) => [
                key,
                key in overlay ? merge(value, overlay[key], `${path}.${key}`) : value,
            ]),
        );
    }

    if (typeof overlay !== typeof base) {
        throw new Error(`Translation "${path}" must be of type ${typeof base}.`);
    }
    return overlay;
}

/** Returns a new object: the base content with the translated texts on top. */
export function localize<T>(base: T, overlay: unknown): unknown {
    return merge(base, overlay, 'content');
}