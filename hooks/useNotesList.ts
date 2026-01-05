"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import NotesProps from "@/lib/types/notesList";
import { useSelectedFolder } from "@/context/SelectedFolderContext";
import { useFoldersList } from "./useFoldersList";
import { useNotesListContext } from "@/context/NotesListContext";

/* -------------------- TIPOS -------------------- */

type NotesCount = {
  allNotes: number;
  trash: number;
  favorites: number;
  recent: number;
  archived: number;
  tags: Record<string, number>;
};

const SYSTEM_FOLDERS = [
  "all-notes",
  "trash",
  "favorites",
  "recent",
  "archived",
];

/* -------------------- HOOK -------------------- */

export function useNotesList() {
  const { selectedItem: selectedFolder } = useSelectedFolder();
  const { tags } = useFoldersList();
  const { notes, setNotes } = useNotesListContext();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  /* -------------------- FETCH -------------------- */

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/notesList");

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Erro ${res.status}: ${res.statusText}`
        );
      }

      const data = await res.json();
      setNotes(data.notes || []);
    } catch (err: any) {
      console.error("Erro no fetchNotes:", err);
      setError(err.message || "Erro ao carregar notas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  /* -------------------- HELPERS -------------------- */

  const normalizeArray = (value?: string[]) =>
    Array.isArray(value) ? value : [];

  const isInTrash = (note: NotesProps) =>
    normalizeArray(note.folder).includes("trash");

  const isArchived = (note: NotesProps) =>
    normalizeArray(note.folder).includes("archived");

  /* -------------------- FILTER BY FOLDER -------------------- */

  const filterByFolder = useCallback(
    (list: NotesProps[]) => {
      if (!selectedFolder) return [];

      switch (selectedFolder) {
        case "all-notes":
          return list.filter((n) => !isInTrash(n) && !isArchived(n));

        case "trash":
          return list.filter(isInTrash);

        case "archived":
          return list.filter((n) => isArchived(n) && !isInTrash(n));

        case "favorites":
          return list.filter(
            (n) => n.isFavorite && !isInTrash(n) && !isArchived(n)
          );

        case "recent":
          return list.filter(
            (n) => n.isRecent && !isInTrash(n) && !isArchived(n)
          );

        default:
          // TAG
          return list.filter((note) => {
            if (isInTrash(note)) return false;

            const noteTags = normalizeArray(note.tags);
            return noteTags.some(
              (t) => t.toLowerCase() === selectedFolder.toLowerCase()
            );
          });
      }
    },
    [selectedFolder]
  );

  /* -------------------- SEARCH -------------------- */

  const applySearch = useCallback(
    (list: NotesProps[]) => {
      if (!searchQuery.trim()) return list;

      const term = searchQuery.toLowerCase();

      return list.filter((note) => {
        const tags = normalizeArray(note.tags);

        return (
          note.title?.toLowerCase().includes(term) ||
          tags.some((t) => t.toLowerCase().includes(term))
        );
      });
    },
    [searchQuery]
  );

  /* -------------------- FILTERED NOTES (DERIVED STATE) -------------------- */

  const filteredNotes = useMemo(() => {
    const byFolder = filterByFolder(notes);
    return applySearch(byFolder);
  }, [notes, filterByFolder, applySearch]);

  /* -------------------- COUNTS -------------------- */

  const notesCounts = useMemo<NotesCount>(() => {
    const counts: NotesCount = {
      allNotes: 0,
      trash: 0,
      favorites: 0,
      recent: 0,
      archived: 0,
      tags: {},
    };

    notes.forEach((note) => {
      const tags = normalizeArray(note.tags);

      if (isInTrash(note)) {
        counts.trash++;
        return;
      }

      if (!isArchived(note)) counts.allNotes++;
      if (note.isFavorite && !isArchived(note)) counts.favorites++;
      if (note.isRecent && !isArchived(note)) counts.recent++;
      if (isArchived(note)) counts.archived++;

      tags.forEach((tag) => {
        const key = tag.toLowerCase();
        counts.tags[key] = (counts.tags[key] || 0) + 1;
      });
    });

    return counts;
  }, [notes]);

  /* -------------------- API -------------------- */

  return {
    allNotes: notes,
    filteredNotes,

    loading,
    error,

    searchQuery,
    setSearchQuery,
    clearSearch: () => setSearchQuery(""),

    refetch: fetchNotes,

    notesCounts,

    isSystemFolder: (id: string) => SYSTEM_FOLDERS.includes(id.toLowerCase()),

    isTag: (id: string) =>
      tags.some((t) => t.id.toLowerCase() === id.toLowerCase()),
  };
}
