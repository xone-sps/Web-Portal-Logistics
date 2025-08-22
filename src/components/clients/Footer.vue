
<template>
  <a-layout-footer class="footer !px-7">
    <a-layout-content>
      <div class="flex pb-2">
        <img
          :src="logo"
          class="w-16 h-16 rounded-full object-contain"
          alt="Logo"
        />
        <div v-if="!collapsed" class="mt-2 text-left pl-2 pr-8">
          <h2 class="text-lg font-bold">HAL Logistics</h2>
          <p class="text-sm">ຮັບສົ່ງສິນຄ້າ ທົ່ວປະເທດ</p>
          <p class="text-sm">
            Kayson Phomvihan, Chommany Village, Saysettha District
          </p>
          <p class="text-sm">
            Call Center: <a class="!text-white" href="tel:+1419">1419</a>
          </p>
          <div class="py-2">
            <p>Social media</p>
            <div class="flex space-x-2 pt-2">
              <div
                class="w-10 h-10 flex items-center justify-center rounded-full border-1 border-white"
              >
                <FacebookFilled class="text-white text-xl cursor-pointer" />
              </div>
              <div
                class="w-10 h-10 flex items-center justify-center rounded-full border-1 border-white"
              >
                <YoutubeFilled class="text-white text-xl cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
        <div class="py-2 text-left">
          <h2 class="text-2xl">ບໍລິການ</h2>
          <p class="text-sm py-1">ສ້າງບິນເອງ</p>
          <p class="text-sm py-1">ເກັບເງິນຄ່າປາຍທາງ</p>
          <p class="text-sm py-1">ເອີ້ນຮັບເຄື່ອງ</p>
          <p class="text-sm py-1">ຄິດໄລ່ຄ່າຂົນສົ່ງ</p>
          <p class="text-sm py-1">ຂໍ້ກໍານົດ ແລະ ເງື່ອນໄຂ</p>
        </div>

        <div class="py-2 text-right justify-end items-end flex-1">
          <div class="flex flex-col items-center">
            <img
              src="/icons/qr_code.svg"
              alt="ກອກຂໍ້ມູນລ່ວງໜ້າ"
              class="w-full h-40 mb-2"
            />
          </div>
        </div>
      </div>
    </a-layout-content>
  </a-layout-footer>
</template>
<script lang="ts" setup>
import { ref } from "vue";
import logo from "@/assets/images/logo2.png";
import { FacebookFilled, YoutubeFilled } from "@ant-design/icons-vue";
</script>
<style scoped>
#components-layout-demo-fixed .logo {
  width: 120px;
  height: 31px;
  background: rgba(255, 255, 255, 0.2);
  margin: 16px 24px 16px 0;
  float: left;
}
.site-layout .site-layout-background {
  background: #fff;
}

[data-theme="dark"] .site-layout .site-layout-background {
  background: #141414;
}
.footer {
  background-color: #e00c16;
  color: #fff;
  padding: 20px 0;
  text-align: center;
  font-size: 14px;
  position: relative !important;
}
</style>
