import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../ui/Button.jsx";
import { Icon } from "../ui/Icon.jsx";
const stack = [];
export function Modal({ title, children, onClose }) {
 const ref = useRef(null), closeRef = useRef(onClose), reduced = useReducedMotion();
 closeRef.current = onClose;
 useEffect(() => {
   const node=ref.current, previous=document.activeElement, oldOverflow=document.body.style.overflow;
   stack.push(node);document.body.style.overflow="hidden";node.focus();
   const key = e => {
     if(stack.at(-1)!==node)return;
     if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current();}
     if(e.key==='Tab'){
       const items=[...node.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);
       if(!items.length){e.preventDefault();return;}
       if(e.shiftKey&&(document.activeElement===items[0]||!items.includes(document.activeElement))){e.preventDefault();items.at(-1).focus();}
       else if(!e.shiftKey&&(document.activeElement===items.at(-1)||!items.includes(document.activeElement))){e.preventDefault();items[0].focus();}
     }
   };
   document.addEventListener('keydown',key,true);
   return()=>{document.removeEventListener('keydown',key,true);const i=stack.indexOf(node);if(i!==-1)stack.splice(i,1);if(!stack.length)document.body.style.overflow=oldOverflow==='hidden'?'':oldOverflow; if(previous?.isConnected)previous.focus();};
 },[]);
 return createPortal(<motion.div className="overlay" initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.15}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
 <motion.section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="modal" initial={reduced?false:{y:12,scale:.985}} animate={{y:0,scale:1}} transition={{duration:.18}}><header><h2>{title}</h2><Button variant="ghost" aria-label="Đóng" onClick={onClose}><Icon name="close"/></Button></header>{children}</motion.section></motion.div>,document.body);
}
