import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Download, HardDrive, Calendar, Loader2, Box } from "lucide-react";
import api from "../api/axios";
import { pageWrapStyle, sectionStyle } from "../styles/layout";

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

export default function GameDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [game,        setGame]        = useState<Game | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error,       setError]       = useState<string | null>(null);

  useEffect(() => {
    api.get<Game>(`/games/${id}`)
      .then(({ data }) => setGame(data))
      .catch(() => setError("Game not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { data } = await api.get<{ download_url: string }>(`/games/${id}/download`);
      window.open(data.download_url, "_blank");
    } catch { alert("Download failed."); }
    finally { setDownloading(false); }
  };

  if (loading) return (
    <div style={{ ...pageWrapStyle, ...sectionStyle }}>
      <div className="flex gap-10 flex-wrap">
        <div className="skeleton rounded-md flex-shrink-0" style={{ width: 220, aspectRatio: "3/4" }} />
        <div className="flex-1 min-w-[200px]">
          <div className="skeleton h-8 rounded w-[60%] mb-3" />
          <div className="skeleton h-5 rounded w-[38%] mb-6" />
          <div className="skeleton h-24 rounded-md" />
        </div>
      </div>
    </div>
  );

  if (error || !game) return (
    <div style={{ ...pageWrapStyle, ...sectionStyle }} className="text-center pt-20">
      <p className="text-[15px] text-ink-muted mb-5">Game not found</p>
      <Link to="/" className="btn btn-ghost btn-sm">Back to Library</Link>
    </div>
  );

  const genres = splitGenres(game.genre);
  const gc = GENRE_COLORS[genres[0] ?? ""] ?? "#948b79";

  return (
    <div className="animate-fade-up" style={{ ...pageWrapStyle, ...sectionStyle }}>

      {/* Back */}
      <Link to="/"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted no-underline mb-8
                   px-3 py-1.5 rounded-[5px] border border-[rgba(33,29,23,0.12)] bg-surface
                   hover:text-ink-primary hover:border-[rgba(33,29,23,0.26)] transition-all duration-150">
        <ArrowLeft size={14} />
        Back to Library
      </Link>

      <div className="flex gap-11 flex-wrap">

        {/* Cover */}
        <div className="flex-shrink-0" style={{ width: "min(240px, 100%)" }}>
          <div className="rounded-md overflow-hidden border border-[rgba(33,29,23,0.12)]"
            style={{
              aspectRatio: "3/4",
              background: `linear-gradient(135deg, ${gc}14, ${gc}06)`,
              boxShadow: "0 0 0 5px #fbf9f3, 0 0 0 6px rgba(33,29,23,0.12), 0 18px 48px rgba(33,29,23,0.18)",
            }}>
            {game.cover_url
              ? <img src={game.cover_url} alt={game.title} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center">
                  <Box size={48} color={gc} opacity={0.3} />
                </div>
            }
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-[220px]">

          {/* Genre stamps */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {genres.map(g => (
              <span key={g}
                className="inline-block px-[11px] py-1 rounded-sm text-[11px] font-extrabold tracking-[0.08em] uppercase text-seal-ink"
                style={{ background: GENRE_COLORS[g] ?? "#948b79" }}>
                {g}
              </span>
            ))}
          </div>

          <h1 className="font-display font-bold text-ink-primary leading-[1.15] mb-2"
            style={{ fontSize: "clamp(28px, 4vw, 42px)" }}>
            {game.title}
          </h1>

          <p className="text-[15px] text-ink-muted mb-7 font-medium">by {game.developer}</p>

          {/* Meta pills */}
          <div className="flex flex-wrap gap-2 mb-7">
            {game.size && (
              <span className="meta-pill meta-pill--accent">
                <HardDrive size={13} />
                {game.size}
              </span>
            )}
            <span className="meta-pill">
              <Calendar size={13} />
              {new Date(game.created_at).toLocaleDateString("en-GB", {
                day: "numeric", month: "short", year: "numeric",
              })}
            </span>
          </div>

          {/* Description */}
          {game.description && (
            <div className="surface p-[18px_20px] mb-7">
              <p className="m-0 text-[14px] text-ink-muted leading-[1.8]">{game.description}</p>
            </div>
          )}

          {/* Download */}
          {game.file_url ? (
            <>
              <button id="download-btn" onClick={handleDownload} disabled={downloading}
                className="btn btn-primary btn-lg">
                {downloading ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
                {downloading ? "Generating…" : "Download Game"}
              </button>
              <p className="mt-2.5 text-[12px] font-medium text-cta-dark opacity-85">
                Pre-signed S3 URL · expires in 5 minutes
              </p>
            </>
          ) : (
            <div className="meta-pill text-[14px] p-[12px_18px]">No file available</div>
          )}
        </div>
      </div>
    </div>
  );
}