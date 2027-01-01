import Flow from "../Flow";

export const dynamicParams = false;
export const generateStaticParams = () => ["a", "b", "c", "d"].map((v) => ({ v }));

export default async function Page({ params }: { params: Promise<{ v: string }> }) {
  return <Flow v={(await params).v as "a" | "b" | "c" | "d"} />;
}
