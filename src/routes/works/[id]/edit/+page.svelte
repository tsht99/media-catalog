<script lang="ts">
  import WorkForm from '#lib/components/WorkForm.svelte';
  import WorkListLink from '#lib/components/WorkListLink.svelte';
  import { updateWork } from '#lib/data/works.js';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="mb-4 flex items-center gap-2">
  <WorkListLink />
  <h1 class="text-lg font-bold">編集</h1>
</div>

{#key data.work.id}
  <WorkForm
    initial={data.work}
    onSave={(input) => updateWork(data.work.id, input)}
  />
{/key}
