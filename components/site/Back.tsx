/** The way out of a page of its own, to the section of the home page it belongs to. First thing in the page. */
export default function Back({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <a className="pill back" href={to}>
      {children}
    </a>
  );
}
