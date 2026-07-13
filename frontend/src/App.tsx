import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import AdminGuard from "./components/AdminGuard";
import HomePage from "./pages/HomePage";
import GameDetailPage from "./pages/GameDetailPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminGameForm from "./pages/AdminGameForm";
import { pageWrapStyle, sectionStyle } from "./styles/layout";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
};

const EASE = [0.22, 1, 0.36, 1] as const;

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3, ease: EASE }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/games/:id" element={<GameDetailPage />} />
          <Route path="/admin" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
          <Route path="/admin/games/new" element={<AdminGuard><AdminGameForm /></AdminGuard>} />
          <Route path="/admin/games/:id/edit" element={<AdminGuard><AdminGameForm /></AdminGuard>} />
          <Route path="*" element={
            <div style={{ ...pageWrapStyle, ...sectionStyle }} className="text-center pt-24">
              <p className="text-[48px] font-black text-ink-subtle mb-4">404</p>
              <p className="text-ink-muted mb-6">Page not found</p>
              <a href="/" className="btn btn-accent inline-flex">Go Home</a>
            </div>
          } />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <motion.div
          initial={{ y: -56, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <Navbar />
        </motion.div>
        <main>
          <AnimatedRoutes />
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}