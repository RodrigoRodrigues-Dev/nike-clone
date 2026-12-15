<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="releases">
    <UiResultsHeader />
    <p class="releases__demo-notice">
      Portfolio demo · archived prices, reconstructed product data; not a real
      store.
    </p>
    <div class="releases__content">
      <UiSidebarFilters v-show="showFilters" />
      <LayoutProductsGrid />
    </div>
  </div>
</template>

<script setup>
// eslint-disable-next-line no-undef
definePageMeta({
  layout: 'custom'
});

// eslint-disable-next-line no-undef
const { showFilters } = useFilters();
</script>

<style lang="scss">
.releases {
  &__demo-notice {
    margin: 0 2rem 1rem;
    color: #606060;
    font-size: 0.85rem;
  }
  &__content {
    display: flex;
    transition: all ease 0.5s;
  }
}
</style>
