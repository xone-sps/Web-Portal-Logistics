<template>
  <div class="signup-page">
    <div class="signup-container">
      <!-- Header: back arrow + brand -->
      <div class="signup-header">
        <button class="signup-back" @click="onBack" aria-label="Back">
          <ArrowLeftOutlined />
        </button>
        <div class="signup-brand">
          <img :src="logo" alt="HAL" class="signup-logo" />
          <div class="signup-brand-text">
            <div class="signup-brand-name">{{ t('signup.appName') }}</div>
            <div class="signup-brand-tagline">"{{ t('home.hero.title') }}"</div>
          </div>
        </div>
      </div>

      <!-- ========== STEP 1: registration form ========== -->
      <template v-if="step === 'form'">
        <div class="signup-section-title">{{ t('signup.title') }}</div>
        <p class="signup-section-subtitle">{{ t('signup.subtitle') }}</p>

        <a-form
          :model="form"
          layout="vertical"
          ref="formRef"
          :rules="rules"
          @finish="onSubmit"
        >
          <a-form-item :label="t('signup.name')" name="name">
            <a-input v-model:value="form.name" :placeholder="t('signup.namePlaceholder')" size="large" />
          </a-form-item>

          <a-form-item :label="t('signup.surname')" name="surname">
            <a-input v-model:value="form.surname" :placeholder="t('signup.surnamePlaceholder')" size="large" />
          </a-form-item>

          <a-form-item :label="t('signup.mobile')" name="phone">
            <div class="signup-phone-group">
              <a-form-item-rest>
                <a-select
                  v-model:value="form.country"
                  size="large"
                  class="signup-country-select"
                  :dropdown-match-select-width="false"
                >
                  <a-select-option v-for="c in countries" :key="c.code" :value="c.code">
                    <span class="signup-country-option">
                      <img :src="c.flag" :alt="c.code" class="signup-country-flag" />
                      <span class="signup-country-prefix">{{ c.prefix }}</span>
                    </span>
                  </a-select-option>
                </a-select>
              </a-form-item-rest>
              <a-input
                v-model:value="form.phone"
                :maxlength="12"
                :placeholder="t('signup.mobilePlaceholder')"
                size="large"
                class="signup-phone-input"
                type="tel"
              />
            </div>
          </a-form-item>

          <a-form-item :label="t('auth.passwordLabel')" name="password">
            <a-input-password
              v-model:value="form.password"
              :placeholder="t('auth.passwordPlaceholder')"
              size="large"
            />
          </a-form-item>

          <a-form-item name="gender" :label="t('profile.gender')">
            <a-radio-group v-model:value="form.gender">
              <a-radio value="female">{{ t('profile.female') }}</a-radio>
              <a-radio value="male">{{ t('profile.male') }}</a-radio>
            </a-radio-group>
          </a-form-item>

          <a-form-item :label="t('signup.referral')" name="referral">
            <a-input
              v-model:value="form.referral"
              :placeholder="t('signup.referralPlaceholder')"
              size="large"
              :maxlength="20"
            >
              <template #suffix>
                <QrcodeOutlined class="signup-referral-icon" />
              </template>
            </a-input>
          </a-form-item>

          <div class="signup-policy">
            <a-checkbox v-model:checked="agreePolicy">
              {{ t('signup.acceptPolicy') }}
            </a-checkbox>
            <a class="signup-readmore" @click.prevent="showPolicy = true">{{ t('signup.readMore') }}</a>
          </div>

          <a-button
            type="primary"
            html-type="submit"
            block
            size="large"
            class="signup-submit"
            :loading="loading || otpLoading"
          >
            {{ t('signup.register') }}
          </a-button>

          <div class="signup-have-account">
            <span>{{ t('signup.haveAccount') }}</span>
            <a href="/login" class="signup-signin-link">{{ t('signup.signIn') }}</a>
          </div>
        </a-form>
      </template>

      <!-- ========== STEP 2: OTP verification ========== -->
      <template v-else>
        <div class="signup-otp-title">{{ t('signup.otpTitle') }}</div>

        <div class="signup-otp-boxes">
          <input
            v-for="(_, idx) in 6"
            :key="idx"
            ref="otpInputs"
            v-model="otpDigits[idx]"
            type="tel"
            inputmode="numeric"
            pattern="[0-9]*"
            maxlength="1"
            class="signup-otp-box"
            :class="{ 'signup-otp-box--filled': otpDigits[idx] }"
            :disabled="otpLoading"
            @input="onOtpInput(idx, $event)"
            @keydown="onOtpKeydown(idx, $event)"
            @paste="onOtpPaste"
          />
        </div>

        <div class="signup-otp-resend">
          <span class="signup-otp-resend-text">{{ t('signup.otpNotReceived') }}</span>
          <a class="signup-otp-resend-link" @click.prevent="onResendOTP">{{ t('signup.otpResend') }}</a>
        </div>

        <a-button
          type="primary"
          block
          size="large"
          class="signup-submit signup-submit--otp"
          :loading="loading || otpLoading"
          :disabled="otpCode.length !== 6"
          @click="onVerifyOTP"
        >
          {{ t('signup.register') }}
        </a-button>
      </template>
    </div>

    <!-- Terms & Conditions modal -->
    <a-modal
      v-model:open="showPolicy"
      :title="t('terms.title')"
      :width="720"
      class="signup-terms-modal"
      centered
    >
      <div class="signup-terms-body">{{ t('terms.body') }}</div>
      <div class="signup-terms-footer">
        <div>{{ t('terms.lastUpdated') }}</div>
        <div>{{ t('terms.copyright') }}</div>
      </div>
      <template #footer>
        <a-button @click="showPolicy = false">{{ t('terms.close') }}</a-button>
        <a-button type="primary" class="signup-terms-accept" @click="acceptPolicy">
          {{ t('signup.acceptPolicy') }}
        </a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeftOutlined, QrcodeOutlined } from '@ant-design/icons-vue'
import type { Form } from 'ant-design-vue'
import { useOTP } from '@/composables/useOTP'
import { useSeo, pageSeoConfig } from '@/composables/useSeo'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { api } from '@/plugins/axios'
import logo from '@/assets/images/logo.png'
import flagLo from '@/assets/images/flags/lo.svg'
import flagCn from '@/assets/images/flags/zh.svg'
import flagTh from '@/assets/images/flags/th.svg'
import flagVn from '@/assets/images/flags/vn.svg'

useSeo(pageSeoConfig.register)

const { t } = useI18n()
const router = useRouter()
const notification = inject('notification') as ReturnType<typeof useNotificationStore>
const { sendOTP, verifyOTP, isLoading: otpLoading } = useOTP()

// ---- Country list (zone code is the value sent to backend / OTP service) ----
interface Country {
  code: 'LA' | 'CN' | 'TH' | 'VN'
  labelKey: string
  flag: string
  prefix: string  // ITU dialing code
}
const countries: Country[] = [
  { code: 'LA', labelKey: 'signup.countryLaos', flag: flagLo, prefix: '+856' },
  { code: 'CN', labelKey: 'signup.countryChina', flag: flagCn, prefix: '+86' },
  { code: 'TH', labelKey: 'signup.countryThailand', flag: flagTh, prefix: '+66' },
  { code: 'VN', labelKey: 'signup.countryVietnam', flag: flagVn, prefix: '+84' },
]

// ---- Form state ----
const formRef = ref<InstanceType<typeof Form> | null>(null)
const loading = ref(false)
const agreePolicy = ref(false)
const showPolicy = ref(false)

const form = ref({
  name: '',
  surname: '',
  country: 'LA' as Country['code'],
  phone: '',
  password: '',
  gender: '',
  referral: '',
})

const rules = computed(() => ({
  name: [{ required: true, message: t('signup.pleaseEnterName'), trigger: 'blur' }],
  surname: [{ required: true, message: t('signup.pleaseEnterSurname'), trigger: 'blur' }],
  phone: [
    { required: true, message: t('signup.pleaseEnterPhone'), trigger: 'blur' },
    {
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject(new Error(t('signup.pleaseEnterPhone')))
        if (!/^\d{6,12}$/.test(value)) return Promise.reject(new Error(t('signup.phoneInvalid')))
        return Promise.resolve()
      },
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: t('signup.pleaseEnterPassword'), trigger: 'blur' },
    { min: 6, message: t('signup.passwordTooShort'), trigger: 'blur' },
  ],
  gender: [{ required: true, message: t('signup.pleaseSelectGender'), trigger: 'change' }],
}))

// ---- Step machine ----
const step = ref<'form' | 'otp'>('form')

// ---- OTP state ----
const otpDigits = ref<string[]>(['', '', '', '', '', ''])
const otpInputs = ref<HTMLInputElement[]>([])
const otpCode = computed(() => otpDigits.value.join(''))
const verifiedToken = ref('')

const onOtpInput = (idx: number, e: Event) => {
  const input = e.target as HTMLInputElement
  // Sanitize: only digits
  const digit = input.value.replace(/\D/g, '').slice(-1)
  otpDigits.value[idx] = digit
  if (digit && idx < 5) {
    nextTick(() => otpInputs.value[idx + 1]?.focus())
  }
  // Auto-submit when all 6 are filled
  if (otpCode.value.length === 6) {
    onVerifyOTP()
  }
}

const onOtpKeydown = (idx: number, e: KeyboardEvent) => {
  if (e.key === 'Backspace' && !otpDigits.value[idx] && idx > 0) {
    nextTick(() => otpInputs.value[idx - 1]?.focus())
  } else if (e.key === 'ArrowLeft' && idx > 0) {
    e.preventDefault()
    otpInputs.value[idx - 1]?.focus()
  } else if (e.key === 'ArrowRight' && idx < 5) {
    e.preventDefault()
    otpInputs.value[idx + 1]?.focus()
  }
}

const onOtpPaste = (e: ClipboardEvent) => {
  e.preventDefault()
  const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6)
  if (!text) return
  for (let i = 0; i < 6; i++) otpDigits.value[i] = text[i] || ''
  const focusIdx = Math.min(text.length, 5)
  nextTick(() => otpInputs.value[focusIdx]?.focus())
  if (otpCode.value.length === 6) onVerifyOTP()
}

const resetOtpDigits = () => {
  otpDigits.value = ['', '', '', '', '', '']
}

// ---- Submit form → send OTP → switch to otp step ----
const onSubmit = async () => {
  if (!agreePolicy.value) {
    notification.error(t('common.error'), t('signup.pleaseAcceptPolicy'))
    return
  }
  try {
    loading.value = true
    const result = await sendOTP(form.value.phone, form.value.country, 'register')
    if (!result.success) {
      notification.error(t('common.error'), result.error || t('signup.sendOtpFailed'))
      return
    }
    step.value = 'otp'
    resetOtpDigits()
    nextTick(() => otpInputs.value[0]?.focus())
  } finally {
    loading.value = false
  }
}

// ---- Verify OTP → call signup API → redirect to /login ----
const onVerifyOTP = async () => {
  try {
    const result = await verifyOTP(otpCode.value)
    if (!result.success) {
      notification.error(t('common.error'), result.error || t('signup.otpInvalid'))
      resetOtpDigits()
      nextTick(() => otpInputs.value[0]?.focus())
      return
    }
    verifiedToken.value = result.idToken || ''
    await proceedWithRegistration()
  } catch {
    notification.error(t('common.error'), t('signup.otpInvalid'))
  }
}

const proceedWithRegistration = async () => {
  try {
    loading.value = true
    const payload: Record<string, any> = {
      name: form.value.name,
      surname: form.value.surname,
      tel: form.value.phone,
      password: form.value.password,
      gender: form.value.gender,
      reference_id: verifiedToken.value || '',
      zone: form.value.country,
    }
    const referral = form.value.referral.trim()
    if (referral) payload.referral_code = referral

    const response = await api.post('/sync-cod', payload, {
      headers: {
        idToken: verifiedToken.value || '',
        Accept: 'application/json',
      },
    })

    if (response.status === 200) {
      if (response.data?.credentials?.access_token) {
        localStorage.setItem('access_token', response.data.credentials.access_token)
      }
      notification.success(t('common.success'), t('signup.registerSuccess'))
      await router.push('/login')
    } else {
      notification.error(t('common.error'), t('signup.registerFailed'))
    }
  } catch (err: any) {
    notification.error(t('common.error'), err?.response?.data?.message || t('signup.registerFailed'))
  } finally {
    loading.value = false
  }
}

const onResendOTP = async () => {
  const result = await sendOTP(form.value.phone, form.value.country, 'register')
  if (result.success) {
    notification.success(t('common.success'), t('signup.otpSent'))
    resetOtpDigits()
    nextTick(() => otpInputs.value[0]?.focus())
  } else {
    notification.error(t('common.error'), result.error || t('signup.sendOtpFailed'))
  }
}

const onBack = () => {
  if (step.value === 'otp') {
    step.value = 'form'
    resetOtpDigits()
  } else {
    router.go(-1)
  }
}

// Reading and clicking the primary button in the Terms modal counts as accept.
const acceptPolicy = () => {
  agreePolicy.value = true
  showPolicy.value = false
}
</script>

<style scoped>
.signup-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #ffe5e5 0%, #ffffff 30%, #ffffff 100%);
  padding: 16px;
  display: flex;
  justify-content: center;
}

.signup-container {
  width: 100%;
  max-width: 420px;
  padding: 8px 4px 24px;
}

/* ===== Header ===== */
.signup-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  position: relative;
}

.signup-back {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.7);
  color: #1f1f1f;
  font-size: 18px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.signup-back:hover {
  background: #f5f5f5;
}

.signup-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 auto;
  flex-direction: column;
  text-align: center;
}

.signup-logo {
  width: 0;
  height: 0;
}

.signup-brand-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.2;
}

.signup-brand-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f1f1f;
}

.signup-brand-tagline {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

/* ===== Section title ===== */
.signup-section-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f1f1f;
  margin-top: 8px;
}

.signup-section-subtitle {
  font-size: 13px;
  color: #6b7280;
  margin: 4px 0 16px;
}

/* ===== Phone field ===== */
.signup-phone-group {
  display: flex;
  gap: 8px;
  width: 100%;
}

.signup-country-select {
  width: 110px !important;
  flex-shrink: 0;
}
.signup-country-select :deep(.ant-select-selector) {
  height: 40px !important;
  display: flex;
  align-items: center;
}

.signup-country-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.signup-country-flag {
  width: 22px;
  height: 14px;
  object-fit: cover;
  border-radius: 2px;
  flex-shrink: 0;
}
.signup-country-prefix {
  font-size: 14px;
  font-weight: 600;
  color: #1f1f1f;
}

.signup-phone-input {
  flex: 1;
  min-width: 0;
}

.signup-referral-icon {
  color: #E60001;
  font-size: 18px;
}

/* ===== Privacy ===== */
.signup-policy {
  margin: 8px 0 16px;
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

.signup-readmore {
  color: #1d4ed8;
  cursor: pointer;
}
.signup-readmore:hover {
  text-decoration: underline;
}

/* ===== Submit button ===== */
.signup-submit {
  background: #E60001 !important;
  border-color: #E60001 !important;
  height: 48px !important;
  font-weight: 600;
  font-size: 16px;
  border-radius: 999px !important;
}
.signup-submit:hover {
  background: #c2000f !important;
  border-color: #c2000f !important;
}

.signup-have-account {
  margin-top: 16px;
  text-align: center;
  font-size: 13px;
  color: #6b7280;
}
.signup-signin-link {
  color: #1d4ed8;
  margin-left: 6px;
}
.signup-signin-link:hover {
  text-decoration: underline;
}

/* ===== OTP step ===== */
.signup-otp-title {
  font-size: 16px;
  font-weight: 500;
  margin: 24px 0 16px;
  color: #1f1f1f;
}

.signup-otp-boxes {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.signup-otp-box {
  width: 100%;
  height: 48px;
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #f3f4f6;
  outline: none;
  transition: border-color 0.15s, background 0.15s;
}
.signup-otp-box:focus {
  border-color: #E60001;
  background: #ffffff;
  box-shadow: 0 0 0 2px rgba(230, 0, 1, 0.1);
}
.signup-otp-box--filled {
  background: #ffffff;
  border-color: #d1d5db;
}

.signup-otp-resend {
  margin: 16px 0 32px;
  font-size: 13px;
  color: #4b5563;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.signup-otp-resend-link {
  color: #E60001;
  cursor: pointer;
  font-weight: 500;
}
.signup-otp-resend-link:hover {
  text-decoration: underline;
}

.signup-submit--otp {
  margin-top: 12px;
}

/* ===== Terms & Conditions modal ===== */
.signup-terms-modal :deep(.ant-modal-body) {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 8px;
}
.signup-terms-body {
  white-space: pre-wrap;
  font-size: 14px;
  line-height: 1.7;
  color: #1f1f1f;
}
.signup-terms-footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  font-size: 12px;
  color: #6b7280;
}
.signup-terms-accept {
  background: #E60001 !important;
  border-color: #E60001 !important;
}
.signup-terms-accept:hover {
  background: #c2000f !important;
  border-color: #c2000f !important;
}
</style>
