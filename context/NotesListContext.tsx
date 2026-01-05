// context/NotesListContext.tsx
"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import NotesProps from "@/lib/types/notesList";

interface NotesListContextType {
  notes: NotesProps[];

  addNote: (note: NotesProps) => void;
  updateNote: (id: number, updates: Partial<NotesProps>) => void;
  deleteNote: (id: number) => void;
  setNotes: (notes: NotesProps[]) => void;
  allNotes: NotesProps[];

  fetchNotes: () => Promise<void>;
  createNoteInAPI: (noteData: Omit<NotesProps, "id">) => Promise<NotesProps>;
  updateNoteInAPI: (
    id: number,
    updates: Partial<NotesProps>
  ) => Promise<NotesProps>;
  deleteNoteInAPI: (id: number) => Promise<void>;

  loading: boolean;
  error: string | null;

  getNoteById: (id: number) => NotesProps | undefined;
  getNotesByFolder: (folder: string) => NotesProps[];
  getNotesByTag: (tag: string) => NotesProps[];
}

const NotesListContext = createContext<NotesListContextType | undefined>(
  undefined
);

export function NotesListProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<NotesProps[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allNotes, setAllnotes] = useState<NotesProps[]>([]);

  // ========== FUNÇÕES LOCAIS (atualização imediata) ==========

  const addNote = useCallback((note: NotesProps) => {
    setNotes((prevNotes) => {
      const exists = prevNotes.some((n) => n.id === note.id);
      if (exists) {
        return prevNotes.map((n) => (n.id === note.id ? note : n));
      }
      const newNotes = [note, ...prevNotes];
      console.log(`✅ ${prevNotes.length} → ${newNotes.length} notas`);
      return newNotes;
    });
    setAllnotes(notes);
  }, []);

  const updateNote = useCallback((id: number, updates: Partial<NotesProps>) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      )
    );
  }, []);

  const deleteNote = useCallback((id: number) => {
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
  }, []);

  // ========== FUNÇÕES DE API ==========

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/notesList");

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      setNotes(data.notes || []);
      return data.notes || [];
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      console.error("❌ NotesListContext: Erro ao buscar notas:", errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createNoteInAPI = useCallback(
    async (noteData: Omit<NotesProps, "id">) => {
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
          throw new Error(`Erro ${response.status} ao criar nota`);
        }

        const newNote = await response.json();

        addNote(newNote);

        return newNote;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erro desconhecido";
        console.error("❌ NotesListContext: Erro ao criar nota:", errorMessage);
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [addNote]
  );

  const updateNoteInAPI = useCallback(
    async (id: number, updates: Partial<NotesProps>) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/notes", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            ...updates,
            updatedAt: new Date().toISOString(),
          }),
        });

        if (!response.ok) {
          throw new Error(`Erro ${response.status} ao atualizar nota`);
        }

        const updatedNote = await response.json();

        updateNote(id, updates);

        return updatedNote;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erro desconhecido";
        console.error(
          "❌ NotesListContext: Erro ao atualizar nota:",
          errorMessage
        );
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [updateNote]
  );

  const deleteNoteInAPI = useCallback(
    async (id: number) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/notes", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        });

        if (!response.ok) {
          throw new Error(`Erro ${response.status} ao deletar nota`);
        }

        deleteNote(id);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erro desconhecido";
        console.error(
          "❌ NotesListContext: Erro ao deletar nota:",
          errorMessage
        );
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [deleteNote]
  );

  // ========== FUNÇÕES AUXILIARES ==========

  // Buscar nota por ID
  const getNoteById = useCallback(
    (id: number) => {
      return notes.find((note) => note.id === id);
    },
    [notes]
  );

  // Buscar notas por pasta
  const getNotesByFolder = useCallback(
    (folder: string) => {
      if (!folder || folder === "all-notes") return notes;

      return notes.filter((note) => {
        const folders = Array.isArray(note.folder) ? note.folder : [];
        if (folder === "trash") return folders.includes("trash");
        if (folder === "archived")
          return folders.includes("archived") && !folders.includes("trash");
        if (folder === "favorites")
          return (
            note.isFavorite &&
            !folders.includes("trash") &&
            !folders.includes("archived")
          );

        // Para outras pastas/tags
        return !folders.includes("trash") && !folders.includes("archived");
      });
    },
    [notes]
  );

  // Buscar notas por tag
  const getNotesByTag = useCallback(
    (tag: string) => {
      return notes.filter((note) => {
        const noteTags = Array.isArray(note.tags) ? note.tags : [];
        const folders = Array.isArray(note.folder) ? note.folder : [];

        // Não mostra notas na lixeira ou arquivadas
        if (folders.includes("trash") || folders.includes("archived"))
          return false;

        return noteTags.some((t) => t.toLowerCase() === tag.toLowerCase());
      });
    },
    [notes]
  );

  // ========== EFFECTS ==========

  // Carregar notas inicialmente (opcional)
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Debug: log quando as notas mudam
  useEffect(() => {}, [notes]);

  return (
    <NotesListContext.Provider
      value={{
        // Estado
        notes,
        loading,
        error,
        allNotes,
        // Funções locais
        addNote,
        updateNote,
        deleteNote,
        setNotes,

        // Funções de API
        fetchNotes,
        createNoteInAPI,
        updateNoteInAPI,
        deleteNoteInAPI,

        // Funções auxiliares
        getNoteById,
        getNotesByFolder,
        getNotesByTag,
      }}
    >
      {children}
    </NotesListContext.Provider>
  );
}

export function useNotesListContext() {
  const context = useContext(NotesListContext);
  if (context === undefined) {
    throw new Error(
      "useNotesListContext must be used within NotesListProvider"
    );
  }
  return context;
}
