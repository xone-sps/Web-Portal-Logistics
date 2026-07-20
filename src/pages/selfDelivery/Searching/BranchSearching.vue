<template>
  <div class="branch-search !w-full">
    <h2 class="text-base font-semibold">{{ t('searchBranch.titleBranch') }}</h2>
    <div class="w-full flex justify-content-center flex-1 min-h-0">
      <div class="w-full flex flex-col flex-1 min-h-0">
        <a-row :gutter="16" class="text-base">
          <a-col :xs="24" :sm="24" :md="12" :lg="8" class="!px-1">
            <div class="field">
              <label name="province">{{ t('branch.selectProvince') }}</label>
              <a-select
                  class="w-full branch-select"
                  v-model:value="selectedProvince"
                  :options="provinces"
                  :field-names="{ label: 'name', value: 'id' }"
                  @change="handleChangeProvince"
                  allow-clear
                  :placeholder="t('branch.selectProvince')"
              >
                <template #clearIcon>
                  <CloseCircleFilled class="branch-clear-icon" />
                </template>
              </a-select>
            </div>
          </a-col>
          <a-col :xs="24" :sm="24" :md="12" :lg="8" class="!px-1">
            <div class="field">
              <label name="district">{{ t('branch.selectDistrict') }}</label>
              <a-select
                  v-model:value="selectedDistrict"
                  allow-clear
                  class="w-full branch-select"
                  :options="district"
                  :field-names="{ label: 'name', value: 'id' }"
                  @change="handleChangeDistrict"
                  :placeholder="t('branch.selectDistrict')"
                  :disabled="!selectedProvince"
              >
                <template #clearIcon>
                  <CloseCircleFilled class="branch-clear-icon" />
                </template>
              </a-select>
            </div>
          </a-col>
          <a-col :xs="24" :sm="24" :md="24" :lg="8" class="!px-1">
            <div class="field">
              <label name="branch">{{ t('branch.searchByName') }}</label>
              <a-input
                  v-model:value="selectBranch"
                  @input="filterBranch"
                  :placeholder="t('branch.enterBranchName')"
                  class="w-full"
              />
            </div>
          </a-col>
        </a-row>
        <div class="flex items-center mt-2 text-base border-b-1 border-gray-300 pb-2">
          {{ t('branch.branchStatus') }} <a-checkbox v-model:checked="branchStatus" class="!ml-2"><span :class="branchStatus ? 'bg-green-600' : 'bg-red-600'" class="text-white px-2 rounded">{{ branchStatus ? t('branch.open') : t('branch.closed') }}</span></a-checkbox>
        </div>
        <div v-if="!isLoading" class="overflow-auto flex-1 min-h-0" style="width:100%;">
          <ul class="p-0 text-base mt-0">
            <li
                v-for="(item, index) in allBranches"
                :key="index"
                @click="handleSelectedBranch(item)"
                class="cursor-pointer border-b-2 border-gray-400 py-3 px-1 flex justify-content-between"
                style="list-style: none; font-size: 14px; max-width: 100%;"
                :style="{
                maxHeight: props.excelSearch ? '650px' : '',
              }">
              <div @click.stop="copyToClipboard(item)" class="flex-1 min-w-0 pr-2">
                <span
                    class="bg-red-500 px-3 text-white rounded">{{ t('branch.branchPrefix') }}.{{ item.name }}</span>
                          <span
                     :class="item.status === 1 ? 'bg-green-600 text-white' : 'bg-red-600 text-white'"
                      class="px-2 rounded !ml-2">
                   {{ item.status === 1 ? t('branch.open') : t('branch.closed') }}
                    </span>


                <div class="break-words">
                  | {{ t('branch.provinceAbbr') }}{{ item.province?.name }} | {{ t('branch.districtAbbr') }}{{ item.district?.name }} | {{ t('branch.villageAbbr') }}{{ item.village?.name }} |
                  {{ t('branch.branchCode') }}.{{ item.code }}
                </div>
              </div>
              <div @click.stop="copyToClipboard(item)" class="cursor-pointer mr-2">
                <i v-if="props.excelSearch" style="font-size: 22px !important;" class="fas fa-save text-primary"></i>
                <i v-else style="font-size: 22px !important;" class="pi pi-copy text-primary"></i>
              </div>
                     <CopyOutlined class="!ml-1 text-xl !text-blue-500 cursor-pointer" @click.stop="copyToClipboard(item)"/>
                       <div class="border-bottom-1 border-gray-300"></div>
            </li>
          </ul>
        </div>
        <div v-if="allBranches.length <= 0" class="p-scrollpanel p-component"
             style="width: 100%; height: 400px; min-width: 650px;">
          <div></div>
        </div>
        <SkeletonSearchBranch v-if="isLoading"/>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { api } from '@/plugins/axios';
import {message} from "ant-design-vue";
import {
  CopyOutlined,
  CloseCircleFilled,
} from "@ant-design/icons-vue";
import SkeletonSearchBranch from '@/components/SkeletonSearchBranch.vue';

const { t } = useI18n();

const emit = defineEmits(['change', 'selectedStartBranch'])
const props = defineProps(['excelSearch'])
const allBranches = ref([])
const allBranchesOriginal = ref([])
const provinces = ref([])
const selectedProvince = ref(null)
const allDistrict = ref([])
const district = ref([])
const selectedDistrict = ref(null)
const selectBranch = ref('')
const isLoading = ref(false)
const branchStatus = ref(true) // true = ເປີດ, false = ປິດ

// Watch branchStatus changes and fetch data
watch(branchStatus, () => {
  getAllBranch(selectedProvince.value, selectedDistrict.value)
})

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('branchDB', 1)
    request.onupgradeneeded = e => {
      const db = e.target.result
      if (!db.objectStoreNames.contains('branches')) {
        const objectStore = db.createObjectStore('branches', {keyPath: 'id', autoIncrement: true})
        objectStore.createIndex('name', 'name', {unique: false})
      }
    }
    request.onsuccess = e => {
      resolve(e.target.result)
    }
    request.onerror = e => {
      reject(e)
    }
  })
}

function getBranchesFromIndexedDB() {
  return new Promise(async (resolve) => {
    const db = await openDB()
    const transaction = db.transaction('branches', 'readonly')
    const store = transaction.objectStore('branches')
    const getAllReq = store.getAll()
    getAllReq.onsuccess = () => {
      resolve(getAllReq.result)
    }
    getAllReq.onerror = () => {
      resolve([])
    }
  })
}

function storeBranchesInIndexedDB(data) {
  openDB().then(db => {
    const transaction = db.transaction('branches', 'readwrite')
    const store = transaction.objectStore('branches')
    store.clear().onsuccess = () => {
      data.forEach(item => {
        store.put(item)
      })
    }
  })
}

function handleChangeProvince(province) {
  if (province) {
    selectedDistrict.value = null
    district.value = []
    selectBranch.value = ''
    allBranches.value = []
    allBranchesOriginal.value = []
    const provinceId = province
    listingBranch(provinceId)
    getAllBranch(provinceId, null)
  } else {
    selectedDistrict.value = null
    district.value = allDistrict.value
    selectBranch.value = ''
    allBranches.value = allBranchesOriginal.value = []
    getAllBranch(null, null)
  }
}

function handleChangeDistrict(district) {
  const districtId = district
  const provinceId = selectedProvince.value
  getAllBranch(provinceId, districtId)
}

const copyToClipboard = (branch) => {
  const formattedText = `${t('branch.branchPrefix')}.${branch.name} | ${t('branch.provinceAbbr')}${branch?.province?.name} | ${t('branch.districtAbbr')}${branch?.district?.name} | ${t('branch.villageAbbr')}${branch?.village?.name} | ${t('branch.branchCode')}.${branch?.code}`
  navigator.clipboard.writeText(formattedText).then(() => {
    message.success(t('branch.copySuccess'))
  })
  if (props.excelSearch) {
    emit('close', formattedText)
  }
}

async function getAllBranch(provinceId = null, districtId = null) {
  isLoading.value = true
  console.log(branchStatus.value)
  try {
    const query = {
      is_active: branchStatus.value,
      ...(provinceId !== undefined && provinceId !== null && { province: provinceId }),
      ...(districtId !== undefined && districtId !== null && { district: districtId })
    };
    console.log(query)
    const res = await api.get('v1/listing/branches', {params: query});
    allBranchesOriginal.value = res.data
    allBranches.value = res.data
    storeBranchesInIndexedDB(res.data)
  } catch (error) {
    console.error('Get branch error:', error)
  } finally {
    isLoading.value = false
  }
}

async function listingBranch(provinceId = null) {
  try {

    const res = await api.get('filter-branch', {params:{
      ...(provinceId && { province_id: provinceId })
    }});
    provinces.value = res.data.provinces;
    allDistrict.value = res.data.districts;
    district.value = provinceId
        ? allDistrict.value.filter(item => item.province_id === provinceId)
        : allDistrict.value;
  } catch (error) {
    console.error('Filter branch error:', error)
  }
}

function filterBranch() {
  const query = selectBranch.value.trim().toLowerCase()
  console.log('Filtering branches with query:', query)
  if (query === '') {
    allBranches.value = allBranchesOriginal.value
  } else {
    allBranches.value = allBranchesOriginal.value.filter(branch =>
        branch.name.toLowerCase().includes(query) ||
        (branch.code && branch.code.toLowerCase().includes(query))
    )
  }
}

function handleSelectedBranch(branch) {
  emit('selectedStartBranch', branch)
}

onMounted(async () => {
  const indexedData = await getBranchesFromIndexedDB()
  if (indexedData && indexedData.length > 0) {
    allBranchesOriginal.value = indexedData
    allBranches.value = indexedData
  } else {
    await getAllBranch()
  }
  listingBranch()
})
</script>


<style scoped>
/* Creative clear (✕) button for the province / district selects */
.branch-clear-icon {
  display: block;
  line-height: 1;
  color: #ef4444;
  font-size: 17px;
  border-radius: 999px;
  background: #fff;
  transition: transform 0.18s ease, color 0.18s ease, filter 0.18s ease;
  filter: drop-shadow(0 1px 2px rgba(220, 38, 38, 0.25));
}

.branch-clear-icon:hover {
  color: #b91c1c;
  transform: scale(1.25) rotate(90deg);
  filter: drop-shadow(0 2px 4px rgba(220, 38, 38, 0.45));
}

/* Keep the clear icon fully opaque, easy to hit, and vertically centered */
.branch-select :deep(.ant-select-clear) {
  opacity: 1;
  inset-inline-end: 12px;
  top: 50%;
  margin-top: 0;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.branch-search {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  /* Fill the screen height (minus app header/padding) so the branch list can
     grow to the bottom of the viewport instead of a small fixed box. */
  height: calc(100vh - 150px);
  min-height: 480px;
}

.mt-2 {
  margin-top: 0.5rem;
}
</style>

