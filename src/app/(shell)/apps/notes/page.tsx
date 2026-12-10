import type { Metadata } from "next";
import { requireAppEnabled } from "@/lib/app-guard";
import { NotesView } from "@/modules/notes/NotesView";

export const metadata: Metadata = {
  title: "Quick Notes",
};

export default async function NotesPage() {
  await requireAppEnabled("notes");
  return <NotesView />;
}
