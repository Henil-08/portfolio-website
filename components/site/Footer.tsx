// The footer on the desk. Contact has its own section at the end of the page, so this only holds
// the stamp and Tuck's controls: he's optional, and these work whether he's on screen or not.
import { StampMark } from "@/components/squared";
import TuckControls from "./TuckControls";

export default function Footer() {
  return (
    <footer className="site-foot">
      <StampMark size={48} ink="patina-deep" />
      <TuckControls />
    </footer>
  );
}
