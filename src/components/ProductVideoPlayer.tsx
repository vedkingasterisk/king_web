import { useState } from "react";
import { ArrowUpRight, CirclePlay } from "lucide-react";

export function ProductVideoPlayer({ label, image, video, showLink = true }: {
  showLink?: boolean;
  label: string;
  image: string;
  video: { id: string; start?: number };
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <div data-video-frame className="mt-6 aspect-video overflow-hidden rounded-2xl bg-midnight">
        {playing ? (
          <iframe
            title={`${label} video walkthrough`}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1${video.start ? `&start=${video.start}` : ""}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full"
          />
        ) : (
          <button data-guide-id="video" type="button" onClick={() => setPlaying(true)} aria-label={`Play ${label} video`} className="group relative grid h-full w-full place-items-center overflow-hidden text-white">
            <img src={`/images/youtube/${video.id}.jpg`} onError={event => {
              if (event.currentTarget.getAttribute("src") !== image) event.currentTarget.src = image;
            }} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute bottom-3 left-3 flex items-center gap-2.5 rounded-full border border-white/35 bg-midnight/90 px-6 py-3 text-sm font-semibold transition-colors group-hover:bg-royal"><CirclePlay className="size-6" aria-hidden="true" /> Play video</span>
          </button>
        )}
      </div>
      {showLink && <a href={`https://www.youtube.com/watch?v=${video.id}${video.start ? `&t=${video.start}s` : ""}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-royal/20 px-4 py-2.5 text-sm font-semibold text-royal transition-colors hover:bg-ice">Watch on YouTube <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
    </>
  );
}
