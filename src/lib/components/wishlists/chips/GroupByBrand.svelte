<script lang="ts">
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import { GROUP_SEARCH_PARAM } from "$lib/brands";
    import { getFormatter } from "$lib/i18n";
    import { SegmentedControl } from "@skeletonlabs/skeleton-svelte";

    interface Props {
        isGrouped: boolean;
    }

    const { isGrouped }: Props = $props();
    const t = getFormatter();

    const options = [
        { value: "none", label: $t("wishes.group-none") },
        { value: "brand", label: $t("wishes.brand") }
    ];

    const setGroup = (value: string | null) => {
        const url = new URL(page.url);
        if (value === "brand") {
            url.searchParams.set(GROUP_SEARCH_PARAM, value);
        } else {
            url.searchParams.delete(GROUP_SEARCH_PARAM);
        }
        goto(url, { replaceState: true, noScroll: true, keepFocus: true });
    };
</script>

<SegmentedControl
    class="z-5 gap-1"
    data-testid="group-by"
    onValueChange={(e) => setGroup(e.value)}
    value={isGrouped ? "brand" : "none"}
>
    <SegmentedControl.Label>
        {#snippet element(props)}
            <span {...props} class="text-xs">{$t("wishes.group-by")}</span>
        {/snippet}
    </SegmentedControl.Label>
    <SegmentedControl.Control class="h-6.5 gap-1 rounded p-0.5">
        <SegmentedControl.Indicator class="preset-filled-primary-500 rounded" />
        {#each options as { value, label } (value)}
            <SegmentedControl.Item {value}>
                <SegmentedControl.ItemText class="text-xs">{label}</SegmentedControl.ItemText>
                <SegmentedControl.ItemHiddenInput />
            </SegmentedControl.Item>
        {/each}
    </SegmentedControl.Control>
</SegmentedControl>
