<script lang="ts">
  import { Alert } from 'flowbite-svelte';
  import { PlusOutline } from 'flowbite-svelte-icons';

  import { resolve } from '$app/paths';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="mb-2 flex items-center gap-2">
  <h1 class="flex-1 text-lg font-bold">作品一覧</h1>
  <a
    href={resolve('/works/new')}
    class="flex h-11 w-11 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
  >
    <PlusOutline class="h-6 w-6" />
  </a>
</div>

{#if data.works.length === 0}
  <Alert color="gray">まだ作品が登録されていません。</Alert>
{:else}
  <ul class="divide-y divide-gray-200">
    {#each data.works as work (work.id)}
      <li class="flex items-center gap-1">
        <a
          href={resolve('/works/[id]', { id: work.id })}
          class="flex min-w-0 flex-1 items-center gap-3 py-3"
        >
          <span class="min-w-0 flex-1 truncate">{work.title}</span>
          {#if work.rating}
            <span class="shrink-0 text-sm text-[#d4a017]">
              {'★'.repeat(work.rating)}
            </span>
          {/if}
        </a>
      </li>
    {/each}
  </ul>
{/if}
