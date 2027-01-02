import { getWorks } from "@/components/research/works";
import { profile } from "@/content/profile";
import Option from "../Patents";

export default async function Page() {
  return <Option works={await getWorks()} scholar={profile.links.scholar} />;
}
