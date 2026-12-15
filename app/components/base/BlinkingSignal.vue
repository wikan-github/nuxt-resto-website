<template>
  <span
    class="target-dot-wrapper"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="target-dot-svg"
    >
      <!-- Outer Ring -->
      <circle
        cx="20"
        cy="20"
        r="17.5"
        :stroke="color"
        stroke-width="2.5"
        :class="{ 'ring-pulse-outer': animated }"
        :style="{ animationDuration: `${speed}s` }"
      />
      <!-- Middle Ring -->
      <circle
        cx="20"
        cy="20"
        r="11.5"
        :stroke="color"
        stroke-width="2.5"
        :class="{ 'ring-pulse-middle': animated }"
        :style="{ animationDuration: `${speed}s` }"
      />
      <!-- Solid Center Dot -->
      <circle
        cx="20"
        cy="20"
        r="5.5"
        :fill="color"
      />
    </svg>
  </span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
    color?: string
    speed?: number
    animated?: boolean
  }>(),
  {
    size: 38,
    color: '#1b8a44',
    speed: 2,
    animated: true,
  }
)
</script>

<style scoped>
.target-dot-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.target-dot-svg {
  display: block;
  overflow: visible;
}

.ring-pulse-outer,
.ring-pulse-middle {
  transform-origin: 20px 20px;
  animation: target-pulse ease-in-out infinite;
}

.ring-pulse-middle {
  animation-delay: 0.25s;
}

@keyframes target-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.06);
    opacity: 0.75;
  }
}
</style>