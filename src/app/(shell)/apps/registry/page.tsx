import type { Metadata } from "next";
import { getAllAppsFromDB } from "@/config/apps";
import { requireAppEnabled } from "@/lib/app-guard";
import { RegistryView } from "@/modules/registry/RegistryView";

export const metadata: Metadata = {
  title: "Module Registry",
};

export default async function RegistryPage() {
  await requireAppEnabled("registry");
  const apps = await getAllAppsFromDB();
  return <RegistryView apps={apps} />;
}
