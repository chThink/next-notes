"use client";

import FolderList from "@/components/FoldersList/FolderList";
import Note from "@/components/Note/Note";
import NotesList from "@/components/NotesList/NotesList";
import { useNotesList } from "@/hooks/useNotesList";

export default function HomePage() {
  const { allNotes, loading, error } = useNotesList();
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">Carregando notas...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900">
      <div className="flex flex-col md:flex-row h-full">
        <FolderList />

        <NotesList />

        <Note />
      </div>
    </div>
  );
}
