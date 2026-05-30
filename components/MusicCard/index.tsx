import { useRef, useEffect } from "react"
import { Button } from "../ui/button"
import { Card, CardContent, CardHeader } from "../ui/card"
import YouTube, { YouTubePlayer } from "react-youtube"
import { SkipBack, SkipForward, Play, Pause } from "lucide-react"

interface Song {
  videoId: string
  title: string
  author: string
  thumbnail: string
}

interface MusicCardProps {
  currentSong: Song | null
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onPrev: () => void
  onReady?: (player: YouTubePlayer) => void
}

export default function MusicCard({
  currentSong,
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onReady,
}: MusicCardProps) {
  const playerRef = useRef<YouTubePlayer | null>(null)

  useEffect(() => {
    if (!playerRef.current) return
    if (isPlaying) {
      playerRef.current.playVideo()
    } else {
      playerRef.current.pauseVideo()
    }
  }, [isPlaying])

  return (
    <Card className="w-max p-4">
      <CardHeader className="flex items-center gap-2">
        <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
        <p>Reproduciendo ahora</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex flex-col items-center gap-1">
          {currentSong ? (
            <YouTube
              className="h-52 w-max max-w-full"
              videoId={currentSong.videoId}
              onReady={(e) => {
                playerRef.current = e.target
                onReady?.(e.target)
              }}
              iframeClassName="rounded-2xl"
              loading="eager"
              opts={{
                playerVars: {
                  autoplay: 0,
                },
              }}
            />
          ) : (
            <div className="flex h-30 w-30 items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
              Sin canción
            </div>
          )}
          <p>{currentSong?.title ?? "Titulo de cancion"}</p>
          <p className="text-gray-400">{currentSong?.author ?? "Artista"}</p>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" onClick={onPrev}>
            <SkipBack className="size-3" />
          </Button>
          <Button onClick={isPlaying ? onPause : onPlay}>
            {isPlaying ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </Button>
          <Button variant="ghost" onClick={onNext}>
            <SkipForward className="size-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
