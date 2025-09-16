<template>
  <div class="device-info-debug">
    <h3>Device Information Debug</h3>
    <div class="info-grid">
      <div class="info-item">
        <strong>Device ID:</strong>
        <code>{{ deviceInfo.deviceId }}</code>
      </div>
      <div class="info-item">
        <strong>Platform:</strong>
        <span>{{ deviceInfo.platform }}</span>
      </div>
      <div class="info-item">
        <strong>User Agent:</strong>
        <span>{{ deviceInfo.userAgent.substring(0, 50) }}...</span>
      </div>
      <div class="info-item">
        <strong>Language:</strong>
        <span>{{ deviceInfo.language }}</span>
      </div>
      <div class="info-item">
        <strong>Online:</strong>
        <span>{{ deviceInfo.onLine ? 'Yes' : 'No' }}</span>
      </div>
      <div class="info-item">
        <strong>Timestamp:</strong>
        <span>{{ deviceInfo.timestamp }}</span>
      </div>
    </div>
    
    <div class="actions">
      <button @click="refreshInfo" class="refresh-btn">
        🔄 Refresh Info
      </button>
      <button @click="resetDeviceId" class="reset-btn">
        🆔 Reset Device ID
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getDeviceInfo, resetDeviceId as resetId, logDeviceInfo } from '../utils/deviceInfo.js'

const deviceInfo = ref(getDeviceInfo())

const refreshInfo = () => {
  deviceInfo.value = getDeviceInfo()
  logDeviceInfo()
}

const resetDeviceId = () => {
  resetId()
  deviceInfo.value = getDeviceInfo()
  console.log('🔄 Device ID reset and regenerated')
}

onMounted(() => {
  logDeviceInfo()
})
</script>

<style scoped>
.device-info-debug {
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #f9f9f9;
  font-family: 'Courier New', monospace;
}

.info-grid {
  display: grid;
  gap: 10px;
  margin: 15px 0;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.info-item strong {
  min-width: 120px;
  color: #333;
}

.info-item code {
  background: #e8e8e8;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #d63384;
}

.actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.refresh-btn, .reset-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.refresh-btn {
  background: #0d6efd;
  color: white;
}

.reset-btn {
  background: #dc3545;
  color: white;
}

.refresh-btn:hover {
  background: #0b5ed7;
}

.reset-btn:hover {
  background: #bb2d3b;
}
</style>
