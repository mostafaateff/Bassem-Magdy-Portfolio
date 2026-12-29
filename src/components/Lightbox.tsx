import { useEffect, useRef } from 'react';
import { CloseIcon, Stepper } from './Controls';
import { render, type Project } from '../data/projects';
import { lockScroll } from '../lib/motion';

interface Props {
  project: Project;
  index: number; // 1-based
  onChange: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ project, index, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (by: number) => onChange(((index - 1 + by + project.images) % project.images) + 1);

  useEffect(() => {
    dialog.current?.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="lightbox dark"
      aria-label={`${project.name} renders`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      <img key={index} src={render(project, index)} alt={`${project.name}, view ${index} of ${project.images}`} />
      <div className="lightbox-bar">
        <span aria-live="polite">
          {index > 1 ? `${project.name}. ${project.views[index - 2].title}` : project.name}
        </span>
        <Stepper onStep={step} back="Previous view" next="Next view" count={`${index} of ${project.images}`} />
        <button className="round" onClick={() => dialog.current?.close()} aria-label="Close">
          <CloseIcon />
        </button>
      </div>
    </dialog>
  );
}
