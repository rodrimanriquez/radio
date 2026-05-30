// lib/youtube.ts

export function extractVideoId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  )
  return match ? match[1] : null
}

export async function getVideoInfo(url: string) {
  const videoId = extractVideoId(url)
  if (!videoId) return null

  const res = await fetch(
    `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
  )
  if (!res.ok) return null

  const data = await res.json()

  return {
    videoId,
    title: data.title as string,
    author: data.author_name as string,
    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
  }
}
