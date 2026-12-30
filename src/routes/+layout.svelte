<script lang="ts">
  import '../app.css';

  let { children } = $props();
</script>

<main class="mx-auto max-w-3xl px-4 py-6">
  {@render children()}
</main>
