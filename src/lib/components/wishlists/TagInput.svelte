<script lang="ts">
    import { getFormatter } from "$lib/i18n";
    import { MAX_TAG_LENGTH, MAX_TAGS_PER_ITEM, normalizeTagName, uniqueTagNames } from "$lib/tags";

    interface Props {
        tags: string[];
        suggestions?: string[];
    }

    // Skeleton's TagsInput is not used because it clears the field a frame after adding a tag, losing fast typing
    let { tags = $bindable(), suggestions = [] }: Props = $props();
    const t = getFormatter();
    const id = $props.id();

    const maxSuggestions = 12;
    let inputValue = $state("");

    let shownSuggestions = $derived.by(() => {
        if (tags.length >= MAX_TAGS_PER_ITEM) return [];
        const used = new Set(tags.map(normalizeTagName));
        const typed = normalizeTagName(inputValue);
        return suggestions
            .filter((name) => !used.has(normalizeTagName(name)) && normalizeTagName(name).includes(typed))
            .slice(0, maxSuggestions);
    });

    const addTags = (names: string[], remainingInput = "") => {
        tags = uniqueTagNames([...tags, ...names.map((name) => name.trim().slice(0, MAX_TAG_LENGTH))]).slice(
            0,
            MAX_TAGS_PER_ITEM
        );
        inputValue = remainingInput;
    };

    const handleInput = () => {
        // Commas finish a tag, whether typed or pasted
        const names = inputValue.split(",");
        if (names.length > 1) addTags(names.slice(0, -1), names.at(-1));
    };

    const handleKeydown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || e.isComposing) return;
        e.preventDefault(); // don't submit the form
        addTags([inputValue]);
    };
</script>

<div class="label">
    <label for={id}>{$t("wishes.tags")}</label>
    <div class="input flex h-auto flex-wrap items-center gap-2 p-2">
        {#each tags as tag (tag)}
            <span class="chip preset-filled-primary-500 max-w-full">
                <span class="truncate">{tag}</span>
                <button
                    class="flex"
                    aria-label={$t("wishes.remove-tag", { values: { tag } })}
                    onclick={() => (tags = tags.filter((name) => name !== tag))}
                    type="button"
                >
                    <iconify-icon icon="ion:close"></iconify-icon>
                </button>
            </span>
        {/each}
        {#if tags.length < MAX_TAGS_PER_ITEM}
            <input
                {id}
                class="min-w-24 flex-1 border-none bg-transparent p-0 focus:ring-0"
                autocomplete="off"
                enterkeyhint="done"
                onblur={() => addTags([inputValue])}
                oninput={handleInput}
                onkeydown={handleKeydown}
                type="text"
                bind:value={inputValue}
            />
        {/if}
    </div>
    <span class="subtext">{$t("wishes.tags-description")}</span>

    {#if shownSuggestions.length > 0}
        <div class="flex flex-wrap gap-2 pt-1" data-testid="tag-suggestions">
            {#each shownSuggestions as name (name)}
                <!-- Preventing mousedown keeps the focus in the field, so the partly typed tag isn't added on blur -->
                <button
                    class="chip preset-tonal max-w-full"
                    aria-label={$t("wishes.add-tag", { values: { tag: name } })}
                    onclick={() => addTags([name])}
                    onmousedown={(e) => e.preventDefault()}
                    type="button"
                >
                    <iconify-icon icon="ion:add"></iconify-icon>
                    <span class="truncate">{name}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>

{#each tags as tag (tag)}
    <input name="tags" type="hidden" value={tag} />
{/each}
