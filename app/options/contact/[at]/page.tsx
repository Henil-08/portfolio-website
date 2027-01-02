import { notFound } from "next/navigation";
import Mirror from "../Mirror";
import "@/components/home/home.css";
import "../contact.css";

export default async function Page({ params }: PageProps<"/options/contact/[at]">) {
  const { at } = await params;
  if (at !== "i" && at !== "j") notFound();
  return <Mirror call={at === "i" ? "sentence" : "month"} />;
}
