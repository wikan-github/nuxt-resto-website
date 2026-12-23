<!--
  ============================================================================
  monkey-forest-exit.vue — "guest_exit" conversion funnel (P0 → full funnel)
  ============================================================================
  Route (i18n prefix_except_default):
    /monkey-forest-exit (EN) · /id/monkey-forest-exit (ID)
  Do NOT nest under pages/[lang]/ — @nuxtjs/i18n adds the prefix automatically.
-->

<script
  setup
  lang="ts"
>
import CampaignHeaderBar from '~/components/monkey-forest/CampaignHeaderBar.vue';
import CampaignHero from '~/components/monkey-forest/CampaignHero.vue';

definePageMeta({
  layout: 'monkey-forest-exit'
});

const translated_topbar_title = computed(() => 'Show Your Ticket');
const translated_topbar_reward = computed(() => 'Get Free Drink');
const translatedCTA = computed(() => 'Claim!');

const wa_click = () => {
  return window.open(
    'https://wa.me/6281238047259?text=Hello%20Monkey%20Forest%20Team,%20I%20would%20like%20to%20claim%20my%20free%20drink!',
    '_blank'
  );
};

const gps_click = () => {
  return window.open(
    'https://maps.google.com/?q=Tropical+View+Cafe+Ubud',
    '_blank'
  );
};
</script>

<template>
  <div class="campaign-shell">
    <!-- 1. Sticky Top Bar -->
    <div class="sticky_top_bar">
      <CampaignHeaderBar
        @wa-click="wa_click"
        :Title="translated_topbar_title"
        :Reward="translated_topbar_reward"
        :WAText="translatedCTA"
      />
    </div>

    <!-- 2. Konten Utama -->
    <!-- <main class="campaign-main"> -->
      <!-- Hero Banner -->
       <CampaignHero class="campaign_image_container"/>

      <!-- 3. Kartu Instruksi: "Just Finish Monkey Forest!" + QR Code -->
      <section class="card-section">
        <div class="steps-card">
          <div class="steps-card__header">
            <h2 class="steps-card__title">Just Finish Monkey Forest!</h2>
          </div>

          <div class="steps-card__body">
            <ol class="steps-list">
              <li class="steps-list__item">
                <span class="steps-list__badge">1</span>
                <span class="steps-list__text">Photo Ticket / Screenshot Page</span>
              </li>
              <li class="steps-list__item">
                <span class="steps-list__badge">2</span>
                <span class="steps-list__text">Walk 50m to Tropical View</span>
              </li>
              <li class="steps-list__item">
                <span class="steps-list__badge">3</span>
                <span class="steps-list__text steps-list__text--highlight">Get Your Reward</span>
              </li>
            </ol>

            <div class="steps-card__qr" aria-label="QR Code klaim reward">
              <!-- Ganti dengan komponen/gambar QR Code asli -->
              <svg viewBox="0 0 24 24" class="qr-placeholder" fill="currentColor">
                <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm2-2h2v2h-2v-2zm2 4h2v2h-2v-2zm-4 2h2v2h-2v-2z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Slot Paket Pengunjung (Monkey Brunch & Monkey Massage) -->
      <section class="card-section">
        <div class="package-placeholder">
          <!-- TODO: Pasang komponen Monkey Forest Visitor Package (Monkey Brunch Rp 100.000 & Monkey Massage Rp 95.000) -->
          <p class="package-placeholder__label">Monkey Forest Visitor Package</p>
        </div>
      </section>
    <!-- </main> -->

    <!-- 5. Sticky Bottom Bar: 50m | Direct Me | GPS -->
    <footer class="sticky-bottom-bar">
      <div class="bottom-bar__distance">
        <span aria-hidden="true">🚶</span>
        <span class="bottom-bar__dots" aria-hidden="true">••••</span>
        <span class="bottom-bar__text">50m</span>
      </div>
      <div class="bottom-bar__divider" aria-hidden="true"></div>
      <button type="button" class="bottom-bar__cta" @click="gps_click">
        <span class="bottom-bar__cta-label">Direct Me</span>
        <span class="bottom-bar__gps-pill">GPS</span>
      </button>
    </footer>
  </div>
</template>

<style scoped>
.campaign-shell {
  min-height: 100vh;
  max-width: 430px;
  margin: 0 auto;
  background-color: var(--color-campaign-shell, #1c3525);
  display: flex;
  flex-direction: column;
  padding-bottom: 68px; /* ruang untuk sticky bottom bar */
}

.sticky_top_bar {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: var(--color-campaign-shell, #1c3525);
  padding: 6px 8px 0px 8px;
}

.campaign_image_container {
    border: 1px solid white;
    margin: 10px;
    border-radius: 12px;
    overflow: hidden;
}
.campaign-main {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

/* ---------- STEPS CARD ---------- */
.card-section {
  padding: 0 8px;
}

.steps-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
}

.steps-card__header {
  background-color: #f0fdf4;
  border: 1px solid #15803d;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
}

.steps-card__title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.steps-card__body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.steps-list {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.steps-list__item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.steps-list__badge {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 9999px;
  background-color: #15803d;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.steps-list__text {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.25;
}

.steps-list__text--highlight {
  color: #15803d;
}

.steps-card__qr {
  flex-shrink: 0;
  width: 88px;
  height: 88px;
  border: 1.5px solid #334155;
  border-radius: 8px;
  padding: 6px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qr-placeholder {
  width: 100%;
  height: 100%;
  color: #0f172a;
}

/* ---------- PACKAGE PLACEHOLDER ---------- */
.package-placeholder {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 16px;
  min-height: 180px;
}

.package-placeholder__label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

/* ---------- STICKY BOTTOM BAR ---------- */
.sticky-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 430px;
  z-index: 40;
  background-color: #dcfce7;
  border-top: 1px solid #86efac;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.bottom-bar__distance {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  color: #0f172a;
  font-size: 14px;
}

.bottom-bar__dots {
  color: #15803d;
  letter-spacing: 2px;
  font-size: 12px;
}

.bottom-bar__divider {
  width: 1px;
  height: 24px;
  background-color: #86efac;
}

.bottom-bar__cta {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
}

.bottom-bar__cta-label {
  font-size: 15px;
  font-weight: 800;
  color: #15803d;
}

.bottom-bar__gps-pill {
  border: 1.5px solid #15803d;
  background-color: #f0fdf4;
  color: #0f172a;
  font-size: 12px;
  font-weight: 800;
  padding: 4px 12px;
  border-radius: 9999px;
}
</style>
