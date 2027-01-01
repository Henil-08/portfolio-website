import Quoted from "../Quoted";
import { getThings } from "../things";

export default async function Page() {
  return <Quoted all={await getThings()} />;
}
