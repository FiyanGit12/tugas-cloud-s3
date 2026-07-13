import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Save, Loader2, Upload, Link as LinkIcon,
  FileText, CheckCircle2, XCircle, ImageIcon, FileArchive, X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import type { FormEvent, ChangeEvent } from "react";
import { pageWrapStyle, sectionStyle } from "../styles/layout";

const GENRES = ["Action","Adventure","RPG","Strategy","Simulation","Sports","Horror","Puzzle","Racing","Fighting","Other"];
const SIZE_UNITS = ["MB", "GB"] as const;
type SizeUnit = typeof SIZE_UNITS[number];

type FormData = {
  title: string; genres: string[]; developer: string;
  description: string; sizeValue: string; sizeUnit: SizeUnit;
};
const EMPTY: FormData = { title:"", genres:[], developer:"", description:"", sizeValue:"", sizeUnit:"GB" };

type UploadState = { loading: boolean; progress: number; name: string; url: string; error: string; };
const EMPTY_UPLOAD: UploadState = { loading: false, progress: 0, name: "", url: "", error: "" };

const EASE = [0.22, 1, 0.36, 1] as const;
const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};

function parseSize(raw: string | null | undefined): { value: string; unit: SizeUnit } {
  if (!raw) return { value: "", unit: "GB" };
  const match = raw.trim().match(/^([\d.]+)\s*(MB|GB)$/i);
  if (!match) return { value: raw, unit: "GB" };
  return { value: match[1], unit: match[2].toUpperCase() === "MB" ? "MB" : "GB" };
}

function parseGenres(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw.split(",").map(g => g.trim()).filter(Boolean);
}

export default function AdminGameForm() {
  const { id }   = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEdit   = Boolean(id);

  const [form,   setForm]   = useState<FormData>(EMPTY);
  const [cover,  setCover]  = useState<UploadState>(EMPTY_UPLOAD);
  const [file,   setFile]   = useState<UploadState>(EMPTY_UPLOAD);
  const [saving, setSaving] = useState(false);
  const [loading,setLoading]= useState(isEdit);
  const [error,  setError]  = useState<string | null>(null);

  const isUploading = cover.loading || file.loading;

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/games/${id}`)
      .then(({ data }: { data: { title: string; genre: string; developer: string; description: string; size: string; cover_url: string | null; file_url: string | null } }) => {
        const { value: sizeValue, unit: sizeUnit } = parseSize(data.size);
        setForm({ title: data.title ?? "", genres: parseGenres(data.genre), developer: data.developer ?? "", description: data.description ?? "", sizeValue, sizeUnit });
        if (data.cover_url) setCover(p => ({ ...p, url: data.cover_url! }));
        if (data.file_url)  setFile(p  => ({ ...p, url: data.file_url! }));
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const toggleGenre = (g: string) => {
    setForm(p => ({ ...p, genres: p.genres.includes(g) ? p.genres.filter(x => x !== g) : [...p.genres, g] }));
  };

  const upload = (e: ChangeEvent<HTMLInputElement>, type: "cover" | "file", setter: React.Dispatch<React.SetStateAction<UploadState>>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setter({ loading: true, progress: 0, name: f.name, url: "", error: "" });

    const formData = new FormData();
    formData.append("file", f);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${api.defaults.baseURL}/upload/${type}`, true);

    const token = localStorage.getItem("auth_token");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (ev) => {
      if (!ev.lengthComputable) return;
      setter(p => ({ ...p, progress: Math.round((ev.loaded / ev.total) * 100) }));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { url: string };
          setter({ loading: false, progress: 100, name: f.name, url: data.url, error: "" });
        } catch {
          setter({ loading: false, progress: 0, name: f.name, url: "", error: "Upload succeeded but response was invalid" });
        }
      } else {
        let message = `Upload failed (${xhr.status})`;
        try { const d = JSON.parse(xhr.responseText) as { error?: string }; if (d.error) message = d.error; } catch { /* */ }
        setter({ loading: false, progress: 0, name: f.name, url: "", error: message });
      }
    };

    xhr.onerror = () => setter({ loading: false, progress: 0, name: f.name, url: "", error: "Upload failed — network error" });
    xhr.send(formData);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isUploading) return;
    setSaving(true); setError(null);
    const payload = {
      title: form.title,
      genre: form.genres.join(", "),
      developer: form.developer,
      description: form.description,
      size: form.sizeValue ? `${form.sizeValue} ${form.sizeUnit}` : "",
      cover_url: cover.url || null,
      file_url:  file.url  || null,
    };
    try {
      if (isEdit) await api.put(`/games/${id}`, payload);
      else        await api.post("/games/", payload);
      navigate("/admin");
    } catch { setError("Failed to save game. Check your inputs and try again."); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div style={{ ...pageWrapStyle, ...sectionStyle }}>
      <div className="skeleton h-[420px] rounded-md" />
    </div>
  );

  return (
    <div className="animate-fade-up" style={{ ...pageWrapStyle, ...sectionStyle }}>

      {/* Back */}
      <Link to="/admin"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted no-underline mb-7
                   px-3 py-1.5 rounded-[5px] border border-[rgba(33,29,23,0.12)] bg-surface
                   hover:text-ink-primary hover:border-[rgba(33,29,23,0.26)] transition-all duration-150">
        <ArrowLeft size={14} />
        Back to Dashboard
      </Link>

      {/* Title */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="mb-7">
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-seal mb-1.5">管理 · Admin</p>
        <h1 className="font-display font-bold text-ink-primary" style={{ fontSize: "clamp(22px, 3vw, 30px)" }}>
          {isEdit ? "Edit Game" : "Add New Game"}
        </h1>
      </motion.div>

      {/* Two-column form */}
      <form onSubmit={handleSubmit}
        className="grid gap-5 items-start"
        style={{ gridTemplateColumns: "1.3fr 1fr" }}>

        {/* ── Game Info ── */}
        <motion.div variants={fadeUp} initial="hidden" animate="show"
          className="surface p-6 flex flex-col gap-4">
          <SectionHeader icon={<FileText size={15} className="text-accent" />} label="Game Info" />

          <div>
            <label className="label" htmlFor="title">Title *</label>
            <input id="title" className="input" required placeholder="Game title"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>

          <div>
            <label className="label" htmlFor="developer">Developer *</label>
            <input id="developer" className="input" required placeholder="Studio name"
              value={form.developer} onChange={e => setForm({ ...form, developer: e.target.value })} />
          </div>

          {/* Multi-genre chips */}
          <div>
            <label className="label">Genre</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(g => {
                const active = form.genres.includes(g);
                return (
                  <button key={g} type="button" onClick={() => toggleGenre(g)}
                    className="inline-flex items-center gap-[5px] px-3 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer transition-all duration-150"
                    style={{
                      border: `1px solid ${active ? "#35566b" : "rgba(33,29,23,0.12)"}`,
                      background: active ? "#35566b" : "#fbf9f3",
                      color: active ? "#fbf9f3" : "#5c564a",
                    }}>
                    {g}
                    {active && <X size={11} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* File size */}
          <div className="grid gap-3" style={{ gridTemplateColumns: "1fr auto" }}>
            <div>
              <label className="label" htmlFor="size">File Size</label>
              <input id="size" className="input" type="number" min="0" step="0.01" placeholder="e.g. 4.5"
                value={form.sizeValue} onChange={e => setForm({ ...form, sizeValue: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="size-unit">Unit</label>
              <select id="size-unit" className="input" value={form.sizeUnit}
                onChange={e => setForm({ ...form, sizeUnit: e.target.value as SizeUnit })}
                style={{ minWidth: "90px" }}>
                {SIZE_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="desc">Description</label>
            <textarea id="desc" className="input" rows={5} placeholder="Brief description…"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.2 }} className="alert-error">
              {error}
            </motion.div>
          )}

          <div className="flex gap-2.5 pt-1">
            <motion.button type="submit" disabled={saving || isUploading}
              className="btn btn-primary"
              title={isUploading ? "Wait for uploads to finish" : undefined}
              whileTap={{ scale: saving || isUploading ? 1 : 0.97 }}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? "Saving…" : isUploading ? "Uploading…" : isEdit ? "Save Changes" : "Create Game"}
            </motion.button>
            <Link to="/admin" className="btn btn-ghost">Cancel</Link>
          </div>
        </motion.div>

        {/* ── Files ── */}
        <motion.div variants={fadeUp} initial="hidden" animate="show"
          transition={{ delay: 0.06 }}
          className="surface p-6 flex flex-col gap-[18px]">
          <SectionHeader icon={<Upload size={15} className="text-accent" />} label="Files" />

          <UploadField
            label="Cover Art" hint="PNG, JPG, WEBP or GIF"
            icon={<ImageIcon size={15} />} accept="image/*"
            state={cover} onChange={e => upload(e, "cover", setCover)}
            preview={cover.url ? (
              <img src={cover.url} alt="" className="w-[52px] h-[70px] object-cover rounded-md border border-[rgba(33,29,23,0.12)] flex-shrink-0" />
            ) : undefined}
          />

          <UploadField
            label="Game File" hint="ZIP, RAR, EXE, APK, ISO, 7z"
            icon={<FileArchive size={15} />} accept={undefined}
            state={file} onChange={e => upload(e, "file", setFile)}
          />

          {/* Paste URL */}
          <div>
            <label className="label" htmlFor="file-url">Or paste file URL directly</label>
            <div className="flex items-center gap-2">
              <LinkIcon size={13} className="text-ink-subtle flex-shrink-0" />
              <input id="file-url" className="input text-[13px]" placeholder="https://…"
                value={file.url}
                onChange={e => setFile(p => ({ ...p, url: e.target.value, error: "" }))} />
            </div>
          </div>
        </motion.div>
      </form>
    </div>
  );
}

/* ── Sub-components ── */

function SectionHeader({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 pb-3 border-b border-[rgba(33,29,23,0.12)]">
      {icon}
      <p className="text-[13px] font-bold text-ink-primary tracking-[0.04em] uppercase">{label}</p>
    </div>
  );
}

function UploadField({
  label, hint, icon, accept, state, onChange, preview,
}: {
  label: string; hint: string; icon: React.ReactNode;
  accept: string | undefined; state: UploadState;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  preview?: React.ReactNode;
}) {
  const done = !state.loading && !!state.url && !state.error;

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-col gap-2.5">

        {/* Dropzone label */}
        <motion.label
          className="dropzone justify-between"
          animate={{
            borderColor: state.error ? "rgba(178,58,44,0.45)" : done ? "rgba(107,134,89,0.45)" : undefined,
            backgroundColor: state.error ? "rgba(178,58,44,0.06)" : done ? "rgba(107,134,89,0.08)" : undefined,
          }}
          transition={{ duration: 0.25 }}
          style={{ color: state.error ? "#8c2c21" : done ? "#4f6741" : undefined }}>
          <span className="flex items-center gap-2 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              {state.loading ? (
                <motion.span key="loading" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.15 }} className="flex">
                  <Loader2 size={15} className="animate-spin" />
                </motion.span>
              ) : done ? (
                <motion.span key="done" initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 480, damping: 20 }} className="flex">
                  <CheckCircle2 size={15} />
                </motion.span>
              ) : state.error ? (
                <motion.span key="error" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.15 }} className="flex">
                  <XCircle size={15} />
                </motion.span>
              ) : (
                <motion.span key="idle" className="flex">{icon}</motion.span>
              )}
            </AnimatePresence>
            <span className="overflow-hidden text-ellipsis whitespace-nowrap">
              {state.loading ? `Uploading ${state.name}…`
                : state.error ? state.error
                : state.name || (state.url ? "Current file uploaded" : `Choose file · ${hint}`)}
            </span>
          </span>
          <AnimatePresence>
            {state.loading && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-[12px] font-bold flex-shrink-0 ml-2.5">
                {state.progress}%
              </motion.span>
            )}
          </AnimatePresence>
          <input type="file" accept={accept} className="hidden" onChange={onChange} />
        </motion.label>

        {/* Progress bar */}
        <AnimatePresence>
          {state.loading && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 6 }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
              className="rounded-full bg-elevated overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${state.progress}%` }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="h-full rounded-full bg-accent" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success row */}
        <AnimatePresence>
          {done && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}
              className="flex items-center gap-3">
              {preview}
              <span className="inline-flex items-center gap-1.5">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22, delay: 0.05 }}
                  className="w-[18px] h-[18px] rounded-full bg-cta flex items-center justify-center flex-shrink-0">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                    <motion.path d="M4 12.5l5 5L20 6"
                      stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                      transition={{ duration: 0.25, delay: 0.15 }} />
                  </svg>
                </motion.span>
                <p className="text-[13px] text-cta-dark font-semibold m-0">Uploaded successfully</p>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}