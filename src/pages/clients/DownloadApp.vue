<template>
  <!-- Tracking Parcel -->
  <section class="w-full py-10 bg-white my-2">
    <div class="text-center mb-6 mx-8">
      <h2 class="lg:text-lg md:text-xl sm:text-base">ດາວໂຫຼດແອັບພິເຄຊັນ HAL Super App</h2>
      <p class="leading-5">ສະແກນ QR Code ເພື່ອດາວໂຫຼດແອັບພິເຄຊັ່ນ HAL Super App <br/>ເພື່ອຕິດຕາມພັດສະດຸຂອງທ່ານ ແລະ ໃຊ້ບໍລິການຂອງພວກເຮົາຜ່ານມືຖືໄດ້ຢ່າງສະດວກ</p>
    </div>
   <div class="mx-auto">
         <div class="flex flex-col items-center">
        <img src="/icons/qr_code.svg" alt="ກອກຂໍ້ມູນລ່ວງໜ້າ" class="w-full h-100 mb-2" />
      </div>
    </div>

  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
const services = [
  {
    icon: "/icons/form.svg",
    label: "ກອກຂໍ້ມູນລ່ວງໜ້າ",
    link: "/form", // internal route
  },
];
</script>

<style scoped></style>
