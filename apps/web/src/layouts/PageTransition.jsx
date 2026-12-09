import React from "react";
import { motion, useReducedMotion } from "motion/react";
export function PageTransition({page,children}) {
 const reduced = useReducedMotion();
 return <motion.div key={page} className="page-content" initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.18}}>{children}</motion.div>;
}
