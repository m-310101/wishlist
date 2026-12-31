import type { TagDTO } from "$lib/dtos/item-dto";

export const MAX_TAG_LENGTH = 50;
export const MAX_TAGS_PER_ITEM = 20;
export const TAG_SEARCH_PARAM = "tags";

interface TaggedItem {
    name: string;
    tags: TagDTO[];
    brand: string | null;
}

export const cleanTagName = (name: string) => name.normalize("NFC").replace(/\s+/g, " ").trim();

/** Tags that only differ by case or spacing are the same tag */
export const normalizeTagName = (name: string) => cleanTagName(name).toLowerCase();

/** Cleans the names, dropping empty ones and all but the first spelling of each tag */
export const uniqueTagNames = (names: string[]) => {
    const unique = new Map<string, string>();
    for (const name of names) {
        const normalized = normalizeTagName(name);
        if (normalized && !unique.has(normalized)) {
            unique.set(normalized, cleanTagName(name));
        }
    }
    return [...unique.values()];
};

/** All distinct tags used by the items, sorted by name */
export const collectTags = (items: TaggedItem[], locale?: string) => {
    const tags = new Map(items.flatMap((item) => item.tags).map((tag) => [tag.id, tag]));
    return [...tags.values()].toSorted((a, b) => a.name.localeCompare(b.name, locale));
};

/** Tag IDs selected in the URL, ignoring any that are not available. BaseChip encodes the value a second time. */
export const getSelectedTagIds = (searchParams: URLSearchParams, availableTags: TagDTO[]) => {
    const selected = decodeURIComponent(searchParams.get(TAG_SEARCH_PARAM) ?? "").split(",");
    return availableTags.map(({ id }) => id).filter((id) => selected.includes(id));
};

const toSearchText = (text: string) =>
    text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();

/** Keeps items with any of the tags whose name, brand or tags contain every word of the search */
export const filterItems = <T extends TaggedItem>(items: T[], tagIds: string[], search: string) => {
    const words = toSearchText(search).split(/\s+/).filter(Boolean);
    if (tagIds.length === 0 && words.length === 0) return items;

    return items.filter((item) => {
        if (tagIds.length > 0 && !item.tags.some(({ id }) => tagIds.includes(id))) return false;
        const text = toSearchText([item.name, item.brand ?? "", ...item.tags.map(({ name }) => name)].join("\n"));
        return words.every((word) => text.includes(word));
    });
};
