import Nav from "@/components/home/Nav";
import "./options.css";
import Switch from "./Switch";

export const metadata = { title: { absolute: "Experience, options" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Switch />
      <main>{children}</main>
    </>
  );
}
