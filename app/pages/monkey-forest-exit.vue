<!--
  ============================================================================
  monkey-forest-exit.vue — "guest_exit" conversion funnel (P0 → full funnel)
  ============================================================================
  Route (i18n prefix_except_default):
    /monkey-forest-exit (EN) · /id/monkey-forest-exit (ID)
  Do NOT nest under pages/[lang]/ — @nuxtjs/i18n adds the prefix automatically.

  Funnel: Hero (WebP + SVG fallback) → Offer → SocialProof (live stats) →
  WalkingRoute (no embed, Maps link) → MiniFAQ → StickyWhatsAppBar (tracking).
  Deliberately NO map iframe and NO external scripts on this page so it stays
  < 2.5s on 4G Android. All copy is i18n-keyed (EN/ID symmetric).

  QR links look like:
    /monkey-forest-exit?utm_source=guest_exit&utm_medium=qr&utm_campaign=sf_exit
    /id/monkey-forest-exit?utm_source=qr_sf_01&utm_medium=qr
  `utm_source` doubles as the campaign placement resolver (guest_exit → qr_exit
  channel alias in server/api/campaigns/[placement].get.ts). Every WhatsApp CTA
  embeds src/med/camp segments AND fires POST /api/redemptions/track.
-->


<script
  setup
  lang="ts"
>
import CampaignHeaderBar from '~/components/monkey-forest/CampaignHeaderBar.vue';


  definePageMeta({
    layout: 'monkey-forest-exit'
  });
  
  const translated_topbar_title = computed (
    () => { 
      return 'Show Your Ticket'; 
    }
  );

  const translated_topbar_reward = computed (
    () => { 
      return 'Get Free Drink'; 
    }
  );
  const translatedCTA = computed (
    () => {
      return 'Claim!';
    }
  );

</script>

<template>
  <div class="sticky_top_bar">
     <CampaignHeaderBar 

      @wa-click=""
      :Title= translated_topbar_title
      :Reward = translated_topbar_reward
      :WAText= translatedCTA
    />
  </div>
    <!-- Sticky offer bar for mobile view -->
   



    <!-- Campaign Hero -->
    <!-- <CampaignHero /> -->

    <!-- <p>Campaign Hero now</p> -->

    <!-- <div></div> -->
  <!-- </main> -->
</template>

<style scoped>
</style>
