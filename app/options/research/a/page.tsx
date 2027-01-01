import Shelf from "../Shelf";
import { getThings } from "../things";

export default async function Page() {
  return <Shelf all={await getThings()} />;
}
