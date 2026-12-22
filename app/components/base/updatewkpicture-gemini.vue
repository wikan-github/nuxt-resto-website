<template>
  <div>

  </div>
</template>

<script
  lang="ts"
  setup
>
  //handleError — source, primary, fallback, then runtime placeholder
  // ─── Error handler ────────────────────────────────────────────────────────
  // Disable failed <source> candidates, then try the primary src and fallback.
  async function handleError(event: Event) {
    const el = event.target as HTMLImageElement;

    // [BARU] Cegah pemrosesan event error yang datang terlambat dari elemen <img>
    // lama yang sudah dilepas dari DOM akibat pergantian :key="retryKey".
    if (!el.isConnected) return;

    //(property) HTMLImageElement.currentSrc: string

    // The currentSrc read-only property of the HTMLImageElement interface indicates the URL of the image selected by the browser to load.
    //HTMLImageElement.currentSrc is the browser-selected final URL after evaluating the <picture>/<source> candidates and the <img src> fallback.

    const imgUrl = el.currentSrc || '';

    // ── Guard 0: Terminal ─────────────────────────────────────────────────
    // [DIHAPUS]: if (runtimePlaceholderSrc.value && imgUrl === runtimePlaceholderSrc.value) {
    // [DIUBAH] Gunakan `el.src` (bukan `imgUrl` / `el.currentSrc`) agar jika placeholder
    // gagal dengan `currentSrc` kosong, penjagaan ini tetap cocok dan mencegah infinite loop.
    if (runtimePlaceholderSrc.value && el.src === runtimePlaceholderSrc.value) {
      if (import.meta.dev) {
        console.error('[WKPicture] Runtime placeholder image failed to load.');
      }
      return;
    }

    // ── Stage A: Kegagalan <source> pada <picture> ────────────────────────
    // make sure it was a selected <picture> -> <source> -> <srcset> that failed, not the <img> -> src property itself.
    if (
      props.sources.length > 0 && !pictureSourceFailed.value &&
      imgUrl !== el.src
      //failedImageUrl !== normalizedImgSrc.value cek belakangan, bisa jadi <img src> memiliki url yang sama dengan salah satu <source set> yang gagal,
    ) {
      // pictureSourcesEnabled.value = false;

      // force vue to recreate the <img> element with the same src, which will now be used as the fallback.
      //but if new <img> el is created, it will do <source> selection again, 
      //so we need to remove the <source> el from DOM, so that the browser will not select <source> again, and it will use <img src> as fallback.
      //the v-if="shouldRenderPictureSources" will remove the <source> el from DOM, so that the browser will not select <source> again, 
      // and it will use <img src> as fallback. 
      //the shouldRenderPictureSurces will be recomputed to false 
      // when the ractive property pictureSourceFailed.value changed to true 
      //flag untuk menandai bahwa selected <source srcset> gagal 
      pictureSourceFailed.value = true;
      retryKey.value++;
      if (import.meta.dev) {
        console.error(`Selected WKPicture source image failed to load : ${imgUrl}`,
          `\nRetrying with <img src> fallback: ${resolvedImgSrc.value}`
        );
      }

      return; //stage 1 handled, exit function, do not continue to stage 2
    }

    // ── Stage B: Kegagalan primary `src` -> beralih ke `props.fallback` ───
    const primarySrcAtFailure = normalizedImgSrc.value; //trimmed props.src or empty string if missing
    const fallbackSrc = props.fallback;

    // Normalize fallback URL for comparison with the absolute el.src.
    // [DIHAPUS]: const fallbackUrl = new URL(fallbackSrc, el.ownerDocument.baseURI).href;
    // [DIUBAH] Bungkus `new URL(...)` dalam try/catch karena handleError bersifat async;
    // jika `props.fallback` berisi string URL tidak valid, tidak akan terjadi unhandled rejection
    // dan alur langsung turun ke Stage C.
    let fallbackUrl = '';
    try {
      fallbackUrl = new URL(fallbackSrc, el.ownerDocument.baseURI).href;
    } catch {
      fallbackUrl = '';
    }

    // [DIUBAH] Tambahkan pengecekan `fallbackUrl` tidak kosong sebelum membandingkan dengan `el.src`
    if (primarySrcAtFailure && imgUrl === el.src && fallbackUrl && el.src !== fallbackUrl) {
      failedImgSrc.value = imgUrl;
      primarySrcFailed.value = true;
      retryKey.value++;
      return;
    }

    // ── Stage C: Upaya terakhir -> render placeholder kanvas secara runtime 
    failedImgSrc.value = imgUrl;
    if (import.meta.dev) {
      console.error(`[WKPicture] image src failed: ${failedImgSrc.value}`);
      console.warn('[WKPicture] Both image sources failed; rendering a runtime placeholder.');
    }

    try {
      const placeholderSrc = await drawPlaceholderToCanvas(el, { title: el.alt });
      // Do not apply a stale placeholder if the parent changed the image while rendering.
      if (
        normalizedImgSrc.value === primarySrcAtFailure &&
        props.fallback === fallbackSrc &&
        failedImgSrc.value === imgUrl
      ) {
        // [BARU] Pastikan semua elemen <source> ikut dimatikan saat placeholder
        // runtime diterapkan, agar tidak ada <source> tersisa yang merebut seleksi gambar.
        pictureSourceFailed.value = true;

        runtimePlaceholderSrc.value = placeholderSrc;
        retryKey.value++;
      }
    } catch (error) {
      console.error('[WKPicture] Could not render the runtime placeholder.', error);
    }
  }
</script>

<style>

</style>