export default function VideoPreview({ videoUrl, autoPlay = false }: { videoUrl: string; autoPlay?: boolean }) {
  if (!videoUrl) return null;
  return (
    <div className="mt-6">
      <video
        key={videoUrl}
        src={videoUrl}
        controls
        className="w-full max-w-xl mx-auto rounded shadow"
        autoPlay={autoPlay}
        muted={autoPlay}
        playsInline
      />
      <div className="text-center text-sm text-text-muted mt-2">Preview</div>
    </div>
  );
}
