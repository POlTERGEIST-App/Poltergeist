import { CSSProperties, ImgHTMLAttributes, useEffect, useRef, useState } from 'react'

interface ImageAssetProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string
  alt: string
  width?: number | string
  height?: number | string
  loading?: 'lazy' | 'eager'
  decoding?: 'async' | 'sync' | 'auto'
  ariaHidden?: boolean
}

/**
 * ImageAsset: Typed <img> wrapper for imported assets.
 * Always requires alt text; use alt="" with aria-hidden={true} only for decorative images.
 * Prevents layout shift with width/height. Defaults to lazy loading + async decoding.
 */
export function ImageAsset({
  src,
  alt,
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  ariaHidden,
  className,
  style,
  ...props
}: ImageAssetProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      aria-hidden={ariaHidden}
      className={className}
      style={style}
      {...props}
    />
  )
}

interface VideoAssetProps {
  src: string // URL path like /media/attack-loop.mp4
  poster: string // Required poster frame (can be an imported image or URL)
  alt?: string // aria-label for video (optional label)
  loop?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * VideoAsset: Typed <video> wrapper for video files stored in public/media/.
 * Always muted, no autoplay, plays inline. Pauses when offscreen or tab is hidden.
 * Falls back to poster image if prefers-reduced-motion or video fails to load.
 */
export function VideoAsset({
  src,
  poster,
  alt,
  loop = true,
  className,
  style,
}: VideoAssetProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [isTabVisible, setIsTabVisible] = useState(true)

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabVisible(!document.hidden)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  // Pause/play based on visibility and tab focus
  useEffect(() => {
    if (!videoRef.current) return

    if (isVisible && isTabVisible && !prefersReducedMotion) {
      videoRef.current.play().catch(() => {
        // Video play may fail; that's okay
      })
    } else {
      videoRef.current.pause()
    }
  }, [isVisible, isTabVisible, prefersReducedMotion])

  // IntersectionObserver to detect when video is offscreen
  useEffect(() => {
    if (!videoRef.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )

    observer.observe(videoRef.current)
    return () => observer.disconnect()
  }, [])

  // If reduced motion or video error, show poster image
  if (prefersReducedMotion || videoError) {
    return (
      <img
        src={poster}
        alt={alt || 'Video preview'}
        className={className}
        style={style}
      />
    )
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      loop={loop}
      muted
      playsInline
      preload="metadata"
      onError={() => setVideoError(true)}
      className={className}
      style={style}
      aria-label={alt}
    />
  )
}
