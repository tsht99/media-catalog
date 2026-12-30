<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  const heading = $derived(
    page.status === 404 ? 'ページが見つかりません' : 'エラーが発生しました',
  );
  const message = $derived(
    page.error?.message && page.error.message !== 'Not Found'
      ? page.error.message
      : '指定されたページは存在しません。',
  );
</script>

<h1 class="mb-4 text-2xl font-bold">{heading}</h1>
<p class="mb-4">{message}</p>
<a href={resolve('/works')} class="underline">作品一覧へ戻る</a>
