import Nav from "@/components/home/Nav";
import Title from "@/components/home/Title";
import Bar from "./Bar";
import "./shared.css";

export const metadata = { title: { absolute: "Options" }, robots: { index: false } };

const sections = [{ id: "research", name: "Research" }];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Bar />
      <main>{children}</main>
      <Title sections={sections} />
    </>
  );
}
