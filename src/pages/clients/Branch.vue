<template>
    <!-- Fixed Breadcrumb -->
      <div class="!bg-white fixed lg:top-[94px] md:top-[94px] top-[70px] left-0 right-0 w-full z-50">
        <div class="flex items-center h-10 mx-auto max-w-3xl">
            <Breadcrumb />
        </div>
    </div>
    
    <!-- Main Content with proper top margin -->
    <div class="bg-gray-50 lg:pt-28 md:pt-24 sm:pt-16 pt-20">
        <div class="flex justify-center py-6 px-4 sm:px-6 lg:px-8">
            <div class="max-w-7xl w-full space-y-6 bg-white rounded-lg shadow-sm p-6">
                <div class="branch-search">
                <h2 class="text-xl py-2">{{ t('branch.title') }}</h2>
                <div class="w-full flex justify-content-center">
                    <div class="w-full">
                        <a-row :gutter="16" class="text-base">
                            <a-col :xs="24" :sm="24" :md="12" :lg="8" class="!px-1">
                                <div class="field pb-1">
                                    <label name="province">{{ t('branch.selectProvince') }}</label>
                                    <a-select class="w-full branch-select" v-model:value="selectedProvince" :options="provinces"
                                        :field-names="{ label: 'name', value: 'id' }" @change="handleChangeProvince"
                                        show-search :filter-option="filterSelectOption"
                                        :list-height="480" :virtual="false"
                                        allow-clear :placeholder="t('branch.selectProvince')">
                                        <template #clearIcon>
                                            <CloseCircleFilled class="branch-clear-icon" />
                                        </template>
                                    </a-select>
                                </div>
                            </a-col>
                            <a-col :xs="24" :sm="24" :md="12" :lg="8" class="!px-1">
                                <div class="field pb-1">
                                    <label name="district">{{ t('branch.selectDistrict') }}</label>
                                    <a-select v-model:value="selectedDistrict" allow-clear class="w-full branch-select"
                                        :options="district" :field-names="{ label: 'name', value: 'id' }"
                                        @change="handleChangeDistrict"
                                        show-search :filter-option="filterSelectOption"
                                        :list-height="480" :virtual="false"
                                        :placeholder="t('branch.selectDistrict')" :disabled="!selectedProvince">
                                        <template #clearIcon>
                                            <CloseCircleFilled class="branch-clear-icon" />
                                        </template>
                                    </a-select>
                                </div>
                            </a-col>
                            <a-col :xs="24" :sm="24" :md="24" :lg="8" class="!px-1">
                                <div class="field">
                                    <label name="branch">{{ t('branch.searchByName') }}</label>
                                    <a-input v-model:value="selectBranch" @input="filterBranch"
                                        :placeholder="t('branch.enterBranchName')" class="w-full" />
                                </div>
                            </a-col>
                        </a-row>


                        <div class="flex items-center mt-2 text-base pb-2">
                            {{ t('branch.branchStatus') }} <a-checkbox v-model:checked="branchStatus" class="!ml-2"><span
                                    :class="branchStatus ? 'bg-green-600' : 'bg-red-600'"
                                    class="text-white px-2 rounded">{{ branchStatus ? t('branch.open') : t('branch.closed')
                                    }}</span></a-checkbox>
                        </div>

                        <div class="flex flex-col lg:flex-row gap-4">
                            <!-- list branches -->
                            <div class="w-full lg:w-5/12 order-1 lg:order-1">
                                <div v-if="!isLoading" class="overflow-auto lg:max-h-[650px] max-h-[400px]">
                                    <ul class="p-0 text-base mt-0">
                                        <a-card v-for="(item, index) in allBranches" :key="index"
                                            @click="handleSelectedBranch(item)"
                                            class="cursor-pointer border-b-1 border-gray-400 flex justify-content-between !my-2 custom-card-padding"
                                            style="list-style: none; font-size: 14px; max-width: 100%;" :style="{
                                                maxHeight: props.excelSearch ? '650px' : '',
                                            }">
                                             <div class="flex-1 min-w-0 pr-2">
                                                <!-- Branch info with profile image -->
                                                <div class="flex items-start gap-3">
                                                    <!-- Branch Profile Image -->
                                                    <div class="flex-shrink-0">
                                                        <div class="w-14 h-14 rounded-lg overflow-hidden border border-gray-200">
                                                            <img
                                                                :src="getBranchImageUrl(item)"
                                                                :alt="`${t('branch.branchPrefix')} ${item.name}`"
                                                                class="w-full h-full object-cover"
                                                                @error="$event.target.src='/icons/logo.png'"
                                                            />
                                                        </div>
                                                    </div>

                                                    <!-- Branch Details -->
                                                    <div class="flex-1 min-w-0">
                                                        <div class="flex items-center flex-wrap gap-1 mb-1">
                                                            <span class="bg-red-500 px-2 py-0.5 text-white rounded text-xs">{{ t('branch.branchPrefix') }}.{{ item.name }}</span>
                                                            <span
                                                                :class="item.status === 1 ? 'bg-green-600 text-white' : 'bg-red-600 text-white'"
                                                                class="px-2 py-0.5 rounded text-xs">
                                                                {{ item.status === 1 ? t('branch.open') : t('branch.closed') }}
                                                            </span>
                                                            <span
                                                                v-if="item.distance !== undefined && item.distance !== Infinity"
                                                                class="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">
                                                                {{ item.distance.toFixed(1) }} km
                                                            </span>
                                                        </div>

                                                        <div class="break-words text-[10px] text-gray-500 leading-tight">
                                                            {{ t('branch.provinceAbbr') }}{{ item.province?.name }} | {{ t('branch.districtAbbr') }}{{ item.district?.name }} | {{ t('branch.villageAbbr') }}{{
                                                                item.village?.name }} | {{ t('branch.codeAbbr') }}.{{ item.code }}
                                                        </div>

                                                        <!-- Phone Numbers -->
                                                        <div v-if="item.tel || item.tel2" class="flex items-center gap-1 mt-1 text-[10px]">
                                                            <PhoneOutlined class="!text-green-600 text-xs" />
                                                            <a v-if="item.tel" :href="`tel:${item.tel}`" @click.stop class="text-blue-600 hover:underline">{{ item.tel }}</a>
                                                            <span v-if="item.tel && item.tel2" class="text-gray-400">/</span>
                                                            <a v-if="item.tel2" :href="`tel:${item.tel2}`" @click.stop class="text-blue-600 hover:underline">{{ item.tel2 }}</a>
                                                        </div>

                                                        <!-- Share Buttons -->
                                                        <div class="flex items-center gap-3 mt-2" @click.stop>
                                                            <WhatsAppOutlined
                                                                class="!text-green-500 text-base cursor-pointer hover:scale-110 transition-transform"
                                                                @click="shareToWhatsApp(item)"
                                                                :title="t('branch.shareWhatsApp')"
                                                            />
                                                            <FacebookOutlined
                                                                class="!text-blue-600 text-base cursor-pointer hover:scale-110 transition-transform"
                                                                @click="shareToFacebook(item)"
                                                                :title="t('branch.shareFacebook')"
                                                            />
                                                            <CopyOutlined
                                                                class="!text-gray-600 text-base cursor-pointer hover:scale-110 transition-transform"
                                                                @click="copyBranchLink(item)"
                                                                :title="t('branch.copy')"
                                                            />
                                                            <ShareAltOutlined
                                                                class="!text-red-500 text-base cursor-pointer hover:scale-110 transition-transform"
                                                                @click="nativeShare(item)"
                                                                :title="t('branch.share')"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div @click.stop="copyToClipboard(item)" class="cursor-pointer mr-2">
                                                <i v-if="props.excelSearch" style="font-size: 22px !important;"
                                                    class="fas fa-save text-primary"></i>
                                                <i v-else style="font-size: 22px !important;"
                                                    class="pi pi-copy text-primary"></i>
                                            </div>
                                            <!-- <CopyOutlined class="!ml-1 text-xl !text-blue-500 cursor-pointer"
                                                @click.stop="copyToClipboard(item)" /> -->
                                            <!-- <div class="border-bottom-1 border-gray-300"></div> -->
                                        </a-card>
                                    </ul>
                                </div>
                            </div>
                            <!-- Map Section -->
                            <div class="w-full lg:w-7/12 order-2 lg:order-2">
                                <div class="h-96 lg:h-[650px] border-2 border-gray-300 rounded-lg overflow-hidden">
                                    <div id="map" class="w-full h-full"></div>
                                </div>
                            </div>
                        </div>


                        <div v-if="allBranches.length <= 0" class="p-scrollpanel p-component"
                            style="width: 100%; height: 400px; min-width: 650px;">
                            <div></div>
                        </div>
                        <SkeletonSearchBranch v-if="isLoading" />
                    </div>
                </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { api } from '@/plugins/axios';
import { message } from "ant-design-vue";
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
import Breadcrumb from "@/components/breadcrumb.vue";
import SkeletonSearchBranch from '@/components/SkeletonSearchBranch.vue';
import {
    PhoneOutlined,
    WhatsAppOutlined,
    FacebookOutlined,
    CopyOutlined,
    ShareAltOutlined,
    CloseCircleFilled,
} from "@ant-design/icons-vue";

const { t } = useI18n();

// SEO Configuration for Branch page
useSeo(pageSeoConfig.branch);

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

// Google Maps variables
let map = null
let markers = []
const selectedBranch = ref(null)

// Watch branchStatus changes and fetch data
watch(branchStatus, () => {
    getAllBranch(selectedProvince.value, selectedDistrict.value)
})

// Watch allBranches changes to update map markers
watch(allBranches, () => {
    if (map) {
        updateMapMarkers()
    }
}, { deep: true })

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('branchDB', 1)
        request.onupgradeneeded = e => {
            const db = e.target.result
            if (!db.objectStoreNames.contains('branches')) {
                const objectStore = db.createObjectStore('branches', { keyPath: 'id', autoIncrement: true })
                objectStore.createIndex('name', 'name', { unique: false })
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

function filterSelectOption(input, option) {
    if (!input) return true
    const label = (option?.name ?? option?.label ?? '').toString().toLowerCase()
    return label.includes(input.toLowerCase())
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
        getAllBranch(provinceId, null).then(() => {
            // After getting branches, focus map on the filtered area
            focusMapOnFilteredBranches()
        })
    } else {
        selectedDistrict.value = null
        district.value = allDistrict.value
        selectBranch.value = ''
        allBranches.value = allBranchesOriginal.value = []
        getAllBranch(null, null).then(() => {
            // After getting all branches, reset map view
            resetMapView()
        })
    }
}

function handleChangeDistrict(district) {
    const districtId = district
    const provinceId = selectedProvince.value
    getAllBranch(provinceId, districtId).then(() => {
        // After getting branches, focus map on the filtered area
        focusMapOnFilteredBranches()
    })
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
    try {
        const query = {
            is_active: branchStatus.value,
            ...(provinceId !== undefined && provinceId !== null && { province: provinceId }),
            ...(districtId !== undefined && districtId !== null && { district: districtId })
        };
        const res = await api.get('v1/listing/branches', { params: query });
        allBranchesOriginal.value = res.data
        allBranches.value = res.data
        storeBranchesInIndexedDB(res.data)
        
        // Debug: Log the first branch to see available fields
        if (res.data && res.data.length > 0) {
        }
        
        return res.data
    } catch (error) {
        console.error('Get branch error:', error)
        return []
    } finally {
        isLoading.value = false
    }
}

async function listingBranch(provinceId = null) {
    try {

        const res = await api.get('filter-branch', {
            params: {
                ...(provinceId && { province_id: provinceId })
            }
        });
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
    if (query === '') {
        allBranches.value = allBranchesOriginal.value
    } else {
        allBranches.value = allBranchesOriginal.value.filter(branch =>
            branch.name.toLowerCase().includes(query)
        )
    }

    // After filtering, focus map on the filtered branches
    setTimeout(() => {
        focusMapOnFilteredBranches()
    }, 100) // Small delay to ensure markers are updated
}


// Get branch image URL from backend data
function getBranchImageUrl(branch) {
    // Use profile_url directly if available
    if (branch.profile_url) {
        return branch.profile_url
    }

    // Fallback to HAL logo if no image found
    return '/icons/logo.png'
}

// Get branch share text with emojis and Google Maps link
function getBranchShareText(branch) {
    let text = `🏢 ${t('branch.halBranchPrefix')}: ${branch.name}\n`
    text += `🔖 ${t('branch.branchCode')}: ${branch.code}\n`
    text += `📌 ${t('branch.statusLabel')}: ${branch.status === 1 ? t('branch.open') : t('branch.closed')}\n`
    text += `📍 ${t('branch.addressLabel')}: ${t('branch.provinceAbbr')}${branch?.province?.name}, ${t('branch.districtAbbr')}${branch?.district?.name}, ${t('branch.villageAbbr')}${branch?.village?.name}\n`
    if (branch.tel) {
        text += `📞 ${t('branch.callLabel')}: ${branch.tel}\n`
    }
    if (branch.tel2) {
        text += `📞 ${t('branch.callLabel')} 2: ${branch.tel2}\n`
    }
    if (branch.lat && branch.lng) {
        text += `🗺️ ${t('branch.mapLabel')}: https://www.google.com/maps?q=${branch.lat},${branch.lng}`
    }
    return text
}

// Share to WhatsApp
function shareToWhatsApp(branch) {
    const text = getBranchShareText(branch)
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
}

// Share to Facebook
function shareToFacebook(branch) {
    const mapUrl = branch.lat && branch.lng ? `https://www.google.com/maps?q=${branch.lat},${branch.lng}` : 'https://halexpress.la'
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(mapUrl)}&quote=${encodeURIComponent(getBranchShareText(branch))}`
    window.open(url, '_blank')
}

// Copy branch link
function copyBranchLink(branch) {
    const text = getBranchShareText(branch)
    navigator.clipboard.writeText(text).then(() => {
        message.success(t('branch.copySuccess'))
    })
}

// Native share
function nativeShare(branch) {
    const text = getBranchShareText(branch)
    if (navigator.share) {
        navigator.share({
            title: `${t('branch.branchPrefix')} ${branch.name}`,
            text: text,
        }).catch(() => {
            // User cancelled or error
        })
    } else {
        copyBranchLink(branch)
    }
}

function handleSelectedBranch(branch) {
    selectedBranch.value = branch
    emit('selectedStartBranch', branch)

    // Center map on selected branch if coordinates exist
    if (branch.lat && branch.lng && map) {
        const position = [parseFloat(branch.lat), parseFloat(branch.lng)]
        map.setView(position, 15)

        // Highlight selected marker
        highlightMarker(branch)
    }
}

// Initialize Leaflet Map
function initMap() {
    // Default center (Vientiane, Laos)
    const defaultCenter = [17.9757, 102.6331]

    map = L.map('map').setView(defaultCenter, 7)

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    // Add markers for all branches
    updateMapMarkers()

    // Try to get user's location and center map nearby branches
    getUserLocationAndShowNearbyBranches()
}

// Update map markers based on current branches
function updateMapMarkers() {
    if (!map) return

    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker))
    markers = []

    // Add new markers
    allBranches.value.forEach(branch => {
        if (branch.lat && branch.lng) {
            const position = [parseFloat(branch.lat), parseFloat(branch.lng)]

            // Create custom icon with logo based on status
            const statusColor = branch.status === 1 ? '#10b981' : '#E60012'
            const customIcon = L.divIcon({
                html: `
                    <div style="
                        width: 40px; 
                        height: 40px; 
                        background-color: white; 
                        border-radius: 50%; 
                        border: 3px solid ${statusColor}; 
                        box-shadow: 0 0 8px rgba(0,0,0,0.3);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        position: relative;
                    ">
                        <img src="/icons/logo.png" style="
                            width: 24px; 
                            height: 24px; 
                            border-radius: 50%;
                            object-fit: contain;
                        " alt="HAL Logo" />
                        <div style="
                            position: absolute;
                            bottom: -2px;
                            right: -2px;
                            width: 12px;
                            height: 12px;
                            background-color: ${statusColor};
                            border: 2px solid white;
                            border-radius: 50%;
                        "></div>
                    </div>
                `,
                className: 'custom-div-icon',
                iconSize: [40, 40],
                iconAnchor: [20, 40]
            })

            const marker = L.marker(position, { icon: customIcon }).addTo(map)

            // Popup content
            const popupContent = `
                <div class="p-2">
                    <h3 class="font-bold text-red-600 mb-2">${t('branch.branchPrefix')}.${branch.name}</h3>
                    <p class="text-sm mb-1"><strong>${t('branch.statusLabel')}:</strong>
                        <span class="${branch.status === 1 ? 'text-green-600' : 'text-red-600'}">
                            ${branch.status === 1 ? t('branch.open') : t('branch.closed')}
                        </span>
                    </p>
                    <p class="text-sm mb-1"><strong>${t('branch.addressLabel')}:</strong><br>${t('branch.provinceAbbr')}${branch.province?.name} | ${t('branch.districtAbbr')}${branch.district?.name}<br>${t('branch.villageAbbr')}${branch.village?.name}</p>
                    <p class="text-sm"><strong>${t('branch.branchCode')}:</strong> ${branch.code}</p>
                </div>
            `

            marker.bindPopup(popupContent)

            marker.on('click', () => {
                // Select branch in the list
                selectedBranch.value = branch
            })

            markers.push(marker)
        }
    })
}

// Highlight selected marker
function highlightMarker(branch) {
    const marker = markers.find(m => {
        const pos = m.getLatLng()
        return pos.lat === parseFloat(branch.lat) && pos.lng === parseFloat(branch.lng)
    })

    if (marker) {
        marker.openPopup()
    }
}

// Get user's location and show nearby branches
function getUserLocationAndShowNearbyBranches() {
    if (!navigator.geolocation) {
        return
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const userLat = position.coords.latitude
            const userLng = position.coords.longitude
            const userLocation = [userLat, userLng]

            // Add user location marker
            const userIcon = L.divIcon({
                html: `
                    <div style="
                        width: 20px; 
                        height: 20px; 
                        background-color: #3b82f6; 
                        border-radius: 50%; 
                        border: 3px solid white; 
                        box-shadow: 0 0 8px rgba(0,0,0,0.3);
                        position: relative;
                    ">
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            transform: translate(-50%, -50%);
                            width: 8px;
                            height: 8px;
                            background-color: white;
                            border-radius: 50%;
                        "></div>
                    </div>
                `,
                className: 'user-location-icon',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            })

            L.marker(userLocation, { icon: userIcon })
                .addTo(map)
                .bindPopup(t('branch.yourLocation'))

            // Center map on user location with appropriate zoom
            map.setView(userLocation, 12)

            // Sort branches by distance and show nearby ones prominently
            sortBranchesByDistance(userLat, userLng)

            // Show success message
            message.success(t('branch.foundLocation'))
        },
        (error) => {
            let errorMessage = t('branch.cannotFindLocation')

            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = t('branch.locationDenied')
                    break
                case error.POSITION_UNAVAILABLE:
                    errorMessage = t('branch.locationUnavailable')
                    break
                case error.TIMEOUT:
                    errorMessage = t('branch.locationTimeout')
                    break
            }

            message.info(errorMessage)
        },
        {
            timeout: 10000,
            enableHighAccuracy: false
        }
    )
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371 // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLng = (lng2 - lng1) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

// Sort branches by distance from user location
function sortBranchesByDistance(userLat, userLng) {
    const branchesWithDistance = allBranches.value.map(branch => {
        if (branch.lat && branch.lng) {
            const distance = calculateDistance(
                userLat,
                userLng,
                parseFloat(branch.lat),
                parseFloat(branch.lng)
            )
            return { ...branch, distance }
        }
        return { ...branch, distance: Infinity }
    })

    // Sort by distance
    branchesWithDistance.sort((a, b) => a.distance - b.distance)

    // Update the branch list to show nearest first
    allBranches.value = branchesWithDistance
    allBranchesOriginal.value = branchesWithDistance
}

// Load Leaflet (OpenStreetMap) API - Free alternative to Google Maps
function loadLeafletAPI() {
    if (window.L) {
        initMap()
        return
    }

    // Load Leaflet CSS
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)

    // Load Leaflet JS
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => {
        initMap()
    }
    script.onerror = () => {
        showMapError()
    }
    document.head.appendChild(script)
}

// Show error message when map fails to load
function showMapError() {
    const mapDiv = document.getElementById('map')
    if (mapDiv) {
        mapDiv.innerHTML = `
            <div class="flex items-center justify-center h-full bg-gray-100 text-center p-4">
                <div>
                    <div class="text-red-500 text-4xl mb-4">⚠️</div>
                    <h3 class="text-lg font-semibold text-gray-700 mb-2">${t('branch.mapLoadError')}</h3>
                    <p class="text-sm text-gray-500">${t('branch.mapLoadErrorDesc')}</p>
                </div>
            </div>
        `
    }
}

// Focus map on filtered branches
function focusMapOnFilteredBranches() {
    if (!map || allBranches.value.length === 0) return

    // Get branches with valid coordinates
    const branchesWithCoords = allBranches.value.filter(branch => branch.lat && branch.lng)

    if (branchesWithCoords.length === 0) return

    if (branchesWithCoords.length === 1) {
        // If only one branch, center on it
        const branch = branchesWithCoords[0]
        const position = [parseFloat(branch.lat), parseFloat(branch.lng)]
        map.setView(position, 13)
    } else {
        // If multiple branches, fit all in view
        const group = new L.featureGroup(markers.filter(marker => marker.getLatLng))
        if (group.getLayers().length > 0) {
            map.fitBounds(group.getBounds(), { padding: [20, 20] })
        }
    }
}

// Reset map view to default (all branches)
function resetMapView() {
    if (!map) return

    // Default center (Vientiane, Laos)
    const defaultCenter = [17.9757, 102.6331]

    if (allBranches.value.length === 0) {
        map.setView(defaultCenter, 7)
        return
    }

    // Get branches with valid coordinates
    const branchesWithCoords = allBranches.value.filter(branch => branch.lat && branch.lng)

    if (branchesWithCoords.length === 0) {
        map.setView(defaultCenter, 7)
        return
    }

    // Fit all branches in view
    const group = new L.featureGroup(markers.filter(marker => marker.getLatLng))
    if (group.getLayers().length > 0) {
        map.fitBounds(group.getBounds(), { padding: [20, 20] })
    } else {
        map.setView(defaultCenter, 7)
    }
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

    // Initialize Leaflet Maps
    loadLeafletAPI()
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
}

.mt-2 {
    margin-top: 0.5rem;
}

/* Custom card padding */
.custom-card-padding :deep(.ant-card-body) {
    padding: 8px 6px !important;
}

/* Custom styling for the freight calculator */
.ant-select {
    border-radius: 8px;
}

.ant-input {
    border-radius: 8px;
}

.ant-btn-primary {
    background-color: #ef4444 !important;
    border-color: #ef4444 !important;
    border-radius: 8px;
}

.ant-btn-primary:hover {
    background-color: #dc2626 !important;
    border-color: #dc2626 !important;
}

.ant-form-item-label>label {
    font-weight: 500;
    color: #374151;
}

.arrow-button {
    /*height: 40px;*/
    margin-top: 6px;
    padding: 0px 16px;
    border-radius: 40%;
}
</style>
