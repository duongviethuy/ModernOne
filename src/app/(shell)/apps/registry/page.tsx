import type { Metadata } from "next";
import { getAllApps } from "@/config/apps";
import { requireAppEnabled } from "@/lib/app-guard";
import { RegistryView } from "@/modules/registry/RegistryView";

export const metadata: Metadata = {
  title: "Module Registry",
};

export default function RegistryPage() {
  requireAppEnabled("registry");
  const apps = getAllApps();
  return <RegistryView apps={apps} />;
}
