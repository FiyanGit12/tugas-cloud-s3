import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";

const variants = {
  initial:  { opacity: 0, y: 16, filter: "blur(4px)" },
  animate:  { opacity: 1, y: 0,  filter: "blur(0px)" },
  exit:     { opacity: 0, y: -8, filter: "blur(4px)" },
};

export default function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
        style={{ position: "relative", zIndex: 1 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
