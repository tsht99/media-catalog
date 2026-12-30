<script lang="ts">
  import WorkForm from '#lib/components/WorkForm.svelte';
  import WorkListLink from '#lib/components/WorkListLink.svelte';
  import { createWork } from '#lib/data/works.js';
</script>

<div class="mb-4 flex items-center gap-2">
  <WorkListLink />
  <h1 class="text-lg font-bold">新規登録</h1>
</div>

<WorkForm onSave={createWork} />
