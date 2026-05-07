<template>
  <SelectButton
      v-model="selectedValue"
      :options="options"
      option-label="label"
      option-value="value"
      class="p-mb-3"
  />
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import SelectButton from "primevue/selectbutton";

const { t } = useI18n();
const props = defineProps({
  modelValue: {
    type: String,
    default: 'phone',
  }
})

const emit = defineEmits(['update:modelValue'])

// Define the options with label and value (computed so they react to locale)
const options = computed(() => [
  {label: t('selfDelivery.searchByPhone'), value: 'phone'},
  {label: t('selfDelivery.searchByBranch'), value: 'branch'},
])

const selectedValue = ref(props.modelValue)
watch(selectedValue, (newVal) => {
  emit('update:modelValue', newVal)
})
watch(() => props.modelValue, (newVal) => {
  selectedValue.value = newVal
})
</script>

<style scoped>
/* Optional: Add any styles if needed */
</style>
