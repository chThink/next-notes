"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import HeaderNotesList from "./HeaderNotesList";
import { useNotesList } from "@/hooks/useNotesList";
import { useSelectedNote } from "@/context/SelectedNoteContext";
import { useSelectedFolder } from "@/context/SelectedFolderContext";

import iconHeart from "@/public/Heart.png";
import Search from "../_ui/Search/Search";
import { useNotesListContext } from "@/context/NotesListContext";

/* -------------------- EMPTY STATE -------------------- */

function EmptyState({ folder }: { folder: string }) {
  if (folder === "trash") {
    return (
      <>
        <div className="text-4xl mb-2">🗑️</div>
        <div className="text-lg mb-1">Lixeira vazia</div>
        <div className="text-sm">As notas excluídas aparecerão aqui</div>
      </>
    );
  }

  if (folder === "favorites") {
    return (
      <>
        <div className="text-4xl mb-2">⭐</div>
        <div className="text-lg mb-1">Nenhum favorito</div>
        <div className="text-sm">Marque notas como favoritas</div>
      </>
    );
  }

  return (
    <>
      <div className="text-4xl mb-2">📝</div>
      <div className="text-lg mb-1">Nenhuma nota encontrada</div>
      <div className="text-sm">
        {folder === "all-notes"
          ? "Crie sua primeira nota!"
          : `Nenhuma nota em "${folder}"`}
      </div>
    </>
  );
}

/* -------------------- COMPONENT -------------------- */

export default function NotesList() {
  const { filteredNotes, loading, error, searchQuery, setSearchQuery } =
    useNotesList();
  const { selectedItem: selectedFolder } = useSelectedFolder();
  const { selectedNoteId, setSelectedNoteId, setSelectedNote } =
    useSelectedNote();

  const [localSearchQuery, setLocalSearchQuery] = useState("");

  /* -------------------- SEARCH HANDLER -------------------- */

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  /* -------------------- SELECTION SYNC -------------------- */

  useEffect(() => {
    setSelectedNoteId(null);
    setSelectedNote(null);
  }, [selectedFolder]);

  useEffect(() => {
    if (!filteredNotes.length) {
      setSelectedNoteId(null);
      setSelectedNote(null);
      return;
    }

    if (searchQuery) return;

    const firstNote = filteredNotes[0];

    const selectedStillExists = filteredNotes.some(
      (note) => note.id === selectedNoteId
    );

    if (!selectedNoteId || !selectedStillExists) {
      setSelectedNoteId(firstNote.id);
      setSelectedNote(firstNote);
    }
  }, [filteredNotes, searchQuery, selectedNoteId]);

  /* -------------------- STATES -------------------- */

  if (loading) {
    return (
      <Sidebar>
        <HeaderNotesList />
        <div className="px-6 mt-4">
          <Search onSearch={handleSearch} />
        </div>

        <CenteredText>Carregando notas...</CenteredText>
      </Sidebar>
    );
  }

  if (error) {
    return (
      <Sidebar>
        <HeaderNotesList />
        <div className="px-6 mt-4">
          <Search onSearch={handleSearch} />
        </div>

        <CenteredText error>Erro ao carregar notas: {error}</CenteredText>
      </Sidebar>
    );
  }

  if (!filteredNotes.length) {
    return (
      <Sidebar>
        <HeaderNotesList />
        <div className="px-6 mt-4">
          <Search onSearch={handleSearch} />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 px-6">
          <EmptyState folder={selectedFolder} />
        </div>
      </Sidebar>
    );
  }

  /* -------------------- LIST -------------------- */

  return (
    <Sidebar>
      <HeaderNotesList />

      <div className="px-6 mt-4">
        <Search onSearch={handleSearch} />
      </div>

      <div
        className="flex-1 overflow-y-auto px-6 mt-4 scrollbar [&::-webkit-scrollbar]:w-2
                      [&::-webkit-scrollbar-track]:bg-gray-900
                      [&::-webkit-scrollbar-thumb]:bg-gray-700
                      [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb:hover]:bg-gray-600
                      [scrollbar-width]:thin
                      [scrollbar-color]:#4a5568_#1a202c"
      >
        {filteredNotes.map((note) => {
          const isSelected = selectedNoteId === note.id;

          return (
            <div
              key={note.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setSelectedNoteId(note.id);
                setSelectedNote(note);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setSelectedNoteId(note.id);
                  setSelectedNote(note);
                }
              }}
              className={`p-4 mb-2 rounded-lg cursor-pointer transition-all border
                ${
                  isSelected
                    ? "border-blue-500 bg-gray-750"
                    : "border-gray-700 bg-gray-800 hover:bg-gray-700"
                }
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-white truncate pr-2">
                  {note.title || "Sem título"}
                </h3>

                {note.isFavorite && (
                  <Image
                    src={iconHeart}
                    alt="favorite"
                    width={20}
                    height={20}
                  />
                )}
              </div>

              <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                {note.preview || note.text?.slice(0, 100) || "Sem conteúdo..."}
              </p>

              <div className="flex justify-between items-center">
                <div className="flex flex-wrap gap-1">
                  {note.tags?.length ? (
                    <>
                      {note.tags.slice(0, 3).map((tag, i) => (
                        <span
                          key={`${note.id}-${tag}-${i}`}
                          className="px-2 py-1 text-xs rounded bg-gray-700 text-gray-300 truncate max-w-[80px]"
                          title={tag}
                        >
                          {tag}
                        </span>
                      ))}
                      {note.tags.length > 3 && (
                        <span className="px-2 py-1 text-xs rounded bg-gray-800 text-gray-400">
                          +{note.tags.length - 3}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded bg-gray-800 text-gray-500 italic">
                      sem tags
                    </span>
                  )}
                </div>

                <span className="text-xs text-gray-500 shrink-0 ml-2">
                  {note.lastUpdated}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Sidebar>
  );
}

/* -------------------- UI HELPERS -------------------- */

function Sidebar({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full md:w-[25%] bg-[#0D0D0D] border-r border-gray-700 flex flex-col">
      {children}
    </div>
  );
}

function CenteredText({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <div
      className={`flex-1 flex items-center justify-center px-6 ${
        error ? "text-red-400" : "text-gray-400"
      }`}
    >
      {children}
    </div>
  );
}
