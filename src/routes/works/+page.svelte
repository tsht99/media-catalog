<script lang="ts">
  import { Alert, Search, Select } from 'flowbite-svelte';
  import { CogOutline, PlusOutline } from 'flowbite-svelte-icons';
  import { SvelteURLSearchParams } from 'svelte/reactivity';

  import {
    listTagsByWorkCount,
    type RatingFilter,
    searchWorks,
  } from '#lib/data/search.js';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const tags = $derived(listTagsByWorkCount(data.works));

  const ratingItems: { value: RatingFilter; name: string }[] = [
    { value: 'all', name: 'すべて' },
    { value: 3, name: '★★★' },
    { value: 2, name: '★★' },
    { value: 1, name: '★' },
    { value: 'unrated', name: '未評価' },
  ];

  const filterParams = new SvelteURLSearchParams(location.hash.slice(1));
  const query = $derived(filterParams.get('q') ?? '');
  const tag = $derived(filterParams.get('tag') ?? '');
  const ratingFilter = $derived(
    ratingItems.find(
      ({ value }) => String(value) === filterParams.get('rating'),
    )?.value ?? 'all',
  );
  const filteredWorks = $derived(
    searchWorks(data.works, query, tag, ratingFilter),
  );

  function updateFilter(key: 'q' | 'tag' | 'rating', value: string | number) {
    if (value === '') filterParams.delete(key);
    else filterParams.set(key, String(value));
    const path = filterParams.size
      ? resolve(`/works#${filterParams}`)
      : resolve('/works');
    void goto(path, { replace: true, reset: false });
  }
</script>

<div class="mb-2 flex items-center gap-2">
  <Search
    bind:value={() => query, (value) => updateFilter('q', value)}
    size="md"
    placeholder="タイトル・メモを検索"
    class="min-w-0 flex-1"
    classes={{ input: 'h-11' }}
  />
  <a
    href={resolve('/works/new')}
    class="flex h-11 w-11 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
  >
    <PlusOutline class="h-6 w-6" />
  </a>
  <a
    href={resolve('/settings')}
    class="flex h-11 w-11 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
  >
    <CogOutline class="h-6 w-6" />
  </a>
</div>

<div class="mb-4 flex gap-2">
  <Select
    placeholder=""
    bind:value={() => tag, (value) => updateFilter('tag', value)}
    class="min-w-0 flex-1"
    classes={{ select: 'h-11 truncate' }}
  >
    <option value="">すべてのタグ</option>
    {#if tag && !tags.includes(tag)}
      <option value={tag}>{tag}</option>
    {/if}
    {#each tags as name (name)}
      <option value={name}>{name}</option>
    {/each}
  </Select>
  <Select
    items={ratingItems}
    bind:value={
      () => ratingFilter,
      (rating) => updateFilter('rating', rating === 'all' ? '' : rating)
    }
    class="w-28 shrink-0"
    classes={{ select: 'h-11' }}
  />
</div>

{#if filteredWorks.length === 0}
  <Alert color="gray">
    {query.trim() === '' && tag === '' && ratingFilter === 'all'
      ? 'まだ作品が登録されていません。'
      : '検索結果がありません。'}
  </Alert>
{:else}
  <ul class="divide-y divide-gray-200">
    {#each filteredWorks as work (work.id)}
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
