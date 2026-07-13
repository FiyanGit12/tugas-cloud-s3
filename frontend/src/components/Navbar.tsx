import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, LogIn, LayoutDashboard, Gamepad2, Lock, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { pageWrapStyle } from "../styles/layout";
import type { FormEvent } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Navbar() {
  const { isAuthenticated, login, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const isAdmin   = location.pathname.startsWith("/admin");

  // Login modal state
  const [open,    setOpen]    = useState(false);
  const [form,    setForm]    = useState({ username: "", password: "" });
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const openModal  = () => { setForm({ username: "", password: "" }); setError(null); setOpen(true); };
  const closeModal = () => { if (loading) return; setOpen(false); setError(null); };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form);
      setOpen(false);
      navigate("/admin");
    } catch {
      setError("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 border-b border-[rgba(33,29,23,0.12)]"
        style={{ background: "rgba(251,249,243,0.86)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <div style={pageWrapStyle}>
          <nav className="flex items-center justify-between h-[60px]">

            {/* Logo */}
            <Link to="/" className="no-underline flex items-center gap-[10px]">
              <motion.div
                whileHover={{ rotate: -6, scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="w-[34px] h-[34px] rounded-[9px] bg-accent flex items-center justify-center flex-shrink-0"
                style={{ boxShadow: "0 2px 10px rgba(53,86,107,0.18)" }}
              >
                <Gamepad2 size={18} color="#fff" />
              </motion.div>
              <span className="font-display font-bold text-[17px] text-ink-primary tracking-[-0.01em]">
                GameLib
              </span>
            </Link>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link to="/admin" className="btn btn-sm relative overflow-hidden z-[1]"
                    style={{ color: isAdmin ? "#fbf9f3" : "#5c564a", fontWeight: isAdmin ? 700 : 500, transition: "color 0.2s ease" }}>
                    {isAdmin && (
                      <motion.span
                        layoutId="navbar-active"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full -z-[1] bg-accent-light border border-[rgba(53,86,107,0.25)]"
                      />
                    )}
                    <LayoutDashboard size={14} />
                    Dashboard
                  </Link>

                  <motion.button
                    whileHover={{ y: -1 }} whileTap={{ scale: 0.94 }}
                    transition={{ duration: 0.15, ease: EASE }}
                    onClick={() => { logout(); navigate("/"); }}
                    className="btn btn-sm bg-seal text-seal-ink"
                    title="Logout"
                  >
                    <LogOut size={14} />
                  </motion.button>
                </>
              ) : (
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: EASE }}>
                  <button onClick={openModal} className="btn btn-primary btn-sm">
                    <LogIn size={14} />
                    Login
                  </button>
                </motion.div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* ── Login Modal ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: "rgba(33,29,23,0.5)", backdropFilter: "blur(4px)" }}
            onMouseDown={e => { if (e.target === e.currentTarget) closeModal(); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="surface w-full max-w-[360px] p-6 relative"
            >
              {/* Close button */}
              <button
                onClick={closeModal}
                className="absolute top-3 right-3 p-1.5 rounded text-ink-subtle hover:text-ink-primary hover:bg-[rgba(33,29,23,0.06)] transition-colors"
              >
                <X size={16} />
              </button>

              {/* Header */}
              <div className="text-center mb-5">
                <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-seal mb-2">管理 · Admin</p>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.04 }}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-seal mb-3"
                  style={{ boxShadow: "0 6px 20px rgba(178,58,44,0.28)" }}
                >
                  <Lock size={18} color="#fbf9f3" />
                </motion.div>
                <h2 className="font-display text-[18px] font-bold text-ink-primary tracking-[-0.01em]">Admin Login</h2>
                <p className="text-[13px] text-ink-muted mt-0.5">Sign in to manage your game library</p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="flex flex-col gap-3">
                <div>
                  <label className="label" htmlFor="modal-username">Username</label>
                  <input
                    id="modal-username"
                    type="text"
                    className="input"
                    placeholder="admin"
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label" htmlFor="modal-password">Password</label>
                  <input
                    id="modal-password"
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="alert-error"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="btn btn-primary w-full justify-center mt-1"
                >
                  {loading
                    ? <><Loader2 size={15} className="animate-spin" /> Signing in…</>
                    : <><LogIn size={15} /> Sign In</>
                  }
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}