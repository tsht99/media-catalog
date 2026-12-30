<script lang="ts">
  import { createForm } from '@tanstack/svelte-form';
  import {
    Alert,
    Button,
    Helper,
    Input,
    Label,
    Textarea,
  } from 'flowbite-svelte';
  import { untrack } from 'svelte';

  import {
    titleInputSchema,
    type WorkInput,
    workInputSchema,
  } from '#lib/data/schema.js';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { workErrorMessage } from './work-error-message.js';

  interface Props {
    initial?: WorkInput;
    onSave: (input: WorkInput) => Promise<{ id: string }>;
  }

  let { initial, onSave }: Props = $props();
  const initialValues: WorkInput = untrack(() => ({
    title: initial?.title ?? '',
    tags: initial?.tags ?? [],
    rating: initial?.rating,
    memo: initial?.memo,
  }));

  let tagText = $state(initialValues.tags.join('\n'));
  let formError = $state('');

  const form = createForm(() => ({
    defaultValues: initialValues,
    validators: { onSubmit: workInputSchema },
    onSubmit: async ({ value }) => {
      let saved: { id: string } | undefined;
      try {
        saved = await onSave(value);
        await goto(resolve('/works/[id]', { id: saved.id }), { replace: true });
      } catch (error) {
        formError = workErrorMessage('保存', error, saved !== undefined);
      }
    },
  }));

  const isSubmitting = form.useSelector((state) => state.isSubmitting);

  const ratingOptions: { value: number | undefined; label: string }[] = [
    { value: undefined, label: '未評価' },
    { value: 1, label: '★' },
    { value: 2, label: '★★' },
    { value: 3, label: '★★★' },
  ];

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isSubmitting.current) return;
    form.setFieldValue('tags', tagText.split('\n'));
    formError = '';
    void form.handleSubmit();
  }
</script>

<form novalidate onsubmit={handleSubmit} class="space-y-4">
  {#if formError}
    <Alert color="red">{formError}</Alert>
  {/if}

  <form.Field name="title" validators={{ onChange: titleInputSchema }}>
    {#snippet children(field)}
      <div>
        <Label for="title" class="mb-2">
          タイトル<span class="ml-1 text-red-700">*</span>
        </Label>
        <Input
          id="title"
          bind:value={
            () => field.state.value,
            (value: string) => field.handleChange(value)
          }
          required
        />
        {#if field.state.meta.errors[0]?.message}
          <Helper color="red" class="mt-1">
            {field.state.meta.errors[0].message}
          </Helper>
        {/if}
      </div>
    {/snippet}
  </form.Field>

  <div>
    <Label for="tag-input" class="mb-2">タグ</Label>
    <Textarea
      id="tag-input"
      rows={3}
      placeholder="1行に1つずつ入力"
      bind:value={tagText}
    />
  </div>

  <form.Field name="rating">
    {#snippet children(field)}
      <fieldset>
        <legend class="mb-2 text-sm font-medium text-gray-900">評価</legend>
        <div class="grid grid-cols-4 gap-2">
          {#each ratingOptions as option (option.label)}
            <label
              class="cursor-pointer rounded-lg border px-1 py-2 text-center {field
                .state.value === option.value
                ? 'border-primary-600 bg-primary-50 font-bold text-primary-700'
                : 'border-gray-300 text-gray-600'}"
            >
              <input
                type="radio"
                name="rating"
                value={option.value}
                checked={field.state.value === option.value}
                onchange={() => field.handleChange(option.value)}
                class="sr-only"
              />
              {option.label}
            </label>
          {/each}
        </div>
      </fieldset>
    {/snippet}
  </form.Field>

  <form.Field name="memo">
    {#snippet children(field)}
      <div>
        <Label for="memo" class="mb-2">メモ</Label>
        <Textarea
          id="memo"
          rows={4}
          class="w-full"
          bind:value={
            () => field.state.value ?? '',
            (value: string) => field.handleChange(value)
          }
        />
      </div>
    {/snippet}
  </form.Field>

  <div class="pt-2">
    <Button type="submit" class="h-12 w-full" disabled={isSubmitting.current}>
      保存
    </Button>
  </div>
</form>
