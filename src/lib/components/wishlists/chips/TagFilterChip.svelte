<script lang="ts">
    import type { TagDTO } from "$lib/dtos/item-dto";
    import { getFormatter } from "$lib/i18n";
    import { TAG_SEARCH_PARAM } from "$lib/tags";
    import BaseChip from "./BaseChip.svelte";

    interface Props {
        tags: TagDTO[];
    }

    const { tags }: Props = $props();
    const t = getFormatter();

    const defaultOption: Option = {
        value: "",
        displayValue: $t("general.all")
    };
    const options: Option[] = $derived([
        defaultOption,
        ...tags.map((tag) => ({ value: tag.id, displayValue: tag.name }))
    ]);
</script>

<BaseChip
    {defaultOption}
    label={$t("wishes.tags")}
    multiselect
    {options}
    prefix="ion:pricetags"
    searchParam={TAG_SEARCH_PARAM}
    testId="tag-filter"
/>
