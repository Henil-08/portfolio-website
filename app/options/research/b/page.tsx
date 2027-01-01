import Sentence from "../Sentence";
import { getThings } from "../things";

export default async function Page() {
  return <Sentence all={await getThings()} />;
}
