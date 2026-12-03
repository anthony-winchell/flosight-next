export function LumaEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-border">
      <iframe
        src={`https://lumalabs.ai/embed/${id}?mode=sparkles&showMenu=false`}
        title={title}
        className="absolute inset-0 h-full w-full"
        allowFullScreen
      />
    </div>
  );
}