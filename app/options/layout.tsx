import Nav from "@/components/site/Nav";

export const metadata = { title: { absolute: "Options" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main>{children}</main>
    </>
  );
}
