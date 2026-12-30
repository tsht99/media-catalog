<script lang="ts">
  import WorkListLink from '#lib/components/WorkListLink.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const work = $derived(data.work);
</script>

<div class="mb-4 flex items-center gap-2">
  <WorkListLink />
  <h1 class="flex-1 text-lg font-bold">詳細</h1>
</div>

<div class="mb-6">
  {#if work.rating}
    <div>
      <span class="text-xl text-[#d4a017]">{'★'.repeat(work.rating)}</span>
    </div>
  {/if}
  <h2 class="{work.rating ? 'mt-1 ' : ''}text-2xl font-bold break-words">
    {work.title}
  </h2>
  {#if work.tags.length}
    <p class="mt-3 mb-2 text-sm font-medium text-gray-900">タグ</p>
    <div class="flex flex-wrap gap-2">
      {#each work.tags as tag (tag)}
        <span class="rounded-full bg-gray-100 px-3 py-1 text-sm break-all">
          {tag}
        </span>
      {/each}
    </div>
  {/if}
  {#if work.memo}
    <div class="mt-6">
      <p class="mb-2 text-sm font-medium text-gray-900">メモ</p>
      <p class="break-words whitespace-pre-wrap">{work.memo}</p>
    </div>
  {/if}
</div>
