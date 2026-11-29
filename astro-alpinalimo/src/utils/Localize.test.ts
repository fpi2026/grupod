import { describe, expect, it } from 'vitest';
import bookingJson from '../data/global/booking.json';
import locationJson from '../data/sections/location-section.json';
import restaurantJson from '../data/sections/restaurant-section.json';
import bookingEn from '../data/en/booking.json';
import locationEn from '../data/en/location-section.json';
import restaurantEn from '../data/en/restaurant-section.json';
import { localize } from './localize';

/** Keys whose value is the same in every language. */
const SHARED_KEYS = new Set(['id', 'src', 'beds', 'currency', 'mapsQuery']);

/** Lists every text of the base content that has no entry in the translation. */
function missingTexts(base: unknown, overlay: unknown, path = 'content'): string[] {
    if (typeof base === 'string') return overlay === undefined ? [path] : [];
    if (!base || typeof base !== 'object') return [];
    return Object.entries(base).flatMap(([key, value]) =>
        SHARED_KEYS.has(key)
            ? []
            : missingTexts(value, (overlay as Record<string, unknown> | undefined)?.[key], `${path}.${key}`),
    );
}

describe('localize', () => {
    const base = { title: 'Hola', price: 10, items: [{ id: 'a', name: 'Uno', src: '/a.jpg' }] };

    it('replaces texts and keeps shared data', () => {
        // Arrange
        const overlay = { title: 'Hello', items: [{ id: 'a', name: 'One' }] };

        // Act
        const result = localize(base, overlay);

        // Assert
        expect(result).toEqual({ title: 'Hello', price: 10, items: [{ id: 'a', name: 'One', src: '/a.jpg' }] });
        expect(base.title).toBe('Hola');
    });

    it.each([
        ['an unknown key', { titel: 'Hello' }, /does not exist/],
        ['a list with a different length', { items: [] }, /1 items/],
        ['items in a different order', { items: [{ id: 'b' }] }, /has id "b"/],
        ['a value of another type', { title: 5 }, /type string/],
    ])('rejects %s', (_case, overlay, expected) => {
        // Act
        const act = () => localize(base, overlay);

        // Assert
        expect(act).toThrow(expected);
    });
});

describe('English translations', () => {
    it.each([
        ['location', locationJson, locationEn],
        ['restaurant', restaurantJson, restaurantEn],
        ['booking', bookingJson, bookingEn],
    ])('translate every text of the %s content', (_name, base, overlay) => {
        // Act
        const missing = missingTexts(base, overlay);

        // Assert
        expect(missing).toEqual([]);
        expect(() => localize(base, overlay)).not.toThrow();
    });
});