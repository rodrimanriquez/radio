import { useState } from "react"
import { Card } from "../ui/card"
import { YouTubeThumbnail } from "../YouTubeThumbnail"
import Image from "next/image"

interface SongPlayListProps {
  videoId: string
  title: string
  author: string
  thumbnail: string
}

export default function SongPlayList({
  videoId,
  title,
  author,
  thumbnail,
}: SongPlayListProps) {
  console.log(videoId)
  return (
    <Card className="flex flex-row p-4">
      <div>
        <Image src={thumbnail} alt={title} width={120} height={120} />
      </div>
      <div className="flex flex-col gap-1">
        <h3>{title}</h3>
        <p>{author}</p>
      </div>
    </Card>
  )
}
