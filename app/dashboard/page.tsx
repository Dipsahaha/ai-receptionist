import type { Metadata } from "next";
import { Dashboard } from "../../components/Dashboard";

export const metadata: Metadata = { title: "Dashboard | Harbor Dental" };

export default function Page() {
  return <Dashboard />;
}
