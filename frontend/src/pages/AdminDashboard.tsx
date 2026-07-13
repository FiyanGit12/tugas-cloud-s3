import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Loader2, Gamepad2, Download, HardDrive, RefreshCw, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import { pageWrapStyle, sectionStyle } from "../styles/layout";

type Game = {
  id: number; title: string; genre: string; developer: string;
  size: string | null; cover_url: string | null; file_url: string | null; created_at: string;
};

const GENRE_COLORS: Record<string, string> = {
  Action:"#b23a2c", Adventure:"#6b8659", RPG:"#5b4b8a",
  Strategy:"#35566b", Simulation:"#4c7a82", Sports:"#c08a2e",
  Horror:"#7a3b2e", Puzzle:"#a88b3f", Racing:"#4f7d5a", Fighting:"#9c4a5c",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const gridVariants = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE } },
  exit:   { opacity: 0, scale: 0.94, transition: { duration: 0.18 } },
};

export default function AdminDashboard() {
  const [games,         setGames]         = useState<Game[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [pendingDelete, setPendingDelete] = useState<Game | null>(null);
  const [deleting,      setDeleting]      = useState(false);

  const fetchGames = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Game[]>("/games/");
      setGames(data);
    } catch { /* backend not running */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGames(); }, []);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/games/${pendingDelete.id}`);
      setGames(prev => prev.filter(g => g.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch { /* keep popup open so user can retry */ }
    finally { setDeleting(false); }
  };

  const stats = [
    { label: "Total Games", value: games.length,                       icon: <Gamepad2 size={18}/>, color: "#35566b" },
    { label: "With File",   value: games.filter(g => g.file_url).length, icon: <Download size={18}/>, color: "#6b8659" },
    { label: "With Cover",  value: games.filter(g => g.cover_url).length,icon: <HardDrive size={18}/>,color: "#b23a2c" },
  ];

  return (
    <div style={{ ...pageWrapStyle, ...sectionStyle }}>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="flex items-center justify-between flex-wrap gap-3 mb-7"
      >
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-seal mb-1.5">管理 · Admin</p>
          <h1 className="font-display font-bold text-ink-primary tracking-[-0.01em] leading-[1.2]"
            style={{ fontSize: "clamp(22px, 3vw, 30px)" }}>
            Game Library
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchGames} disabled={loading}
            className="btn btn-ghost btn-sm" title="Refresh">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <Link to="/admin/games/new" className="btn btn-primary btn-sm">
            <Plus size={14} />
            Add Game
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      {!loading && games.length > 0 && (
        <motion.div
          initial="hidden" animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="flex gap-3 flex-wrap mb-8"
        >
          {stats.map(s => (
            <motion.div
              key={s.label}
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE } } }}
              className="surface flex-1 flex items-center gap-4 p-5"
              style={{ minWidth: 160 }}
            >
              <div className="w-11 h-11 rounded-md flex items-center justify-center flex-shrink-0"
                style={{ background: `${s.color}18`, border: `1px solid ${s.color}35`, color: s.color }}>
                {s.icon}
              </div>
              <div>
                <AnimatePresence mode="wait">
                  <motion.p key={s.value}
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.15 }}
                    className="font-display font-bold text-[26px] text-ink-primary leading-none">
                    {s.value}
                  </motion.p>
                </AnimatePresence>
                <p className="text-[12.5px] text-ink-muted mt-1 font-medium">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Content */}
      {loading ? (
        <div className="game-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton rounded-md" style={{ aspectRatio: "3/4.6" }} />
          ))}
        </div>
      ) : games.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }} className="surface empty-state">
          <Gamepad2 size={40} className="text-ink-subtle" />
          <p className="text-ink-muted font-semibold">No games yet</p>
          <p className="text-[13px] text-ink-subtle">Get started by adding your first game</p>
          <Link to="/admin/games/new" className="btn btn-primary btn-sm mt-2">
            <Plus size={14} /> Add your first game
          </Link>
        </motion.div>
      ) : (
        <motion.div className="game-grid" variants={gridVariants} initial="hidden" animate="show">
          <AnimatePresence>
            {games.map(game => {
              const gc = GENRE_COLORS[game.genre?.split(",")[0]?.trim() ?? ""] ?? "#948b79";
              return (
                <motion.div
                  key={game.id}
                  layout
                  variants={cardVariants}
                  exit="exit"
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="card flex flex-col"
                >
                  {/* Cover */}
                  <div className="relative bg-elevated overflow-hidden" style={{ aspectRatio: "3/4" }}>
                    {game.cover_url ? (
                      <img src={game.cover_url} alt={game.title}
                        className="w-full h-full object-cover block" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"
                        style={{ background: `linear-gradient(135deg, ${gc}14, ${gc}06)` }}>
                        <Gamepad2 size={32} color={gc} opacity={0.4} />
                      </div>
                    )}

                    {/* Genre tag */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-sm text-[9px] font-extrabold uppercase tracking-[0.06em] text-seal-ink"
                      style={{ background: `${gc}d8` }}>
                      {game.genre?.split(",")[0]?.trim()}
                    </div>

                    {/* File badge */}
                    {game.file_url && (
                      <div className="stamp-badge absolute top-2 right-2">
                        <Download size={11} />
                      </div>
                    )}

                    {/* Hover actions overlay */}
                    <div className="admin-card-actions absolute inset-0 flex items-end justify-end p-2.5 gap-1.5 opacity-0 transition-opacity duration-[180ms]"
                      style={{ background: "linear-gradient(to top, rgba(33,29,23,0.86) 0%, rgba(33,29,23,0) 55%)" }}>
                      <Link to={`/admin/games/${game.id}/edit`}
                        onClick={e => e.stopPropagation()}
                        className="btn btn-sm bg-[rgba(251,249,243,0.96)] text-ink-primary p-[6px_10px]"
                        title="Edit">
                        <Pencil size={13} />
                      </Link>
                      <button
                        onClick={e => { e.stopPropagation(); setPendingDelete(game); }}
                        className="btn btn-sm bg-seal text-seal-ink p-[6px_10px]"
                        title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-[10px_12px_12px] flex-1 flex flex-col gap-[3px]">
                    <p className="text-[12px] font-bold text-ink-primary leading-[1.35] overflow-hidden"
                      style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {game.title}
                    </p>
                    <p className="text-[11px] text-ink-subtle mt-auto pt-1">
                      {game.developer}{game.size ? ` · ${game.size}` : ""}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Delete confirm modal */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-5"
            style={{ background: "rgba(33,29,23,0.55)", backdropFilter: "blur(3px)" }}
            onMouseDown={e => { if (e.target === e.currentTarget) setPendingDelete(null); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="surface w-full max-w-[380px] p-6"
            >
              <div className="flex gap-3.5 mb-5">
                <div className="w-[38px] h-[38px] rounded-md flex-shrink-0 flex items-center justify-center bg-seal/[0.14] border border-seal/[0.35] text-seal">
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="font-display text-[15px] font-bold text-ink-primary mb-1">Delete game?</p>
                  <p className="text-[13px] text-ink-muted leading-[1.5]">
                    "{pendingDelete.title}" will be permanently removed. This can't be undone.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setPendingDelete(null)} disabled={deleting}
                  className="btn btn-ghost btn-sm">Cancel</button>
                <button onClick={confirmDelete} disabled={deleting}
                  className="btn btn-sm bg-seal text-seal-ink">
                  {deleting ? <Loader2 size={14} className="animate-spin" /> : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inject hover style for card action overlay */}
      <style>{`.card:hover .admin-card-actions { opacity: 1 !important; }`}</style>
    </div>
  );
}