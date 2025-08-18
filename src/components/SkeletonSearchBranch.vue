<template>
  <div class="skeleton-container">
    <div v-for="n in 8" :key="n" class="skeleton-item">
      <div class="skeleton-content">
        <div class="skeleton-badge"></div>
        <div class="skeleton-text-lines">
          <div class="skeleton-line skeleton-line-primary"></div>
          <div class="skeleton-line skeleton-line-secondary"></div>
        </div>
      </div>
      <div class="skeleton-copy-button"></div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-container {
  width: 100%;
  height: 400px;
  min-width: 650px;
  overflow-y: auto;
  padding: 0 4px;
}

.skeleton-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #e5e5e5;
  animation: pulse 1.5s ease-in-out infinite;
}

.skeleton-content {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 12px;
}

.skeleton-badge {
  width: 80px;
  height: 24px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}

.skeleton-text-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.skeleton-line {
  height: 16px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}

.skeleton-line-primary {
  width: 70%;
}

.skeleton-line-secondary {
  width: 50%;
}

.skeleton-copy-button {
  width: 24px;
  height: 24px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

/* Staggered animation delay for more natural effect */
.skeleton-item:nth-child(1) { animation-delay: 0s; }
.skeleton-item:nth-child(2) { animation-delay: 0.1s; }
.skeleton-item:nth-child(3) { animation-delay: 0.2s; }
.skeleton-item:nth-child(4) { animation-delay: 0.3s; }
.skeleton-item:nth-child(5) { animation-delay: 0.4s; }
.skeleton-item:nth-child(6) { animation-delay: 0.5s; }
.skeleton-item:nth-child(7) { animation-delay: 0.6s; }
.skeleton-item:nth-child(8) { animation-delay: 0.7s; }
</style>

<script setup>
// No props or reactive data needed for this skeleton component
</script>