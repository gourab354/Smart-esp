import { BoardSpec } from "@/data/esphub-data";

export function BoardIllustration({
  board,
  className = "h-28 w-28",
}: {
  board: Pick<BoardSpec, "slug" | "form" | "soc" | "display"> & {
    name?: string;
    modelSlug?: string;
  };
  className?: string;
}) {
  const modelSlug = board.modelSlug ?? board.slug.split("/")[1];

  return (
    <img
      src={`/boards/${modelSlug}.png`}
      alt={board.name ?? modelSlug}
      className={`${className} object-contain select-none`}
      loading="lazy"
    />
  );
}
