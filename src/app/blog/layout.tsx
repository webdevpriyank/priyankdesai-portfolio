import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";

export default async function BlogLayout({ children }: { children: React.ReactNode }) {
  const profile = await prisma.profile.findFirst().catch(() => null);
  const name = profile?.name ?? "Priyank Desai";

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-base-950 bg-grid-pattern bg-grid [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_20%,transparent_70%)]"
      />
      <Navbar name={name} />
      <main>{children}</main>
      <Footer
        name={name}
        githubUrl={profile?.githubUrl}
        linkedinUrl={profile?.linkedinUrl}
        twitterUrl={profile?.twitterUrl}
      />
    </>
  );
}
