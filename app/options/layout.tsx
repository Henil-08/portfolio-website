import Nav from "@/components/site/Nav";
import Bar from "./Bar";
import "./shared.css";

export const metadata = { title: { absolute: "Options" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Bar />
      <main>{children}</main>
    </>
  );
}
