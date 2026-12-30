<script lang="ts">
  import { HomeOutline } from 'flowbite-svelte-icons';

  import { resolve } from '$app/paths';
</script>

<a
  href={resolve('/works')}
  class="flex h-11 w-11 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
>
  <HomeOutline class="h-6 w-6" />
</a>
