"use client"
import MusicCard from "@/components/MusicCard"
import SongPlayList from "@/components/SongPlayList"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { getVideoInfo } from "@/lib/youtube"
import { useEffect, useRef, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import { YouTubePlayer } from "react-youtube"

interface Song {
  id?: string
  videoId: string
  title: string
  author: string
  thumbnail: string
  position?: number
}

const fetchQueue = async (): Promise<Song[]> => {
  const { data, error } = await supabase
    .from("queue")
    .select("*")
    .order("position")
  if (error) throw error
  return (data ?? []).map((item) => ({
    id: item.id,
    videoId: item.video_id,
    title: item.title,
    author: item.added_by,
    thumbnail: item.thumbnail,
    position: item.position,
  }))
}

export default function Page() {
  const queryClient = useQueryClient()
  const [urlYoutube, setUrlYoutube] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const playerRef = useRef<YouTubePlayer | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const pendingSeekRef = useRef<number | null>(null)

  const { data: playList = [] } = useQuery({
    queryKey: ["queue"],
    queryFn: fetchQueue,
  })

  const currentSong = playList[currentIndex] ?? null

  useEffect(() => {
    const channel = supabase
      .channel("queue-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "queue" },
        () => queryClient.invalidateQueries({ queryKey: ["queue"] })
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient])

  const handleAddToPlayList = async (url: string) => {
    if (url.length <= 15) return
    setIsLoading(true)

    const youtube = (await getVideoInfo(url)) as {
      videoId: string
      title: string
      author: string
      thumbnail: string
    } | null
    if (!youtube) {
      setIsLoading(false)
      return
    }

    await supabase.from("queue").insert({
      video_id: youtube.videoId,
      title: youtube.title,
      thumbnail: youtube.thumbnail,
      added_by: "anon",
      position: playList.length,
    })

    setIsLoading(false)
    setUrlYoutube("")
  }

  // Sincronizar con Supabase al dar play/cambiar canción
  const syncPlay = async (index: number) => {
    await supabase
      .from("rooms")
      .update({
        current_index: index,
        started_at: Date.now(),
      })
      .eq("id", "main")
  }

  // Escuchar cambios de sala
  useEffect(() => {
    const channel = supabase
      .channel("room-changes")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "rooms" },
        (payload) => {
          const { current_index, started_at } = payload.new
          const secondsElapsed = (Date.now() - started_at) / 1000
          setCurrentIndex(current_index)
          setIsPlaying(true)
          pendingSeekRef.current = secondsElapsed // guardar para cuando el player esté listo
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const handlePlay = () => {
    setIsPlaying(true)
    syncPlay(currentIndex)
  }

  const handleNext = () => {
    const next = currentIndex + 1 < playList.length ? currentIndex + 1 : 0
    setCurrentIndex(next)
    syncPlay(next)
  }

  const handlePrev = () => {
    const prev = currentIndex - 1 >= 0 ? currentIndex - 1 : 0
    setCurrentIndex(prev)
    syncPlay(prev)
  }

  return (
    <div className="flex h-dvh w-max max-w-full flex-wrap gap-4 p-8">
      <div className="w-max md:w-100">
        <MusicCard
          currentSong={currentSong}
          isPlaying={isPlaying}
          onPlay={handlePlay}
          onPause={() => setIsPlaying(false)}
          onNext={handleNext}
          onPrev={handlePrev}
          onReady={(player) => {
            playerRef.current = player
            if (pendingSeekRef.current !== null) {
              player.seekTo(pendingSeekRef.current, true)
              player.playVideo()
              pendingSeekRef.current = null
            }
          }}
        />
      </div>
      <div className="w-max md:w-100">
        <h2 className="mb-4">Playlist - {playList.length} cancion(es)</h2>
        <div className="mb-4 flex gap-2">
          <Input
            placeholder="copia el enlace de la canción"
            onChange={(e) => setUrlYoutube(e.target.value)}
            value={urlYoutube}
            disabled={isLoading}
          />
          <Button
            onClick={() => handleAddToPlayList(urlYoutube)}
            disabled={isLoading}
          >
            {isLoading ? "Agregando..." : "Agregar"}
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          {playList.map((song, index) => (
            <SongPlayList key={song.id ?? index} {...song} />
          ))}
        </div>
      </div>
    </div>
  )
}
