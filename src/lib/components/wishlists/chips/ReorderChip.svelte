<script lang="ts">
    import { getFormatter } from "$lib/i18n";

    interface Props {
        reordering: boolean;
        disabled?: boolean;
        onFinalize: VoidFunction;
    }

    let { reordering = $bindable(), disabled = false, onFinalize }: Props = $props();
    const t = getFormatter();
</script>

<div>
    {#if reordering}
        <button class="preset-tonal-secondary border-secondary-500 chip border" onclick={onFinalize}>
            <iconify-icon icon="ion:checkmark"></iconify-icon>
            <span>{$t("wishes.finish")}</span>
        </button>
    {:else}
        <button
            class="preset-filled-primary-500 chip"
            {disabled}
            onclick={() => (reordering = true)}
            title={disabled ? $t("wishes.reorder-disabled") : undefined}
        >
            <iconify-icon icon="ion:reorder-four"></iconify-icon>
            <span>{$t("wishes.reorder")}</span>
        </button>
    {/if}
</div>
