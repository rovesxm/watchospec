import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/data/site-settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ settings }, authUser] = await Promise.all([
    getSiteSettings(),
    getCurrentUserContext(),
  ]);

  const navbarUser = authUser
    ? {
        email: authUser.email,
        fullName: authUser.profile.full_name,
        role: authUser.profile.role,
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={navbarUser} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
