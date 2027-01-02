import { notFound } from "next/navigation";
import Address from "../Address";
import Meet from "../Meet";
import Message from "../Message";
import Mirror from "../Mirror";
import "@/components/home/home.css";
import "../contact.css";

const ALL: Partial<Record<string, React.ComponentType>> = { e: Address, f: Message, g: Meet, h: Mirror };

export default async function Page({ params }: PageProps<"/options/contact/[at]">) {
  const One = ALL[(await params).at];
  if (!One) notFound();
  return <One />;
}
