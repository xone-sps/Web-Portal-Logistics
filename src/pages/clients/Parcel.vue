<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  UnorderedListOutlined,
  CloseCircleFilled,
} from "@ant-design/icons-vue";
import Breadcrumb from "@/components/breadcrumb.vue";

interface Parcel {
  status: string;
  statusColor: string;
  statusText: string;
  date: string;
  code: string;
  name: string;
  from: string;
  to: string;
  cod: string | null;
  codColor: string;
  icon: string;
  progress: number;
}

const router = useRouter();
const trackingNumber = ref("52202014");

function onSearch() {
  // Implement your search logic here
  alert(`Searching for: ${trackingNumber.value}`);
}
const parcelDetail = (code: string) => {
  router.push({
    name: "parcelDetail",
    params: { trackingNumber: code },
  });
};

const parcels = ref<Parcel[]>([
  {
    status: "ຈັດສົ່ງສຳເລັດ",
    statusColor: "bg-green-100 text-green-600",
    statusText: "ສຳເລັດແລ້ວ",
    date: "17/05/2024 | 14:23",
    code: "VTE1827363724",
    name: "ອຸປະກອນເສີມໂທລະສັບ/ຄອມ",
    from: "0013VTE - ທົ່ງສາງນາງ",
    to: "0171VTE - ສີບຸນທອງ",
    cod: "COD 120,000 LAK",
    codColor: "text-red-500",
    icon: "/icons/box_parcel.svg",
    progress: 100,
  },
  {
    status: "ລອດສາຍປາຍທາງ 10 ນີ້",
    statusColor: "bg-green-50 text-green-600",
    statusText: "ລໍຖ້າສົ່ງ",
    date: "17/05/2024 | 14:23",
    code: "VTE1827363724",
    name: "ພັດສະດຸ 002",
    from: "0013VTE - ທົ່ງສາງນາງ",
    to: "0171VTE - ສີບຸນທອງ",
    cod: "COD 120,000 LAK",
    codColor: "text-red-500",
    icon: "/icons/box_parcel.svg",
    progress: 80,
  },
  {
    status: "ກຳລັງຈັດສົ່ງ",
    statusColor: "bg-orange-50 text-orange-500",
    statusText: "ກຳລັງຈັດສົ່ງ",
    date: "17/05/2024 | 14:23",
    code: "VTE1827363724",
    name: "ອຸປະກອນເສີມໂທລະສັບ/ຄອມ",
    from: "0013VTE - ທົ່ງສາງນາງ",
    to: "0171VTE - ສີບຸນທອງ",
    cod: null,
    codColor: "text-red-500",
    icon: "/icons/box_parcel.svg",
    progress: 50,
  },
  {
    status: "ພັດສະດຸຮອດແລ້ວ",
    statusColor: "bg-red-50 text-red-500",
    statusText: "ຮັບແລ້ວ",
    date: "17/05/2024 | 14:23",
    code: "VTE1827363724",
    name: "ອຸປະກອນເສີມໂທລະສັບ/ຄອມ",
    from: "0013VTE - ທົ່ງສາງນາງ",
    to: "0171VTE - ສີບຸນທອງ",
    cod: null,
    codColor: "text-red-500",
    icon: "/icons/box_parcel.svg",
    progress: 100,
  },
]);
</script>

<template>
  <div class="flex mx-auto left-8">
    <Breadcrumb />
  </div>

  <div class="w-full flex flex-col items-center justify-center">
    <div class="text-center mb-6">
      <h2 class="text-3xl font-bold text-[#E60012] mb-2">
        ພວກເຮົາຈະ <span class="text-[#E60012]">ຂົນສົ່ງ</span>
      </h2>
      <p class="text-lg text-gray-700">ພັດສະດຸຂອງທ່ານ ທົ່ວປະເທດ ແລະ ພູມິພາກ</p>
    </div>
    <div class="w-full max-w-3xl relative">
      <input
        v-model="trackingNumber"
        type="text"
        placeholder="ປ້ອນເລກພັດສະດຸ, ເບີໂທ"
        class="w-full h-14 px-6 pr-36 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E60012] text-base bg-white shadow"
      />
      <!-- Close icon: set right-24 to place it before the button -->
      <CloseCircleFilled
        v-if="trackingNumber"
        class="absolute top-4 right-32 h-10 w-10 flex items-center justify-center !text-gray-400 text-xl cursor-pointer"
        @click="trackingNumber = ''"
      />
      <button
        @click="onSearch"
        class="absolute top-2 right-3 h-10 px-6 rounded-xl bg-[#E60012] !text-white font-semibold text-base shadow hover:bg-[#c2000f] transition"
      >
        ຄົ້ນຫາພັດສະດຸ
      </button>
    </div>
  </div>

  <!-- List Tracking -->
  <div class="w-full flex flex-col items-center mt-4">
    <div class="w-full max-w-3xl">
      <div class="flex items-center justify-between mb-2">
        <div class="text-gray-500 text-sm">
          ພົບລາຍການພັດສະດຸ {{ parcels.length }} ລາຍການ
        </div>
        <button
          class="flex items-center !px-3 !py-2 rounded-full !border-1 !border-red-500 text-gray-600 text-xs cursor-pointer"
        >
          <UnorderedListOutlined class="!text-red-500 text-xl" />
          <span class="!ml-1">ທັງໝົດ</span>
        </button>
      </div>
      <a-card
        v-for="(parcel, idx) in parcels"
        @click="parcelDetail(parcel.code)"
        :key="idx"
        class="bg-white !rounded-2xl !mb-2 cursor-pointer"
      >
        <div class="flex items-center justify-between">
          <div
            :class="[
              'px-4 py-2 rounded-full text-xs font-semibold',
              parcel.statusColor,
            ]"
          >
            {{ parcel.status }}
          </div>

          <div class="flex items-center">
            <div class="w-8 h-8 flex items-center justify-center">
              <svg
                class="w-5 h-5 text-red-400 mx-2"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="2"
                  fill="none"
                />
                <path
                  d="M12 8v4l3 3"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-800">{{ parcel.date }}</span>
          </div>
        </div>

        <div class="flex items-center mb-2 justify-between">
          <div class="flex items-center">
            <div class="w-8 h-8 flex items-center justify-center">
              <img :src="parcel.icon" class="w-6 h-6" />
            </div>
            <span class="text-sm text-gray-800">{{ parcel.name }}</span>
          </div>
          <div>
            <p class="text-sm text-gray-800">{{ parcel.code }}</p>
          </div>
        </div>

        <!-- From origin to destination -->
        <div class="flex items-center mb-2">
          <div>
            <span class="font-semibold text-gray-700">{{ parcel.from }}</span>
          </div>
          <div
            class="w-4 h-4 rounded-full bg-white !border-5 !border-orange-500 ml-2"
          ></div>
          <div class="flex-1 h-0.5 bg-gray-200 rounded-full relative">
            <div
              class="h-0.5 bg-red-400 rounded-full absolute top-0 left-0"
              :style="{ width: parcel.progress + '%' }"
            ></div>
            <!-- Car icon -->
            <svg
              width="26"
              height="20"
              viewBox="0 0 33 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              class="absolute -top-4"
              :style="{ left: `calc(${parcel.progress}% - 16px)` }"
            >
              <circle cx="24.0382" cy="21.3337" r="2.66667" fill="#262626" />
              <circle cx="7.37175" cy="21.3337" r="2.66667" fill="#262626" />
              <path
                d="M16.0381 0C18.9835 2.6843e-06 21.3709 2.38764 21.3711 5.33301V21.333H5.37109C2.42573 21.3328 0.0380862 18.9454 0.0380859 16L0.0380859 5.33301C0.0382646 2.38775 2.42584 0.000176276 5.37109 0L16.0381 0ZM26.1631 5.66699C27.3367 5.66705 28.435 6.24628 29.0977 7.21484L31.751 11.0918C32.1555 11.6831 32.372 12.3832 32.3721 13.0996V18.667C32.3719 20.1395 31.1777 21.333 29.7051 21.333H21.3721V5.66699H26.1631Z"
                :fill="`url(#paint0_radial_189_121_${idx})`"
              />
              <path
                d="M26.0276 7.11084H23.7605C23.2696 7.11084 22.8716 7.50881 22.8716 7.99973V12.4442C22.8716 12.9351 23.2696 13.3331 23.7605 13.3331H29.0938C29.5847 13.3331 29.9827 12.9351 29.9827 12.4442V11.6926C29.9827 11.5442 29.9455 11.3981 29.8746 11.2677L28.3699 8.5028C27.9029 7.64486 27.0043 7.11084 26.0276 7.11084Z"
                fill="white"
                fill-opacity="0.81"
              />
              <!-- Brand logo image -->
              <image
                href="/icons/logo.png"
                x="8"
                y="6"
                height="10"
                width="10"
              />
              <defs>
                <radialGradient
                  :id="`paint0_radial_189_121_${idx}`"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(-0.239696 2.85063e-06) scale(31.5562 47.8257)"
                >
                  <stop stop-color="#FF787E" />
                  <stop offset="1" stop-color="#BF0009" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <!-- Destinaiton icon -->
          <svg
            width="18"
            height="20"
            viewBox="0 0 23 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.179 23.621C10.7176 24.1263 9.92184 24.1263 9.46043 23.621L3.01474 16.5618C-2.78267 10.2126 1.72173 -7.51644e-07 10.3195 0C18.9172 7.51634e-07 23.4217 10.2124 17.6245 16.5617L11.179 23.621Z"
              fill="#E00C16"
            />
            <path
              d="M15.0367 9.62893C15.0367 12.1992 12.9531 14.2828 10.3828 14.2828C7.81255 14.2828 5.72894 12.1992 5.72894 9.62893C5.72894 7.05867 7.81255 4.97506 10.3828 4.97506C12.9531 4.97506 15.0367 7.05867 15.0367 9.62893Z"
              fill="white"
            />
          </svg>
          <div class="ml-2">
            <span class="font-semibold text-gray-700 justify-end items-end">{{
              parcel.to
            }}</span>
          </div>
        </div>

        <div class="dashed-line" v-if="parcel.cod"></div>

        <div class="flex items-center justify-between" v-if="parcel.cod">
          <div :class="['text-xs font-semibold', parcel.codColor]">
            {{ parcel.cod }}
          </div>
          <div
            class="text-xs text-green-600"
            v-if="parcel.statusText === 'ສຳເລັດແລ້ວ'"
          >
            ຈັດສົ່ງສຳເລັດ
          </div>
          <div
            class="text-xs text-orange-500"
            v-else-if="parcel.statusText === 'ກຳລັງຈັດສົ່ງ'"
          >
            ກຳລັງຈັດສົ່ງ
          </div>
          <div
            class="text-xs text-red-500"
            v-else-if="parcel.statusText === 'ຮັບແລ້ວ'"
          >
            ພັດສະດຸຮອດແລ້ວ
          </div>
          <div class="text-xs text-gray-400" v-else>
            {{ parcel.statusText }}
          </div>
        </div>
      </a-card>
    </div>
  </div>
</template>
