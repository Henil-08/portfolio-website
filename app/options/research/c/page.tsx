import { getWorks } from "@/components/research/works";
import { profile } from "@/content/profile";
import Option from "../Questions";

export default async function Page() {
  return <Option works={await getWorks()} scholar={profile.links.scholar} />;
}
