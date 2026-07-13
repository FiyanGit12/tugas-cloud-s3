import { Link } from "react-router-dom";
import { Gamepad2 } from "lucide-react";

type Game = {
  id: number; title: string; genre: string; developer: string;
  description: string | null; size: string | null;
  cover_url: string | null; file_url: string | null; created_at: string;
};

const GENRE_COLORS: Record<string, string> = {
  Action:"#b23a2c", Adventure:"#6b8659", RPG:"#5b4b8a",
  Strategy:"#35566b", Simulation:"#4c7a82", Sports:"#c08a2e",
  Horror:"#7a3b2e", Puzzle:"#a88b3f", Racing:"#4f7d5a", Fighting:"#9c4a5c",
};

function splitGenres(raw: string): string[] {
  return raw.split(",").map(g => g.trim()).filter(Boolean);
}

export default function GameCard({ game }: { game: Game }) {
  const primary = splitGenres(game.genre)[0] ?? "";
  const gc = GENRE_COLORS[primary] ?? "#948b79";

  return (
    <Link to={`/games/${game.id}`} className="no-underline block">
      <div className="card">
        {/* Cover */}
        <div className="relative bg-elevated overflow-hidden" style={{ aspectRatio: "3/4" }}>
          {game.cover_url ? (
            <img
              src={game.cover_url}
              alt={game.title}
              className="w-full h-full object-cover block"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${gc}14, ${gc}06)` }}>
              <Gamepad2 size={32} color={gc} opacity={0.4} />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-[10px_12px_12px] flex flex-col gap-1">
          <p className="text-[12px] font-bold text-ink-primary leading-[1.35] overflow-hidden"
            style={{
              display: "-webkit-box", WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical", minHeight: "calc(1.35em * 2)"
            }}>
            {game.title}
          </p>
          <p className="text-[11px] text-ink-subtle mt-auto pt-1">
            {game.developer}{game.size ? ` · ${game.size}` : ""}
          </p>
        </div>
      </div>
    </Link>
  );
}