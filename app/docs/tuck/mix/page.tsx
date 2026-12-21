import { permanentRedirect } from "next/navigation";

// Squared was option 2 of the Tuck worlds and became the identity. Its book (and its source) now
// lives at /docs/squared.
export default function MixPage() {
  permanentRedirect("/docs/squared");
}
