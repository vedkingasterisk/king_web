export function approvedPath(url: string) {
  return (
    /^\/(?:[a-z0-9-]+\/)*$/.test(url) &&
    !/^\/(?:admin|seo|staff|api|login|preview|embed|error|404)\//.test(url)
  );
}
export const assetPath = (url: string) => /^\/(documents|videos)\/[\w/-]+\.(pdf|vtt|srt)$/i.test(url);
export const demoPortal = "https://demo.kingasterisk.com/";
export type Source = { url: string; title: string; heading: string; label: string; focus: string };
