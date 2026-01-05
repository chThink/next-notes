// context/SelectedNoteContext.tsx - ATUALIZADO COM NOVAS FUNÇÕES
"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import NotesProps from "@/lib/types/notesList";

interface SelectedNoteContextType {
  selectedNoteId: number | null;
  selectedNote: NotesProps | null;
  setSelectedNoteId: (id: number | null) => void;
  setSelectedNote: (note: NotesProps | null) => void;
  updateSelectedNoteFromList: (notesList: NotesProps[]) => void;

  notesList: NotesProps[];
  setNotesList: (notes: NotesProps[]) => void;
  addNoteToList: (note: NotesProps) => void;
  updateNoteInList: (id: number, updates: Partial<NotesProps>) => void;
  deleteNoteFromList: (id: number) => void;
  refreshNotesList: () => Promise<void>;
}

const SelectedNoteContext = createContext<SelectedNoteContextType | undefined>(
  undefined
);

export function SelectedNoteProvider({ children }: { children: ReactNode }) {
  const [selectedNoteId, setSelectedNoteIdState] = useState<number | null>(
    null
  );
  const [selectedNote, setSelectedNoteState] = useState<NotesProps | null>(
    null
  );
  const [notesList, setNotesListState] = useState<NotesProps[]>([]);

  // Função para encontrar a nota pelo ID na lista
  const findNoteById = (
    notesList: NotesProps[],
    id: number | null
  ): NotesProps | null => {
    if (!id || !notesList.length) return null;
    return notesList.find((note) => note.id === id) || null;
  };

  // Função para atualizar a nota selecionada baseada na lista de notas
  const updateSelectedNoteFromList = (notesList: NotesProps[]) => {
    if (selectedNoteId && notesList.length) {
      const foundNote = findNoteById(notesList, selectedNoteId);
      if (foundNote) {
        setSelectedNoteState(foundNote);
      } else {
        console.log("⚠️ Contexto: Nota não encontrada para ID", selectedNoteId);
        setSelectedNoteState(null);
        setSelectedNoteIdState(null);
      }
    }
  };

  const setSelectedNoteId = (id: number | null) => {
    setSelectedNoteIdState(id);
  };

  const setSelectedNote = (note: NotesProps | null) => {
    setSelectedNoteState(note);
    if (note) {
      setSelectedNoteIdState(note.id);
    } else {
      setSelectedNoteIdState(null);
    }
  };

  const setNotesList = (notes: NotesProps[]) => {
    setNotesListState(notes);

    if (selectedNoteId && notes.length > 0) {
      const foundNote = findNoteById(notes, selectedNoteId);
      if (foundNote) {
        setSelectedNoteState(foundNote);
      } else {
        setSelectedNoteState(null);
        setSelectedNoteIdState(null);
      }
    }
  };

  const addNoteToList = (note: NotesProps) => {
    setNotesListState((prevNotes) => {
      const exists = prevNotes.some((n) => n.id === note.id);
      if (exists) {
        return prevNotes.map((n) => (n.id === note.id ? note : n));
      }
      return [...prevNotes, note];
    });
  };

  const updateNoteInList = (id: number, updates: Partial<NotesProps>) => {
    setNotesListState((prevNotes) =>
      prevNotes.map((note) => (note.id === id ? { ...note, ...updates } : note))
    );

    if (selectedNoteId === id) {
      const updatedNote = notesList.find((n) => n.id === id);
      if (updatedNote) {
        setSelectedNoteState({ ...updatedNote, ...updates });
      }
    }
  };

  const deleteNoteFromList = (id: number) => {
    setNotesListState((prevNotes) =>
      prevNotes.filter((note) => note.id !== id)
    );

    if (selectedNoteId === id) {
      setSelectedNoteState(null);
      setSelectedNoteIdState(null);
    }
  };

  const refreshNotesList = async () => {
    try {
      const response = await fetch("/api/notesList");
      if (!response.ok) throw new Error("Erro ao buscar notas");
      const data = await response.json();

      setNotesListState(data.notes || []);

      return data.notes || [];
    } catch (error) {
      console.error("❌ Contexto: Erro ao buscar notas:", error);
      throw error;
    }
  };

  useEffect(() => {
    refreshNotesList();
  }, []);

  return (
    <SelectedNoteContext.Provider
      value={{
        // Funções originais (mantidas intactas)
        selectedNoteId,
        selectedNote,
        setSelectedNoteId,
        setSelectedNote,
        updateSelectedNoteFromList,

        // Novas funções para gerenciar a lista
        notesList,
        setNotesList,
        addNoteToList,
        updateNoteInList,
        deleteNoteFromList,
        refreshNotesList,
      }}
    >
      {children}
    </SelectedNoteContext.Provider>
  );
}

export function useSelectedNote() {
  const context = useContext(SelectedNoteContext);
  if (context === undefined) {
    throw new Error(
      "useSelectedNote must be used within a SelectedNoteProvider"
    );
  }
  return context;
}
