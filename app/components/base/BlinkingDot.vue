<template>
  <div
    class="pulse-dot-container"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <!-- Ring 1 -->
    <div
      class="pulse-dot-ping"
      :style="{
        borderColor: pingColor,
        animationDuration: `${speed}s`,
        animationDelay: '0s',
      }"
    ></div>

    <!-- Ring 2 -->
    <div
      class="pulse-dot-ping"
      :style="{
        borderColor: pingColor,
        animationDuration: `${speed}s`,
        animationDelay: `${speed / 3}s`,
      }"
    ></div>

    <!-- Ring 3 -->
    <div
      class="pulse-dot-ping"
      :style="{
        borderColor: pingColor,
        animationDuration: `${speed}s`,
        animationDelay: `${(speed * 2) / 3}s`,
      }"
    ></div>

    <!-- Center Solid Dot -->
    <div
      class="pulse-dot"
      :style="{
        backgroundColor: color,
        width: `${size}px`,
        height: `${size}px`,
      }"
    ></div>
  </div>
</template>

<script setup>
defineProps({
  size: {
    type: Number,
    default: 10,
  },
  color: {
    type: String,
    default: '#1b8a44',
  },
  pingColor: {
    type: String,
    default: '#1b8a44',
  },
  speed: {
    type: Number,
    default: 2.4,
  },
})
</script>

<style scoped>
.pulse-dot-container {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pulse-dot-ping {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid;
  background-color: transparent;
  animation: ping cubic-bezier(0, 0, 0.2, 1) infinite;
}

.pulse-dot {
  position: relative;
  border-radius: 50%;
}

@keyframes ping {
  0% {
    transform: scale(1);
    opacity: 0.9;
  }
  75%,
  100% {
    transform: scale(3.8);
    opacity: 0;
  }
}
</style>