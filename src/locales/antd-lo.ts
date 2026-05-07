import enUS from 'ant-design-vue/es/locale/en_US'
import type { Locale } from 'ant-design-vue/es/locale'

const datePickerLao = {
  lang: {
    ...enUS.DatePicker!.lang,
    placeholder: 'ເລືອກວັນທີ',
    yearPlaceholder: 'ເລືອກປີ',
    quarterPlaceholder: 'ເລືອກໄຕມາດ',
    monthPlaceholder: 'ເລືອກເດືອນ',
    weekPlaceholder: 'ເລືອກອາທິດ',
    rangePlaceholder: ['ວັນທີເລີ່ມຕົ້ນ', 'ວັນທີສິ້ນສຸດ'],
    rangeYearPlaceholder: ['ປີເລີ່ມຕົ້ນ', 'ປີສິ້ນສຸດ'],
    rangeMonthPlaceholder: ['ເດືອນເລີ່ມຕົ້ນ', 'ເດືອນສິ້ນສຸດ'],
    rangeWeekPlaceholder: ['ອາທິດເລີ່ມຕົ້ນ', 'ອາທິດສິ້ນສຸດ'],
    today: 'ມື້ນີ້',
    now: 'ດຽວນີ້',
    backToToday: 'ກັບໄປມື້ນີ້',
    ok: 'ຕົກລົງ',
    clear: 'ລ້າງ',
    month: 'ເດືອນ',
    year: 'ປີ',
    timeSelect: 'ເລືອກເວລາ',
    dateSelect: 'ເລືອກວັນທີ',
    monthSelect: 'ເລືອກເດືອນ',
    yearSelect: 'ເລືອກປີ',
    decadeSelect: 'ເລືອກທົດສະຫວັດ',
  },
  timePickerLocale: {
    ...enUS.DatePicker!.timePickerLocale,
    placeholder: 'ເລືອກເວລາ',
  },
}

const localeLao: Locale = {
  ...enUS,
  locale: 'lo',
  global: {
    placeholder: 'ກາລຸນາເລືອກ',
  },
  Pagination: {
    items_per_page: 'ລາຍການ/ໜ້າ',
    jump_to: 'ໄປທີ່',
    jump_to_confirm: 'ຢືນຢັນ',
    page: 'ໜ້າ',
    prev_page: 'ໜ້າກ່ອນ',
    next_page: 'ໜ້າຖັດໄປ',
    prev_5: 'ກ່ອນ 5 ໜ້າ',
    next_5: 'ຖັດໄປ 5 ໜ້າ',
    prev_3: 'ກ່ອນ 3 ໜ້າ',
    next_3: 'ຖັດໄປ 3 ໜ້າ',
  },
  DatePicker: datePickerLao as Locale['DatePicker'],
  TimePicker: {
    placeholder: 'ເລືອກເວລາ',
  },
  Calendar: datePickerLao,
  Table: {
    filterTitle: 'ກັ່ນຕອງ',
    filterConfirm: 'ຕົກລົງ',
    filterReset: 'ຣີເຊັດ',
    filterEmptyText: 'ບໍ່ມີຕົວກັ່ນຕອງ',
    filterCheckall: 'ເລືອກທັງໝົດ',
    filterSearchPlaceholder: 'ຄົ້ນຫາໃນຕົວກັ່ນຕອງ',
    emptyText: 'ບໍ່ມີຂໍ້ມູນ',
    selectAll: 'ເລືອກໜ້ານີ້',
    selectInvert: 'ກັບການເລືອກໜ້ານີ້',
    selectNone: 'ລ້າງຂໍ້ມູນທັງໝົດ',
    selectionAll: 'ເລືອກຂໍ້ມູນທັງໝົດ',
    sortTitle: 'ຈັດຮຽງ',
    expand: 'ຂະຫຍາຍແຖວ',
    collapse: 'ຫຍໍ້ແຖວ',
    triggerDesc: 'ຄລິກເພື່ອຈັດຮຽງຈາກສູງຫາຕ່ຳ',
    triggerAsc: 'ຄລິກເພື່ອຈັດຮຽງຈາກຕ່ຳຫາສູງ',
    cancelSort: 'ຄລິກເພື່ອຍົກເລີກການຈັດຮຽງ',
  },
  Modal: {
    okText: 'ຕົກລົງ',
    cancelText: 'ຍົກເລີກ',
    justOkText: 'ຕົກລົງ',
  },
  Popconfirm: {
    okText: 'ຕົກລົງ',
    cancelText: 'ຍົກເລີກ',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'ຄົ້ນຫາທີ່ນີ້',
    itemUnit: 'ລາຍການ',
    itemsUnit: 'ລາຍການ',
    remove: 'ລຶບ',
    selectCurrent: 'ເລືອກໜ້ານີ້',
    removeCurrent: 'ລຶບໜ້ານີ້',
    selectAll: 'ເລືອກທັງໝົດ',
    removeAll: 'ລຶບທັງໝົດ',
    selectInvert: 'ກັບການເລືອກໜ້ານີ້',
  },
  Upload: {
    uploading: 'ກຳລັງອັບໂຫຼດ...',
    removeFile: 'ລຶບໄຟລ໌',
    uploadError: 'ອັບໂຫຼດຜິດພາດ',
    previewFile: 'ເບິ່ງໄຟລ໌',
    downloadFile: 'ດາວໂຫຼດໄຟລ໌',
  },
  Empty: {
    description: 'ບໍ່ມີຂໍ້ມູນ',
  },
  Text: {
    edit: 'ແກ້ໄຂ',
    copy: 'ສຳເນົາ',
    copied: 'ສຳເນົາແລ້ວ',
    expand: 'ຂະຫຍາຍ',
  },
  PageHeader: {
    back: 'ກັບຄືນ',
  },
  Image: {
    preview: 'ເບິ່ງຕົວຢ່າງ',
  },
  Form: {
    optional: '(ບໍ່ບັງຄັບ)',
    defaultValidateMessages: {
      ...enUS.Form!.defaultValidateMessages,
      default: 'ການກວດສອບຂໍ້ມູນຜິດພາດສຳລັບ ${label}',
      required: 'ກາລຸນາປ້ອນ ${label}',
    },
  },
}

export default localeLao
