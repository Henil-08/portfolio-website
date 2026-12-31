import Nav from "@/components/home/Nav";
import "@/components/home/home.css";
import "./options.css";
import Switch from "./Switch";

export const metadata = { title: { absolute: "Projects, three options" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Switch />
      <main>{children}</main>
    </>
  );
}
