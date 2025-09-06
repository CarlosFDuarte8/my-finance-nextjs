'use client';

import { MotionConfig } from 'motion/react';
import { createContext, useContext, ReactNode } from 'react';

interface MotionProviderProps {
  children: ReactNode;
}

const MotionContext = createContext({});

export const MotionProvider = ({ children }: MotionProviderProps) => {
  return (
    <MotionConfig
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25,
        mass: 1,
      }}
      reducedMotion="user"
    >
      <MotionContext.Provider value={{}}>
        {children}
      </MotionContext.Provider>
    </MotionConfig>
  );
};

export const useMotion = () => useContext(MotionContext);
