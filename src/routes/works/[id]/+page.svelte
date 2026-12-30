<script lang="ts">
  import { Alert } from 'flowbite-svelte';
  import { PenOutline, TrashBinOutline } from 'flowbite-svelte-icons';

  import { workErrorMessage } from '#lib/components/work-error-message.js';
  import WorkListLink from '#lib/components/WorkListLink.svelte';
  import { deleteWork } from '#lib/data/works.js';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const work = $derived(data.work);

  let isDeleting = $state(false);
  let deleteErrorMessage = $state('');

  async function handleDelete() {
    if (isDeleting) return;
    if (!confirm('この作品を削除しますか？')) return;
    isDeleting = true;
    deleteErrorMessage = '';
    let deleted = false;
    try {
      await deleteWork(work.id);
      deleted = true;
      await goto(resolve('/works'), { replace: true });
    } catch (error) {
      deleteErrorMessage = workErrorMessage('削除', error, deleted);
    } finally {
      isDeleting = false;
    }
  }
</script>

<div class="mb-4 flex items-center gap-2">
  <WorkListLink />
  <h1 class="flex-1 text-lg font-bold">詳細</h1>
  <div class="flex items-center gap-1">
    <a
      href={resolve('/works/[id]/edit', { id: work.id })}
      class="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
    >
      <PenOutline class="h-5 w-5" />
    </a>
    <button
      type="button"
      class="ml-2 flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50"
      disabled={isDeleting}
      onclick={handleDelete}
    >
      <TrashBinOutline class="h-5 w-5" />
    </button>
  </div>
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

{#if deleteErrorMessage}
  <Alert color="red" class="mb-4">{deleteErrorMessage}</Alert>
{/if}
