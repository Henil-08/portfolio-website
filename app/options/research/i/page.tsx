import { getWorks } from "@/components/research/works";
import { profile } from "@/content/profile";
import { getCitations } from "@/lib/citations";
import Research from "../Research";

export default async function Page() {
  return <Research works={await getWorks()} cites={await getCitations()} scholar={profile.links.scholar} art="i" />;
}
