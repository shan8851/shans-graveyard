import { useEffect, useRef, type ReactNode } from "react";
import type { Grave } from "./graves";

type Props = { title: string; dates?: string; onClose: () => void; children: ReactNode };

/** A page from the burial register. Native dialog, so focus and Escape are handled for us. */
export function Register({ title, dates, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="register"
      aria-labelledby="register-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="register-page">
        <button className="close" type="button" onClick={() => ref.current?.close()}>
          Close
        </button>
        <h2 id="register-title">{title}</h2>
        {dates && <p className="dates">{dates}</p>}
        {children}
      </div>
    </dialog>
  );
}

export function GravePage({ grave, onClose }: { grave: Grave; onClose: () => void }) {
  return (
    <Register title={grave.name} dates={grave.dates} onClose={onClose}>
      {grave.gallery && (
        <div className="gallery">
          {grave.gallery.map((turd) => (
            <img key={turd.src} src={turd.src} alt={turd.alt} />
          ))}
        </div>
      )}
      <dl>
        <dt>What it was</dt>
        <dd>{grave.was}</dd>
        <dt>Cause of death</dt>
        <dd>{grave.killedBy}</dd>
        <dt>Left behind</dt>
        <dd>{grave.leftBehind}</dd>
      </dl>
      {grave.links.length > 0 && (
        <ul className="links">
          {grave.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Register>
  );
}
