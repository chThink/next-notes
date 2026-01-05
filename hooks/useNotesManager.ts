// hooks/useNotesManager.ts
"use client";

import { useNotesListContext } from "@/context/NotesListContext";
import { useSelectedNote } from "@/context/SelectedNoteContext";
import { useState, useCallback } from "react";

export function useNotesManager() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { addNoteToList, updateSelectedNoteFromList } = useSelectedNote();
  const { addNote } = useNotesListContext();

  // Criar nova nota
  const createNote = useCallback(async (noteData: any) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(noteData),
      });

      if (!response.ok) {
        throw new Error("Erro ao criar nota");
      }

      const newNote = await response.json();
      console.log("Nota criada na API:", newNote);

      addNote(newNote);

      return newNote;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Atualizar nota
  const updateNoteFecth = useCallback(async (noteId: number, updates: any) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/notes", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: noteId,
          ...updates,
        }),
      });

      if (!response.ok) {
        throw new Error("Erro ao atualizar nota");
      }

      const updatedNote = await response.json();
      return updatedNote;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Atualizar parcialmente (apenas título ou tags)
  const patchNote = useCallback(async (noteId: number, updates: any) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/notes", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: noteId,
          ...updates,
        }),
      });

      if (!response.ok) {
        throw new Error("Erro ao atualizar nota");
      }

      const updatedNote = await response.json();
      return updatedNote;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Deletar nota
  const deleteNote = useCallback(async (noteId: number) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/notes", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: noteId }),
      });

      if (!response.ok) {
        throw new Error("Erro ao deletar nota");
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Mover para lixeira
  const moveToTrash = useCallback(
    async (noteId: number) => {
      return updateNoteFecth(noteId, {
        folder: ["trash"],
        updatedAt: new Date().toISOString(),
      });
    },
    [updateNoteFecth]
  );

  // Restaurar da lixeira
  const restoreFromTrash = useCallback(
    async (noteId: number) => {
      return updateNoteFecth(noteId, {
        folder: [],
        updatedAt: new Date().toISOString(),
      });
    },
    [updateNoteFecth]
  );

  // Marcar/desmarcar como favorita
  const toggleFavorite = useCallback(
    async (noteId: number, isFavorite: boolean) => {
      return patchNote(noteId, {
        isFavorite: !isFavorite,
        updatedAt: new Date().toISOString(),
      });
    },
    [patchNote]
  );

  // Adicionar/remover tags
  const updateTags = useCallback(
    async (noteId: number, tags: string[]) => {
      return patchNote(noteId, {
        tags,
        updatedAt: new Date().toISOString(),
      });
    },
    [patchNote]
  );

  // Adicionar tag individual
  const addTag = useCallback(
    async (noteId: number, tag: string) => {
      // Primeiro busca a nota atual
      const response = await fetch(`/api/notes/${noteId}`);
      const note = await response.json();

      const currentTags = Array.isArray(note.tags) ? note.tags : [];
      const newTags = [...currentTags, tag];

      return updateTags(noteId, newTags);
    },
    [updateTags]
  );

  // Remover tag individual
  const removeTag = useCallback(
    async (noteId: number, tag: string) => {
      const response = await fetch(`/api/notes/${noteId}`);
      const note = await response.json();

      const currentTags = Array.isArray(note.tags) ? note.tags : [];
      const newTags = currentTags.filter((t: string) => t !== tag);

      return updateTags(noteId, newTags);
    },
    [updateTags]
  );

  // Arquivar/desarquivar
  const toggleArchive = useCallback(
    async (noteId: number, isArchived: boolean) => {
      const response = await fetch(`/api/notes/${noteId}`);
      const note = await response.json();

      const currentFolders = Array.isArray(note.folder) ? note.folder : [];
      let newFolders;

      if (isArchived) {
        // Remover do arquivado
        newFolders = currentFolders.filter((f: string) => f !== "archived");
      } else {
        // Adicionar ao arquivado
        newFolders = [...currentFolders, "archived"];
      }

      return updateNoteFecth(noteId, {
        folder: newFolders,
        updatedAt: new Date().toISOString(),
      });
    },
    [updateNoteFecth]
  );

  return {
    loading,
    error,
    createNote,
    updateNoteFecth,
    patchNote,
    deleteNote,
    moveToTrash,
    restoreFromTrash,
    toggleFavorite,
    updateTags,
    addTag,
    removeTag,
    toggleArchive,
  };
}
