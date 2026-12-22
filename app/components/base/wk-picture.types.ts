  // ─── Types ────────────────────────────────────────────────────────────────
  // Shape of one <source> entry. Mirrors the native HTML attributes 1:1
  // so anyone who knows <picture> can use this without learning a new DSL.
  export type ImageSource = {
    srcset: string; // required — comma-separated candidate list
    media?: string; // e.g. "(min-width: 768px)"
    type?: string; // e.g. "image/avif", "image/webp"
    sizes?: string; // slot size hint, usually set on <img> but allowed here
  };