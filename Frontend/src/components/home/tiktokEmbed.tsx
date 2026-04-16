"use client"

type TikTokEmbedProps = {
  videoId: string
}

export default function TikTokEmbed({ videoId }: TikTokEmbedProps) {
  return (
    <div className="overflow-hidden bg-white/5 border border-white/10 aspect-[9/9]">
      <iframe
        src={`https://www.tiktok.com/embed/v3/${videoId}`}
        className="w-full h-full"
        style={{ border: "none", overflow: "hidden" }}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  )
}
