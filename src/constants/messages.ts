/**
 * Application Messages in Lao Language
 */

export const MESSAGES = {
  SUCCESS: {
    EXPORT: 'ດາວໂຫຼດສຳເລັດ',
    IMPORT: 'ນຳເຂົ້າສຳເລັດ',
    SAVE: 'ບັນທຶກສຳເລັດ',
    UPDATE: 'ອັບເດດສຳເລັດ',
    DELETE: 'ລົບສຳເລັດ',
    CREATE: 'ສ້າງສຳເລັດ',
    SEND: 'ສົ່ງສຳເລັດ',
    LOGIN: 'ເຂົ້າສູ່ລະບົບສຳເລັດ',
    LOGOUT: 'ອອກຈາກລະບົບສຳເລັດ',
    REGISTER: 'ລົງທະບຽນສຳເລັດ',
    TEMPLATE_DOWNLOAD: 'ດາວໂຫຼດ template ສຳເລັດ',
    COD_RECEIVED: 'ຮັບເງິນ COD ສຳເລັດ',
    PARCEL_DELIVERED: 'ຈັດສົ່ງພັດສະດຸສຳເລັດ'
  },
  ERROR: {
    EXPORT: 'ເກີດຂໍ້ຜິດພາດໃນການສົ່ງອອກ',
    IMPORT: 'ເກີດຂໍ້ຜິດພາດໃນການນຳເຂົ້າ',
    SAVE: 'ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກ',
    UPDATE: 'ເກີດຂໍ້ຜິດພາດໃນການອັບເດດ',
    DELETE: 'ເກີດຂໍ້ຜິດພາດໃນການລົບ',
    CREATE: 'ເກີດຂໍ້ຜິດພາດໃນການສ້າງ',
    NETWORK: 'ເກີດຂໍ້ຜິດພາດເຊື່ອມຕໍ່',
    UNAUTHORIZED: 'ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນ',
    FORBIDDEN: 'ທ່ານບໍ່ມີສິດເຂົ້າເຖິງ',
    NOT_FOUND: 'ບໍ່ພົບຂໍ້ມູນ',
    SERVER_ERROR: 'ເກີດຂໍ້ຜິດພາດຂອງເຊີເວີ',
    VALIDATION: 'ກະລຸນາກວດສອບຂໍ້ມູນທີ່ປ້ອນ',
    TIMEOUT: 'ໝົດເວລາການເຊື່ອມຕໍ່',
    UPLOAD: 'ເກີດຂໍ້ຜິດພາດໃນການອັບໂຫລດ',
    DOWNLOAD: 'ເກີດຂໍ້ຜິດພາດໃນການດາວໂຫຼດ'
  },
  WARNING: {
    UNSAVED_CHANGES: 'ທ່ານມີການປ່ຽນແປງທີ່ຍັງບໍ່ໄດ້ບັນທຶກ',
    CONFIRM_DELETE: 'ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລົບ?',
    CONFIRM_CANCEL: 'ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການຍົກເລີກ?',
    LARGE_FILE: 'ໄຟລ໌ມີຂະໜາດໃຫຍ່ເກີນໄປ'
  },
  INFO: {
    LOADING: 'ກຳລັງໂຫຼດ...',
    PROCESSING: 'ກຳລັງດຳເນີນການ...',
    UPLOADING: 'ກຳລັງອັບໂຫລດ...',
    DOWNLOADING: 'ກຳລັງດາວໂຫຼດ...',
    SAVING: 'ກຳລັງບັນທຶກ...',
    SEARCHING: 'ກຳລັງຄົ້ນຫາ...',
    NO_DATA: 'ບໍ່ມີຂໍ້ມູນ',
    EMPTY_LIST: 'ລາຍການວ່າງເປົ່າ'
  }
} as const;
