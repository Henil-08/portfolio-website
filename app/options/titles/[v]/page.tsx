import Titled from "../Titled";

export const dynamicParams = false;
export const generateStaticParams = () => ["1", "2", "3", "4", "5"].map((v) => ({ v }));

export default async function Page({ params }: { params: Promise<{ v: string }> }) {
  return <Titled v={(await params).v} />;
}
