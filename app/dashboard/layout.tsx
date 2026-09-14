import type { Metadata } from "next";

/* app/dashboard/page.tsx is a client component and cannot export metadata;
   this layout exists solely to give the route its title/OG surface. */

const dashboardDescription =
  "Your identity workspace: score, evidence ledger, attestations, trust graph and chain coverage.";

export const metadata: Metadata = {
  title: "Dashboard | Kyro",
  description: dashboardDescription,
  alternates: { canonical: "/dashboard" },
  openGraph: {
    title: "Dashboard | Kyro",
    description: dashboardDescription,
    type: "website",
    url: "/dashboard",
    images: ["/brand/kyro-og.png"]
  }
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
