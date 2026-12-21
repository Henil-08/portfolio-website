import { permanentRedirect } from "next/navigation";

// Squared was option 2 of the Tuck worlds and became the identity. Its book lives at /docs/squared;
// the book's source (Book.tsx and the sheets) stays in this folder.
export default function MixPage() {
  permanentRedirect("/docs/squared");
}
