<script setup lang="ts">
import BlinkingDot from '../base/BlinkingDot.vue'

const props = withDefaults(
  defineProps<{
    Title?: string
    Reward?: string
    WAText?: string
  }>(),
  {
    Title: 'Show Your Ticket',
    Reward: 'Get Free Drink',
    WAText: 'Claim!',
  }
)

const displayedTitle = computed(() => props.Title?.trim() || 'Show Your Ticket')
const displayedReward = computed(() => props.Reward?.trim() || 'Get Free Drink')
const displayedWAText = computed(() => props.WAText?.trim() || 'Claim!')

const emits = defineEmits<{
  'wa-click': []
}>()
</script>

<template>
  <!-- Sticky outer wrapper matching the dark forest page background -->
  <header class="stickybar_wrapper">
    <div class="stickybar_container">
      <!-- 1. Left Slot: Concentric Target / BlinkingDot Icon -->
      <div class="header_icon" aria-hidden="true">
        <BlinkingDot />
      </div>

      <!-- 2. Center-Left Slot: Stacked Offer Copy -->
      <div class="header_offer">
        <p class="offer_title">{{ displayedTitle }}</p>
        <p class="offer_reward">{{ displayedReward }}</p>
      </div>

      <!-- 3. Center-Right Slot: Vertical Divider -->
      <div class="header_vertical_divider" aria-hidden="true"></div>

      <!-- 4. Right Slot: WhatsApp Claim CTA Button -->
      <button
        type="button"
        class="whatsapp_claim_button"
        :aria-label="`${displayedWAText} - ${displayedTitle}`"
        @click="emits('wa-click')"
      >
        <span class="wa_icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
            />
          </svg>
        </span>
        <span class="wa_text">{{ displayedWAText }}</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
/* Outer sticky bar: keeps the dark forest frame around the mint pill */
.stickybar_wrapper {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--color-forest, #1a2e22);
  padding: 10px 12px;
}

/* Rounded light-mint pill divided into 4 horizontal columns */
.stickybar_container {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 1px auto;
  align-items: center;
  gap: 12px;
  background: #dcf0e3;
  border-radius: 14px;
  padding: 10px 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}

/* 1. Left Icon Slot */
.header_icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
}

/* 2. Center-Left Text Stack */
.header_offer {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  line-height: 1.2; /* it stacked, give space between line */
}

.offer_title {
  margin: 0;
  font-size: clamp(0.95rem, 4.2vw, 1.15rem);
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.offer_reward {
  margin: 2px 0 0;
  font-size: clamp(0.85rem, 3.6vw, 1rem);
  font-weight: 500;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 3. Center-Right Vertical Divider */
.header_vertical_divider {
  width: 1px;
  height: 36px;
  background: rgba(15, 23, 42, 0.25);
}

/* 4. Right WhatsApp CTA Button */
.whatsapp_claim_button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #1b8a44;
  color: #ffffff;
  border: none;
  border-radius: 11px;
  padding: 10px 16px;
  min-height: 44px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.1s ease;
}

.whatsapp_claim_button:hover {
  background: #157337;
}

.whatsapp_claim_button:active {
  transform: scale(0.97);
}

.wa_icon {
  display: inline-flex;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.wa_icon svg {
  width: 100%;
  height: 100%;
}

.wa_text {
  font-size: clamp(0.95rem, 4vw, 1.1rem);
  font-weight: 800;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

/* Ultra-narrow screens (e.g., 320px–360px) */
@media (max-width: 360px) {
  .stickybar_container {
    grid-template-columns: 36px minmax(0, 1fr) 1px auto;
    gap: 8px;
    padding: 8px 10px;
  }

  .header_icon {
    width: 36px;
    height: 36px;
  }

  .whatsapp_claim_button {
    padding: 8px 12px;
    gap: 6px;
  }

  .wa_icon {
    width: 18px;
    height: 18px;
  }
}
</style>