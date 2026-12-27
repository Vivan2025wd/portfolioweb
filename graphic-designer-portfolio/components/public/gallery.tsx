'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'

export interface GalleryItem {
  id: string
  url: string
  alt_text: string | null
}

export function ProjectGallery({
  images,
  projectTitle,
}: {
  images: GalleryItem[]
  projectTitle: string
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const close = useCallback(() => setActiveIndex(null), [])
  const prev = useCallback(() => {
    setActiveIndex((idx) => {
      if (idx === null) return null
      return (idx - 1 + images.length) % images.length
    })
  }, [images.length])

  const next = useCallback(() => {
    setActiveIndex((idx) => {
      if (idx === null) return null
      return (idx + 1) % images.length
    })
  }, [images.length])

  useEffect(() => {
    if (activeIndex === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [activeIndex, close, prev, next])

  if (images.length === 0) return null

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {images.map((img, index) => (
          <button
            key={img.id || `${img.url}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={cn(
              'group relative overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              index % 3 === 0 ? 'md:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
            )}
          >
            <Image
              src={img.url}
              alt={img.alt_text || `${projectTitle} — artwork ${index + 1}`}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              sizes={index % 3 === 0 ? '(max-width: 768px) 100vw, 80vw' : '(max-width: 768px) 100vw, 45vw'}
            />
            <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              <Expand size={15} />
            </span>
            {img.alt_text && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-6 py-4 text-xs text-white/90 opacity-0 transition-opacity group-hover:opacity-100">
                {img.alt_text}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {activeIndex !== null && images[activeIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen project image gallery"
            className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
          >
            <div className="flex items-center justify-between px-6 py-4">
              <p className="text-xs font-medium tracking-wider text-white/70">
                {activeIndex + 1} / {images.length} —{' '}
                {images[activeIndex].alt_text || projectTitle}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close fullscreen gallery"
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 sm:px-14">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-4 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <div className="relative h-[75vh] w-full max-w-6xl">
                <Image
                  src={images[activeIndex].url}
                  alt={images[activeIndex].alt_text || `${projectTitle} — view ${activeIndex + 1}`}
                  fill
                  className="object-contain"
                  sizes="100vw"
                  priority
                />
              </div>

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-4 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto px-6 py-4">
                {images.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={cn(
                      'relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition',
                      idx === activeIndex
                        ? 'border-accent opacity-100'
                        : 'border-transparent opacity-50 hover:opacity-80'
                    )}
                  >
                    <Image
                      src={item.url}
                      alt={item.alt_text || `Thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
