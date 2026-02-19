import { motion, useReducedMotion } from "framer-motion";

export const FadeSlide = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const reduced = useReducedMotion();
  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

export const StaggerList = ({ children }: { children: React.ReactNode }) => {
  const reduced = useReducedMotion();
  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
      }}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem = ({ children }: { children: React.ReactNode }) => {
  const reduced = useReducedMotion();
  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}>
      {children}
    </motion.div>
  );
};
