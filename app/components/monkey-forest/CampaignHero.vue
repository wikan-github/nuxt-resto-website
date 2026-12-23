<script
  lang="ts"
  setup
>
  // Komponen WKPicture: gambar responsif dengan fallback bertingkat dan placeholder runtime.
  import WKPicture from '../base/WKPicture.vue';
  // Tipe untuk satu entri <source> (srcset, media, type, sizes). Diimpor sebagai type saja, tidak masuk bundle.
  import type { ImageSource } from '../base/wk-picture.types.ts';

  // Daftar <source> untuk <picture>. Satu entri dengan srcset berdescriptor lebar (w).
  // Browser memilih kandidat yang paling pas berdasarkan lebar tampilan (sizes) dan DPR perangkat.
  const rewardImages: ImageSource[] = [
    {
      // Tiga varian WebP dari master 3:2 (1248 × 832), semuanya tanpa upscale.
      srcset: '/images/Monkey-Forest-Reward-480.webp 480w, /images/Monkey-Forest-Reward-768.webp 768w, /images/Monkey-Forest-Reward-1200.webp 1200w',
      // Hero selebar layar (di dalam bingkai max-width mobile).
      sizes: '(max-width: 430px) 100vw, 430px',
      type: 'image/webp',
    },
  ];

  // src utama <img>. Dipakai jika tidak ada <source> yang cocok atau didukung browser.
  const fallbackImg: string = '/images/Monkey-Forest-Reward-1200.webp';
  // Teks alternatif untuk aksesibilitas, juga dipakai sebagai judul placeholder runtime.
  const alt = 'Tropical View Ubud Reward';
</script>

<template>
  <!-- Section pembungkus hero dengan padding samping sesuai bingkai mockup. -->
  <section class="hero_image_container">
    <!-- Wadah media: rasio 3:2 + sudut membulat (rounded) sesuai Preview Mockup. -->
    <div class="hero__media">
      <WKPicture
        id="reward_img"
        :src="fallbackImg"
        :sources="rewardImages"
        :alt="alt"
        width="1200"
        height="800"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />
      <!-- Lapisan gradient tipis di bagian bawah gambar. -->
      <div
        id="overlay_shape"
        class="hero__overlay"
        aria-hidden="true"
      ></div>
    </div>
  </section>
</template>

<style
  scoped
  lang="css"
>
/* ---------- HERO CONTAINER ---------- */

.hero_image_container {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  /* Padding samping agar bingkai hijau gelap di sekeliling gambar terlihat */
  /*padding: 0 8px;*/
}

.hero__media {
  position: relative;
  width: 100%;
  /* Mengunci rasio 3:2 sesuai master file 1200x800 */
  aspect-ratio: 3 / 2;
  /* Sudut membulat sesuai wireframe Preview Mockup */
 /* border-radius: 12px; */
  overflow: hidden;
  line-height: 0;
  background-color: #033323;
}

/* #reward_img adalah elemen <picture> (root komponen, atribut id diteruskan). */
.hero__media :deep(#reward_img),
.hero__media :deep(picture),
.hero__media :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* Overlay gradient halus di bagian bawah untuk transisi ke kartu di bawahnya. */
.hero__overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: linear-gradient(
    to bottom,
    rgba(3, 72, 51, 0) 0%,
    rgba(3, 72, 51, 0.08) 55%,
    rgba(2, 48, 34, 0.45) 85%,
    rgba(1, 21, 15, 0.72) 100%
  );
}
</style>