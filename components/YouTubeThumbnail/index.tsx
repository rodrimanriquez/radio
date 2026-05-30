import Image from "next/image"

// components/YouTubeThumbnail.tsx
interface Props {
  videoId: string
  alt?: string
  className?: string
  width?: number
  height?: number
  quality?: "maxresdefault" | "hqdefault" | "mqdefault" | "sddefault"
}

export function YouTubeThumbnail({
  videoId,
  alt = "",
  className,
  width,
  height,
  quality = "maxresdefault",
}: Props) {
  const fallback = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  const src = `https://img.youtube.com/vi/${videoId}/${quality}.jpg`

  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      onError={(e) => {
        e.currentTarget.src = fallback
        e.currentTarget.onerror = null // evita loop si el fallback también falla
      }}
    />
  )
}
