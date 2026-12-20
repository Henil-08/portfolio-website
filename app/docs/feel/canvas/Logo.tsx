// The mark is the canvas's own focus frame: four corners closing on "henil", the part of the
// name in focus. The same corners mark whatever you look at on the canvas, so the logo and the
// interaction are one idea.

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`cv-wm ${className}`} aria-label="Henil Gajjar" role="img">
      <span className="cv-wm-in" aria-hidden>
        henil
        <i className="cv-c cv-c-tl" />
        <i className="cv-c cv-c-tr" />
        <i className="cv-c cv-c-bl" />
        <i className="cv-c cv-c-br" />
      </span>
      <span className="cv-wm-out" aria-hidden>
        gajjar
      </span>
    </span>
  );
}

export function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`cv-mark ${className}`} aria-hidden>
      <span className="cv-wm-in">
        h
        <i className="cv-c cv-c-tl" />
        <i className="cv-c cv-c-tr" />
        <i className="cv-c cv-c-bl" />
        <i className="cv-c cv-c-br" />
      </span>
    </span>
  );
}
