"use client";

import { useState } from "react";
import Image from "next/image";
import iconAdd from "@/public/Plus.png";
import { useNotesManager } from "@/hooks/useNotesManager";
import { useNotesList } from "@/hooks/useNotesList";
import { useSelectedNote } from "@/context/SelectedNoteContext";
import { useNotesListContext } from "@/context/NotesListContext";

export default function ButtonCreateNewNote() {
  const [isCreating, setIsCreating] = useState(false);
  const { createNote, loading, error } = useNotesManager();
  const { refetch } = useNotesList();
  const { setSelectedNoteId, setSelectedNote } = useSelectedNote();
  const { addNote } = useNotesListContext();

  const handleCreateNote = async () => {
    try {
      setIsCreating(true);

      // Dados da nova nota
      const newNoteData = {
        title: "",
        text: "",
        preview: "",
        isFavorite: false,
        isRecent: true,
        tags: [],
        folder: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastUpdated: new Date().toLocaleDateString("pt-BR"),
      };

      const createdNote = await createNote(newNoteData);

      addNote(createdNote);
      setSelectedNoteId(createdNote.id);
      setSelectedNote(createdNote);

      setTimeout(async () => {
        await refetch();
      }, 500);

      setIsCreating(false);
    } catch (err) {
      console.error("❌ Erro ao criar nota:", err);
      setIsCreating(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleCreateNote}
        disabled={loading || isCreating}
        className="text-white font-medium hover:text-blue-400 transition-colors flex items-center gap-1"
      >
        <Image
          src={iconAdd}
          alt="favorite icon"
          width={20}
          height={20}
          className="mr-3"
        />
      </button>

      {error && <div className="mt-2 text-red-500 text-sm">Erro: {error}</div>}
    </div>
  );
}
