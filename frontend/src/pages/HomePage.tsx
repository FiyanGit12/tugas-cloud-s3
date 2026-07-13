import { useEffect, useState, useCallback } from "react";
import { Search, X, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import GameCard from "../components/GameCard";
import { pageWrapStyle, sectionStyle } from "../styles/layout";

type Game = {
  id: number; title: string; genre: string; developer: string;
  description: string | null; size: string | null;
  cover_url: string | null; file_url: string | null; created_at: string;
};

const GENRES = [
  "All","Action","Adventure","RPG","Strategy","Simulation",
  "Sports","Horror","Puzzle","Racing","Fighting",
];

function splitGenres(raw: string): string[] {
  return raw.split(",").map(g => g.trim()).filter(Boolean);
}

const gridVariants = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { staggerChildren: 0.035 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
};

export default function HomePage() {
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [search,   setSearch]   = useState("");
  const [genre,    setGenre]    = useState("All");
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  const fetchGames = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      const { data } = await api.get<Game[]>("/games/", { params });
      setAllGames(data);
    } catch { setError("Cannot connect to backend."); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchGames, 300);
    return () => clearTimeout(t);
  }, [fetchGames]);

  const games = genre === "All"
    ? allGames
    : allGames.filter(g => splitGenres(g.genre).includes(genre));

  return (
    <div style={{ ...pageWrapStyle, ...sectionStyle }}>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="mb-7"
      >
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-accent mb-1.5">
          遊戯 · Library
        </p>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="font-display font-black text-ink-primary tracking-[-0.03em] leading-[1.1]"
            style={{ fontSize: "clamp(24px, 4vw, 38px)" }}>
            Browse <span className="text-gradient">Games</span>
          </h1>
          <AnimatePresence mode="wait">
            {!loading && (
              <motion.span
                key={games.length}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="text-[13px] text-ink-muted font-semibold bg-[rgba(33,29,23,0.045)] border border-[rgba(33,29,23,0.12)] px-3 py-1 rounded-full"
              >
                {games.length} game{games.length !== 1 ? "s" : ""}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="mb-7 flex flex-col gap-3"
      >
        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-[14px] top-1/2 -translate-y-1/2 text-ink-subtle pointer-events-none" />
          <input
            className="input"
            placeholder="Search games…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: "40px", paddingRight: search ? "40px" : "14px" }}
          />
          <AnimatePresence>
            {search && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.12 }}
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-ink-muted flex items-center p-1 rounded"
              >
                <X size={14} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Genre pills */}
        <div className="flex gap-1.5 flex-wrap items-center">
          <Filter size={13} className="text-ink-subtle flex-shrink-0" />
          {GENRES.map(g => (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className="pill relative z-[1] overflow-hidden"
              style={{
                color: genre === g ? "#fbf9f3" : "#5c564a",
                fontWeight: genre === g ? 700 : 500,
                transition: "color 0.2s ease",
              }}
            >
              {genre === g && (
                <motion.span
                  layoutId="pill-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-accent -z-[1]"
                />
              )}
              {g}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="alert-error mb-5"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="game-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton rounded-md overflow-hidden">
                <div style={{ aspectRatio: "3/4" }} />
                <div className="p-3">
                  <div className="h-2 rounded bg-elevated w-[70%] mb-1.5" />
                  <div className="h-1.5 rounded bg-elevated w-[45%]" />
                </div>
              </div>
            ))}
          </motion.div>
        ) : games.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="empty-state">
            <p className="text-[15px] text-ink-muted font-semibold">No games found</p>
            <p className="text-[13px] text-ink-subtle">
              {search || genre !== "All" ? "Try different filters" : "Add games from admin dashboard"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={`grid-${genre}-${search}`}
            className="game-grid"
            variants={gridVariants}
            initial="hidden"
            animate="show"
          >
            {games.map(game => (
              <motion.div key={game.id} variants={cardVariants} whileHover={{ y: -4 }}
                transition={{ duration: 0.18, ease: "easeOut" }}>
                <GameCard game={game} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}