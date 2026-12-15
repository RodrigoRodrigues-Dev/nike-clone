<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
import { watch } from 'vue';
import { useFiltersStore } from './stores/filtersStore';
import { useSearchResults } from '~/stores/searchResults';
import { useAsyncData, useRequestFetch } from '#imports';

const filtersStore = useFiltersStore();
const searchResults = useSearchResults();
const requestFetch = useRequestFetch();
const { data } = await useAsyncData('nike-catalog', () =>
  requestFetch('/api/products')
);
watch(
  data,
  (catalog) => {
    if (!catalog) return;
    filtersStore.setProducts(catalog.products);
    searchResults.products = catalog.products;
  },
  { immediate: true }
);
</script>
