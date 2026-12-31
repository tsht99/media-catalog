<script lang="ts">
  import { Toast, ToastContainer } from 'flowbite-svelte';
  import { onDestroy } from 'svelte';

  import WorkListLink from '#lib/components/WorkListLink.svelte';
  import { exportBackup, prepareBackupRestore } from '#lib/data/backup.js';
  import { BackupFormatError } from '#lib/data/schema.js';

  let isBackupOperationRunning = $state(false);
  let notice = $state<{ kind: 'success' | 'error'; text: string } | undefined>(
    undefined,
  );
  let fileInput: HTMLInputElement | undefined = $state();

  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  function showNotice(kind: 'success' | 'error', text: string) {
    notice = { kind, text };
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => (notice = undefined), 4000);
  }

  onDestroy(() => clearTimeout(noticeTimer));

  function backupFileName(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    return `media-catalog-backup-${stamp}.json`;
  }

  async function runBackupOperation(
    action: () => Promise<void>,
    onError: (error: unknown) => string,
  ) {
    if (isBackupOperationRunning) return;
    notice = undefined;
    isBackupOperationRunning = true;
    try {
      await action();
    } catch (error) {
      showNotice('error', onError(error));
    } finally {
      isBackupOperationRunning = false;
    }
  }

  function handleExport() {
    return runBackupOperation(
      async () => {
        const text = await exportBackup();
        const url = URL.createObjectURL(
          new Blob([text], { type: 'application/json' }),
        );
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = backupFileName();
        anchor.click();
        // NOTE: Safari ではクリック直後に URL を解放すると、Blob の取得が間に合わないことがある
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        showNotice('success', 'バックアップファイルを作成しました。');
      },
      () => 'バックアップに失敗しました。既存のデータは変更されていません。',
    );
  }

  async function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    await runBackupOperation(
      async () => {
        const restore = prepareBackupRestore(await file.text());
        if (
          !confirm('既存の作品データがすべて置換されます。復元を続けますか？')
        )
          return;
        await restore();
        showNotice('success', '復元しました。');
      },
      (error) =>
        error instanceof BackupFormatError
          ? `${error.message}。既存のデータは保持されています。`
          : '復元に失敗しました。既存のデータは保持されています。',
    );
  }
</script>

<div class="mb-6 flex items-center gap-2">
  <WorkListLink />
  <h1 class="text-lg font-bold">設定</h1>
</div>

<h2 class="mb-2 text-sm font-medium text-gray-500">データ管理</h2>
<div class="divide-y divide-gray-200 rounded-lg border border-gray-200">
  <button
    type="button"
    disabled={isBackupOperationRunning}
    class="flex h-12 w-full items-center px-4 text-left hover:bg-gray-50 disabled:opacity-50"
    onclick={handleExport}
  >
    バックアップ
  </button>
  <button
    type="button"
    disabled={isBackupOperationRunning}
    class="flex h-12 w-full items-center px-4 text-left hover:bg-gray-50 disabled:opacity-50"
    onclick={() => fileInput?.click()}
  >
    復元
  </button>
</div>
<input
  bind:this={fileInput}
  type="file"
  accept="application/json,.json"
  class="hidden"
  onchange={handleFileChange}
/>

{#if notice}
  <ToastContainer>
    <Toast
      dismissable={false}
      class={notice.kind === 'success'
        ? 'bg-green-100 text-green-800'
        : 'bg-red-100 text-red-800'}
    >
      {notice.text}
    </Toast>
  </ToastContainer>
{/if}
