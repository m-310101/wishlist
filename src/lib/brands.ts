import { normalizeTagName } from "$lib/tags";

export const MAX_BRAND_LENGTH = 100;
export const GROUP_SEARCH_PARAM = "group";

interface BrandGroup<T> {
    key: string;
    name: string | null;
    items: T[];
}

/**
 * Groups items by brand, ignoring case and spacing. Groups are sorted by name with unbranded items last,
 * and items keep their order within a group.
 */
export const groupByBrand = <T extends { brand: string | null }>(items: T[], locale?: string) => {
    const groups = new Map<string, BrandGroup<T>>();
    for (const item of items) {
        const key = normalizeTagName(item.brand ?? "");
        const group = groups.get(key);
        if (group) {
            group.items.push(item);
        } else {
            groups.set(key, { key, name: item.brand, items: [item] });
        }
    }
    return [...groups.values()].toSorted((a, b) => {
        if (a.name === null || b.name === null) return a.name === null ? 1 : -1;
        return a.name.localeCompare(b.name, locale);
    });
};
