// Remounts on top-level navigation, giving each section of the site a soft fade-in.
export default function Template({ children }) {
  return <div className="motion-safe:animate-[page_.45s_ease-out]">{children}</div>;
}
