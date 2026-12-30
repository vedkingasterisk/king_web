import { snapshot } from "../snapshot";
import { ImagePreview } from "./ImagePreview";
﻿import { originals, anniversary } from "../data/companyDetails";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  X,
} from "lucide-react";
import { cultureEvents } from "../data/companyContent";
import { EnterView } from "./EnterView";
import { ProductVideoPlayer } from "./ProductVideoPlayer";

const albums = cultureEvents.map(({ title, photos }) => {
  const [name, year] = title.split(" · ");
  return { name, year, photos };
});
const years = [...new Set(albums.map(({ year }) => year))].sort().reverse();
const iconButton =
  "grid size-11 shrink-0 place-items-center rounded-full border border-white/20 bg-midnight text-white transition-colors hover:bg-royal";

export function CultureGallery() {
  const [year, setYear] = useState("");
  const [album, setAlbum] = useState<(typeof albums)[number] | null>(null);
  const [photo, setPhoto] = useState(0);
  const swipe = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const visibleAlbums = year
    ? albums.filter((item) => item.year === year)
    : albums;

  function movePhoto(step: number) {
    if (!album) return;
    setPhoto(
      (index) => (index + step + album.photos.length) % album.photos.length,
    );
  }

  return (
    <section aria-labelledby="culture-gallery-title">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <EnterView>
            <h2
              id="culture-gallery-title"
              className="font-display text-3xl font-bold tracking-tight text-midnight sm:text-5xl"
            >
              Life at KingAsterisk
            </h2>
          </EnterView>
          <p className="mt-2 text-slate-600">
            Explore the moments our team has shared over the years.
          </p>
        </div>
      </div>

      <section
        className="culture-film mt-12 border-t border-slate-200 pt-8"
        aria-labelledby="culture-film-title"
      >
        <div>
          <h3
            id="culture-film-title"
            className="font-display text-2xl font-bold text-midnight sm:text-3xl"
          >
            {anniversary[0]}
          </h3>
          <p className="my-6 max-w-4xl">{anniversary[1]}</p>
          <a
            href="https://www.youtube.com/watch?v=oJ1xEopO-Tg"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-royal/20 px-4 py-2.5 text-sm font-semibold text-royal transition-colors hover:bg-ice"
          >
            Watch our anniversary video{" "}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <ProductVideoPlayer
          showLink={false}
          label="KingAsterisk anniversary"
          image={albums[0].photos[0]}
          video={{ id: "oJ1xEopO-Tg" }}
        />
      </section>
      <div
        className="lg:sticky lg:top-24 z-20 page-band mt-7 flex flex-wrap items-center gap-2 rounded-2xl border border-royal/10 p-4"
        role="group"
        aria-label="Filter albums by year"
      >
        {["", ...years].map((option) => (
          <button data-guide-id="year"
            key={option}
            type="button"
            aria-pressed={year === option}
            onClick={() => setYear(option)}
            className="rounded-full border border-royal/15 bg-pearl px-4 py-2 text-sm font-semibold text-[var(--page-ink)] hover:bg-ice aria-pressed:border-transparent aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white"
          >
            {year === option && <motion.span data-indicator="" layoutId="year-line" transition={{duration:.32}} />}
            {option || "All years"}
          </button>
        ))}
        <span role="status" className="ml-auto text-sm text-slate-600">
          {visibleAlbums.length}{" "}
          {visibleAlbums.length === 1 ? "album" : "albums"}
        </span>
      </div>

      <ul className="albums mt-6 grid auto-rows-[minmax(15rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleAlbums.map((item, index) => (
          <EnterView
            as="li"
            key={item.photos[0]}
            delay={(index % 3) * 0.05}
            className={
              index % 5 === 0 && visibleAlbums.length > 2
                ? "lg:col-span-2"
                : undefined
            }
          >
            <button data-guide-id="album"
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open ${item.name}, ${item.year}, ${item.photos.length} ${item.photos.length === 1 ? "photo" : "photos"}`}
              onClick={() => {
                setPhoto(0);
                setAlbum(item);
                dialog.current?.showModal();
              }}
              className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl bg-pearl text-left text-midnight shadow-sm sm:min-h-72"
            >
              <img
                src={item.photos[0]}
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-video w-full grow object-contain"
              />

              <span className="absolute top-4 right-4 grid size-10 place-items-center rounded-full border border-white/30 bg-midnight/60 transition-colors group-hover:bg-royal">
                <Maximize2 className="size-4" aria-hidden="true" />
              </span>
              <span className="relative block w-full p-4 sm:p-5">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-royal">
                  <Images className="size-4" aria-hidden="true" /> {item.year} ·{" "}
                  {item.photos.length}{" "}
                  {item.photos.length === 1 ? "photo" : "photos"}
                </span>
                <span className="block font-display text-2xl leading-tight font-bold">
                  {item.name}
                </span>
              </span>
            </button>
          </EnterView>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = swipe.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 55) movePhoto(Math.sign(dx));
        }}
        aria-labelledby="album-title"
        onClose={() => setAlbum(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          movePhoto(event.key === "ArrowRight" ? 1 : -1);
        }}
        className="m-auto max-h-[94dvh] w-[calc(100%-1.25rem)] max-w-5xl overflow-y-auto rounded-3xl border border-white/15 bg-deep-navy p-0 text-white backdrop:bg-midnight/85"
      >
        <div className="grid gap-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3
              id="album-title"
              className="font-display text-xl font-bold sm:text-2xl"
            >
              {album?.name} · {album?.year}
            </h3>
            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => dialog.current?.close()}
              className={iconButton}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {album && (
            <>
              <img
                key={photo}
                src={album.photos[photo]}
                alt={`${album.name}, photo ${photo + 1}`}
                className="h-[min(56dvh,36rem)] w-full rounded-xl bg-midnight object-contain"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label="Previous photo"
                  disabled={album.photos.length < 2}
                  onClick={() => movePhoto(-1)}
                  className={`${iconButton} disabled:opacity-40`}
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <ImagePreview className="text-sm underline" alt={album.name}
                  src={snapshot.gallery?.[album.photos[photo]] || (originals as Record<string,string>)[album.photos[photo]] || album.photos[photo]}>
                  Original
                </ImagePreview>
                <span role="status" className="text-sm tabular-nums text-ice">
                  {photo + 1} of {album.photos.length}
                </span>
                <button
                  type="button"
                  aria-label="Next photo"
                  disabled={album.photos.length < 2}
                  onClick={() => movePhoto(1)}
                  className={`${iconButton} disabled:opacity-40`}
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
