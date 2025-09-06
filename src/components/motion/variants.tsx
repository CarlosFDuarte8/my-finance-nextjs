'use client';

import { motion, Variants } from 'motion/react';

// Variantes de animação para containers
export const containerVariants: Variants = {
  hidden: { 
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.4,
    },
  },
};

// Variantes para itens dentro de containers
export const itemVariants: Variants = {
  hidden: { 
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
};

// Variantes para cards
export const cardVariants: Variants = {
  idle: {
    scale: 1,
    rotate: 0,
  },
  hover: {
    scale: 1.02,
    rotate: 0.5,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 10,
    },
  },
  tap: {
    scale: 0.98,
    rotate: 0,
  },
};

// Variantes para sidebar mobile
export const sidebarVariants: Variants = {
  closed: {
    x: "-100%",
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 40,
    },
  },
  open: {
    x: "0%",
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 40,
    },
  },
};

// Variantes para overlay
export const overlayVariants: Variants = {
  closed: {
    opacity: 0,
    transition: {
      duration: 0.3,
    },
  },
  open: {
    opacity: 1,
    transition: {
      duration: 0.3,
    },
  },
};

// Variantes para navigation items
export const navItemVariants: Variants = {
  idle: {
    scale: 1,
    x: 0,
  },
  hover: {
    scale: 1.03,
    x: 4,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 17,
    },
  },
  active: {
    scale: 1.02,
    x: 8,
  },
};

// Variantes para loading
export const loadingVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

// Variantes para fade in/out
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

// Variantes para slide in/out
export const slideVariants = {
  left: {
    hidden: { x: -100, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: -100, opacity: 0 },
  } as Variants,
  right: {
    hidden: { x: 100, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: 100, opacity: 0 },
  } as Variants,
  up: {
    hidden: { y: 100, opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: 100, opacity: 0 },
  } as Variants,
  down: {
    hidden: { y: -100, opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: -100, opacity: 0 },
  } as Variants,
};

// Variantes para scale
export const scaleVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 25,
    },
  },
  exit: { scale: 0, opacity: 0 },
};

// Componente utilitário para animações de entrada
interface AnimatedContainerProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  variant?: 'container' | 'item' | 'fade' | 'scale';
}

export const AnimatedContainer: React.FC<AnimatedContainerProps> = ({
  children,
  delay = 0,
  className = "",
  variant = 'container',
}) => {
  const getVariants = (): Variants => {
    switch (variant) {
      case 'fade':
        return fadeVariants;
      case 'scale':
        return scaleVariants;
      case 'item':
        return itemVariants;
      default:
        return containerVariants;
    }
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={getVariants()}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

// Hook para transições de página
export const usePageTransition = () => {
  const pageVariants: Variants = {
    initial: {
      opacity: 0,
      y: 20,
      scale: 0.98,
    },
    in: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
      },
    },
    out: {
      opacity: 0,
      y: -20,
      scale: 1.02,
      transition: {
        duration: 0.4,
      },
    },
  };

  return { pageVariants };
};
