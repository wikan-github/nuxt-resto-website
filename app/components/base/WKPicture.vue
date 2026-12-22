<script
  setup
  lang="ts"
>
  // ============================================================
  // WKPicture.vue — the image primitive
  //
  // WHY: A plain <img> shows a broken-image icon when the source is missing or 404s. 
  // This component guarantees a clean fallback in every failure
  // mode while preserving dev-time visibility into missing assets.
  // ============================================================
  import { drawPlaceholderToCanvas } from '../../utils/drawPlaceholderToCanvas';
  import type { ImageSource } from './wk-picture.types';


  // ─── Props mimicking HTML Picture and Image attributes────────────────────
  //ref: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture
  const props = withDefaults(
    defineProps<{
      src?: string | null; // fallback image — REQUIRED by <img>
      alt: string; // a11y text
      fallback?: string; // shown when src is missing or errors
      sources?: ImageSource[]; // optional responsive/format variants
      sizes?: string; // passed to <img> for srcset math
      loading?: "lazy" | "eager"; //passed to <img> for loading behavior
      decoding?: "sync" | "async" | "auto"; //passed to <img> for decoding behavior
      fetchpriority?: "high" | "low" | "auto"; //passed to <img> for fetch priority
      width?: number | string;   // pixel asli gambar, bila diketahui
      height?: number | string;  // pixel asli gambar, bila diketahui
    }>(),
    {
      fallback: "/images/placeholder.svg", // default fallback image (in case src is missing or fails)
      sources: () => [], 	// factory function so every instance gets its own array (no shared ref),
      loading: "lazy", //default to lazy loading performance optimization\
      decoding: "async",
      fetchpriority: "auto",
    },
  );



  // ─── Reactive state

  const failedSelectedImgUrl = ref(''); //el.currentSrc of the <img> taht failed to load. 
  const runtimePlaceholderSrc = ref('');
  const imgSrcFailed = ref(false);

  //boolean flag for failed loading <picture> -> <source> -> <srcset> 
  const pictureSourceFailed = ref(false);

  // Derived: is the CURRENT src the one that errored?
  // Automatically false when src changes — no watcher, no reset effect.
  // const failed = computed(() => !!props.src && failedSrc.value === props.src); //lazy

  // const isCurrentSrcFailed = computed(() => Boolean(normalizedImgUrl) && failedSrcUrl.value === props.src); //lazy

  //variabel reaktif untuk memaksa Vue merender ulang <img> saat terjadi kegagalan.
  const retryKey = ref(0);

  // Serialisasi sources menjadi string. 
  // Ini digunakan sebagai dependensi untuk watcher, karena array tidak dapat dibandingkan secara langsung.
  const sourcesKey = computed(() => JSON.stringify(props.sources));

  // ─── Watchers ─────────────────────────────────────────────────────────────
  //observes the component’s src and sources props   
  //so if parent change props.src or props.sources, 
  // it will trigger image rerendering
  watch(
    [() => props.src, sourcesKey],
    () => {
      failedSelectedImgUrl.value = ''; //reset
      runtimePlaceholderSrc.value = ''; //reset
      imgSrcFailed.value = false; //reset
      pictureSourceFailed.value = false; //reset
      //retryKey.value = 0; //retrykey is not reset, that could cause <img> to be reused by Vue, which is not what we want.
    },
    { deep: false, immediate: false }
  );

  // const shouldRenderPictureSources will always true if selected <picture source srcset> not failed to load and props.sources.length > 0, otherwise false.
  const shouldRenderPictureSources = computed(
    (): boolean =>
      // Boolean(normalizedImgSrc.value) &&
      // !isCurrentSrcFailed.value &&
      // pictureSourcesEnabled.value &&
      props.sources.length > 0 && !pictureSourceFailed.value
  );


  function handleLoad(event: Event) {
    //reports the image url currently loaded, for dev-time logging.
    if (!import.meta.dev) return;

    const img = event.target as HTMLImageElement;
    const loaded = img.currentSrc || img.src;

    const label = loaded.startsWith('data:')
      ? `${loaded.slice(0, 32)}… (${loaded.length} chars)`
      : loaded;

    console.log(`[WKPicture] loaded: ${label}`);
  }


  async function handleError(event: Event) {
    /* Alur handleError:
         Guard !el.isConnected: mengabaikan event dari <img> lama yang sudah dilepas Vue.

         Guard 0: jika el.src sama dengan runtimePlaceholderSrc, berhenti. Ini mencegah loop.

         Stage A: jika ada sources, belum ada <source> yang gagal, dan selectedImgUrl !== el.src, maka <source> ditandai gagal lalu <img> dibuat ulang tanpa element <source>.

         Stage B: jika src utama gagal (selectedImgUrl === el.src), fallback valid, dan el.src bukan fallback, maka imgSrcFailed = true dan <img> dibuat ulang dengan fallback.

         Stage C: jika semua gagal, placeholder dibuat lewat canvas, dengan pengecekan stale setelah await.
    */

    const el = event.target as HTMLImageElement;

    // Cegah pemrosesan event error yang datang terlambat 
    // dari elemen <img> lama yang sudah dilepas dari DOM
    // akibat pergantian :key="retryKey".
    if (!el.isConnected) return;


    //gunakan alamat image yang telah dipilih browser yaitu el.currentSrc
    const selectedImgUrl = el.currentSrc || '';

    // ── Guard 0: Terminal
    if (runtimePlaceholderSrc.value && el.src === runtimePlaceholderSrc.value) {
      //cegah infinite loop
      //el.src adalah atribut src elemen <img>
      /* 
      Jika handleError dipanggil lagi, 
      runtimePlaceholderSrc sudah terisi, dan URL gambar yang gagal (el.src) sama dengan placeholder itu, 
      maka fungsi langsung return. 
      Tidak ada retry dan tidak ada pembuatan placeholder baru.
       */
      if (import.meta.dev) {
        console.error('[WKPicture] Runtime placeholder image failed to load.');
      }
      return;
    }

    // Stage A — Kegagalan <source> pada <picture> → <source> → <srcset>
    if (
      props.sources.length > 0 && !pictureSourceFailed.value &&
      selectedImgUrl !== el.src
    ) {

      // force vue to recreate the <img> element with the same src, which will now be used as the fallback.
      //but if new <img> el is created, it will do <source> selection again, 
      //so we need to remove the <source> el from DOM, so that the browser will not select <source> again, and it will use <img src> as fallback.
      //the v-if="shouldRenderPictureSources" will remove the <source> el from DOM, so that the browser will not select <source> again, 
      // and it will use <img src> as fallback. 
      //the shouldRenderPictureSurces will be recomputed to false 
      // when the ractive property pictureSourceFailed.value changed to true 
      //tandai bahwa <source srcset> yang gagal 
      pictureSourceFailed.value = true;
      retryKey.value++; //
      if (import.meta.dev) {
        console.error(`Stage A: WKPicture failed load: \n ${selectedImgUrl}`
        );
      }
      return;
    }


    // ── Stage B: Kegagalan primary `src` -> beralih ke `props.fallback`
    const fallbackSrc = props.fallback;

    /* Selama menunggu, fungsi melakukan await drawPlaceholderToCanvas(...)
    parent bisa saja mengganti props.src, 
    sehingga normalizedImgSrc.value ikut berubah. 
    Jika placeholder lama tetap diterapkan setelah src baru masuk, 
    gambar yang tampil tidak sesuai dengan src yang sekarang 
    oleh karena itu <img src> perlu dibuat snapshotnya dari nilai normalizedImgSrc.value saat ini,
    */
    const primarySrcAtFailure = normalizedImgSrc.value;

    // Normalize fallback URL for comparison with the absolute el.src.
    // const fallbackUrl = new URL(fallbackSrc, el.ownerDocument.baseURI).href;
    let fallbackUrl = '';

    // Bungkus `new URL(...)` dalam try/catch karena handleError bersifat async;
    // jika `props.fallback` berisi string URL tidak valid, 
    // tidak akan terjadi unhandled rejection
    // dan alur langsung turun ke Stage C.

    try {
      fallbackUrl = new URL(fallbackSrc, el.ownerDocument.baseURI).href;
    } catch {
      fallbackUrl = '';
    }

    //tambahkan pengecekan `fallbackUrl` tidak kosong sebelum membandingkan dengan `el.src`
    if (primarySrcAtFailure && selectedImgUrl === el.src && fallbackUrl && el.src !== fallbackUrl) {
      failedSelectedImgUrl.value = selectedImgUrl;
      imgSrcFailed.value = true;

      // Tandai sumber <picture> gagal agar komponen beralih ke sumber cadangan.
      pictureSourceFailed.value = true;

      //trigger vue re-render <img> with fallback src
      retryKey.value++;
      if (import.meta.dev) {
        console.error(`Stage B: WKPicture failed load: \n ${selectedImgUrl}`
        );
      }
      return;
    }

    // ── Stage C: Upaya terakhir -> render placeholder kanvas secara runtime 
    failedSelectedImgUrl.value = selectedImgUrl;
    if (import.meta.dev) {
      console.error(`Stage C: WKPicture failed load: \n ${failedSelectedImgUrl.value}`);
    }

    try {
      const placeholderSrc = await drawPlaceholderToCanvas(el, { title: el.alt });
      // Do not apply a stale placeholder 
      // if the parent changed the image while rendering.
      if (
        normalizedImgSrc.value === primarySrcAtFailure &&
        props.fallback === fallbackSrc &&
        failedSelectedImgUrl.value === selectedImgUrl
      ) {
        //Pastikan semua elemen <source> ikut dimatikan saat placeholder runtime diterapkan, 
        // agar tidak ada <source> tersisa yang merebut seleksi gambar.
        pictureSourceFailed.value = true;
        runtimePlaceholderSrc.value = placeholderSrc;
        retryKey.value++;
      }
    } catch (error) {
      console.warn('WKPicture Could not render the runtime placeholder.', error);
    }
  }

  // ─── Normalized src ───────────────────────────────────────────────────────
  // Trim whitespace and convert empty string to null. This is the "real" src  
  const normalizedImgSrc = computed(() => props.src?.trim() || '');

  // Use the fallback for an empty or failed primary src; 
  // use the generated image if both fail.
  const resolvedImgSrc = computed(() => {
    const src: string = normalizedImgSrc.value;
    if (runtimePlaceholderSrc.value) return runtimePlaceholderSrc.value;
    if (!src || imgSrcFailed.value) return props.fallback;
    return src;
  });


</script>
<template>
  <!-- <picture> is a selector, not a renderer: it must WRAP the <img>.
       If the <img> is a sibling, the whole element does nothing. -->
  <picture>
    <!-- Guarded block: sources are only considered when we have a valid src.
         Without this, the browser may resolve a <source> and bypass fallback. -->
    <template v-if="shouldRenderPictureSources">
      <source
        v-for="(s, i) in sources"
        :key="i"
        :srcset="s.srcset"
        :media="s.media"
        :type="s.type"
        :sizes="s.sizes"
      />
    </template>

    <!-- The <img> is mandatory and must be the last child of <picture>.
         It's what actually renders and carries alt/class/error handling. -->
    <!-- :key="retryKey" force re-render on retry  -->
    <!-- :key="retryKey" adalah petunjuk khusus untuk Vue, bukan atribut HTML biasa. 
            retryKey awalnya 0; saat kode menjalankan retryKey.value++, key berubah. 
            Vue lalu menganggap <img> lama berbeda dan menggantinya dengan elemen <img> baru. -->
    <!-- Ordering rule for sources: 
           if <source> element is present,
           browsers pick the first matching <source> top-to-bottom.
           Put the most modern format (avif) and the widest breakpoint first; 
            <img src> is the final fallback. 
            -->
    <img
      :key="retryKey"
      :src="resolvedImgSrc"
      :sizes="sizes"
      :alt="alt"
      :loading="loading"
      :decoding="decoding"
      class="app-image"
      @error="handleError"
      @load="handleLoad"
      :fetchpriority="fetchpriority"
      :width="width"
      :height="height"
    />
  </picture>

</template>
<style scoped>
.app-image {
  /* Images are inline by default — they sit on the text baseline,
     creating a mysterious 4px gap below. `block` removes it. */
  display: block;

  /* Fill the container width. Combined with the parent's sizing,
     this makes AppImage behave predictably inside flex and grid
     layouts. */
  width: 100%;

  /* Fill the container height. Without this, a flex parent might
     shrink or stretch the image unexpectedly. */
  height: 100%;

  /* The critical one: fill the container while preserving the
     image's aspect ratio. Crops the overflow instead of
     stretching (fill) or letterboxing (contain).
     Photos look professional; faces don't distort. */
  object-fit: cover;
}
</style>
