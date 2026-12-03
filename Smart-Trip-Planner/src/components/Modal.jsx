import { useEffect, useId, useRef } from "react";
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const heading = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog.showModal();
    function key(e) {
      if (e.key !== "Tab") return;
      const items = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
      if (!items.length) return;
      const first = items[0]; const last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function cancel(e) { e.preventDefault(); close.current(); }
    dialog.addEventListener("keydown", key); dialog.addEventListener("cancel", cancel);
    return () => { dialog.removeEventListener("keydown", key); dialog.removeEventListener("cancel", cancel); dialog.close(); if (previous instanceof HTMLElement) previous.focus(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={heading} className="modal"><div className="flex items-center justify-between gap-4 mb-4"><h2 id={heading} className="text-xl font-bold">{title}</h2><button onClick={onClose} aria-label="Close dialog">Close</button></div>{children}</dialog>;
}
