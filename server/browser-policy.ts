import type { FastifyReply } from "fastify";

// Shared by the full server and the read-only Hostinger preview. The TLS edge
// owns HTTP redirects. Do not infer HTTPS from untrusted forwarded headers.
export function browserPolicy(
  res: FastifyReply, path: string, https: boolean,
  assetOrigin = "", storageOrigin = "", application = "",
) {
  if (https) res.header("Strict-Transport-Security", "max-age=31536000");
  // Only the public homepage embeds the interactive VICIdial portal.
  const demoFrame =
    path === "/" || path === "/index.html"
      ? " https://demo.kingasterisk.com"
      : "";
  res
    .header("Permissions-Policy", "camera=(), geolocation=(), payment=(), usb=()")
    .header("X-Frame-Options", "SAMEORIGIN")
    .header("X-Content-Type-Options", "nosniff")
    .header("Referrer-Policy", "strict-origin-when-cross-origin")
    .header(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data: blob: " +
        assetOrigin +
        "; media-src 'self' https://kingasterisk.com " +
        assetOrigin +
        "; connect-src 'self' " +
        storageOrigin +
        " " +
        application +
        "; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://maps.google.com" +
        demoFrame +
        "; form-action 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
    );
}

export function publicAsset(path: string) {
  const parts = path.split("/");
  if (!parts.every(part => part && !part.startsWith(".") && !/[\\%]/.test(part))) return false;
  switch (parts[0]) {
    case "assets": return path === "assets/sora-public.json" || /\.(?:css|js|woff2?|png|jpe?g|svg|gif|webp|avif)$/i.test(path);
    case "images": return /\.(?:png|jpe?g|svg|gif|webp|avif|ico)$/i.test(path);
    case "videos": return /\.(?:mp4|webm|jpg|png|webp|vtt|srt)$/i.test(path);
    case "documents": return /\.(?:pdf|png|jpg|webp)$/i.test(path);
    default: return false;
  }
}
