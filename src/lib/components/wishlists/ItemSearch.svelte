<script lang="ts">
    import { getFormatter } from "$lib/i18n";

    interface Props {
        search: string;
    }

    let { search = $bindable() }: Props = $props();
    const t = getFormatter();
</script>

<label class="flex flex-col gap-1">
    <span class="text-xs">{$t("wishes.search-wishes")}</span>
    <input class="input w-40 px-2 py-1 text-xs" data-testid="item-search" type="search" bind:value={search} />
</label>
