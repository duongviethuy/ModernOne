"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Plus, Search, Trash2 } from "lucide-react";

interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

const STORAGE_KEY = "modern-one-quick-notes-v1";
const NOTES_EVENT = "modern-one-notes-change";

const DEFAULT_NOTES: NoteItem[] = [
  {
    id: "welcome-note",
    title: "Chào mừng đến với Modern One",
    content:
      "Đây là mini-app mẫu đầu tiên nằm gọn trong src/modules/notes/. Mọi ghi chú đều được lưu cục bộ trên trình duyệt để bạn thử nghiệm ngay.",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

let cachedRaw: string | null = null;
let cachedNotes: NoteItem[] = DEFAULT_NOTES;

function subscribeNotes(callback: () => void) {
  window.addEventListener(NOTES_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(NOTES_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getNotesSnapshot(): NoteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedNotes;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedNotes = DEFAULT_NOTES;
      return cachedNotes;
    }
    const parsed = JSON.parse(raw) as NoteItem[];
    cachedNotes = Array.isArray(parsed) ? parsed : DEFAULT_NOTES;
    return cachedNotes;
  } catch {
    return DEFAULT_NOTES;
  }
}

function getServerNotesSnapshot(): NoteItem[] {
  return DEFAULT_NOTES;
}

function saveNotes(next: NoteItem[]) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedNotes = next;
    localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(NOTES_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function NotesView() {
  const notes = useSyncExternalStore(
    subscribeNotes,
    getNotesSnapshot,
    getServerNotesSnapshot
  );
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_NOTES[0].id);
  const [query, setQuery] = useState("");

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const activeNote =
    notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const createNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: "Ghi chú mới",
      content: "",
      updatedAt: new Date().toISOString(),
    };
    saveNotes([newNote, ...notes]);
    setSelectedId(newNote.id);
  };

  const updateNote = (
    id: string,
    patch: Partial<Pick<NoteItem, "title" | "content">>
  ) => {
    saveNotes(
      notes.map((note) =>
        note.id === id
          ? { ...note, ...patch, updatedAt: new Date().toISOString() }
          : note
      )
    );
  };

  const deleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    saveNotes(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id ?? "");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Module · Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Quick Notes
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ứng dụng ghi chú tối giản, tách biệt hoàn toàn trong thư mục{" "}
            <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-foreground">
              src/modules/notes
            </code>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={createNote}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tạo ghi chú
        </button>
      </div>

      <div className="grid min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface-elevated lg:grid-cols-12">
        {/* Note List */}
        <div className="flex flex-col border-b border-border bg-surface lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm ghi chú..."
                className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-border overflow-y-auto">
            {filteredNotes.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted">
                Không có ghi chú nào phù hợp.
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={`flex flex-col items-start gap-1 p-4 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-surface-hover"
                    }`}
                  >
                    <span className="line-clamp-1 text-sm font-medium">
                      {note.title || "Chưa đặt tiêu đề"}
                    </span>
                    <span
                      className={`line-clamp-2 text-xs ${
                        isSelected ? "text-accent-foreground/75" : "text-muted"
                      }`}
                    >
                      {note.content || "Trống..."}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Editor */}
        <div className="flex flex-col lg:col-span-8">
          {activeNote ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) =>
                    updateNote(activeNote.id, { title: e.target.value })
                  }
                  placeholder="Tiêu đề ghi chú..."
                  className="w-full bg-transparent text-base font-semibold text-foreground placeholder:text-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => deleteNote(activeNote.id)}
                  aria-label="Xóa ghi chú"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                value={activeNote.content}
                onChange={(e) =>
                  updateNote(activeNote.id, { content: e.target.value })
                }
                placeholder="Bắt đầu viết nội dung..."
                className="min-h-[420px] flex-1 resize-none bg-transparent p-5 text-sm leading-relaxed text-foreground placeholder:text-muted focus:outline-none"
              />
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <p className="text-sm text-muted">
                Chưa có ghi chú nào được chọn.
              </p>
              <button
                type="button"
                onClick={createNote}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3.5 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tạo ghi chú đầu tiên
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
