"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import EditorToolbar from "./EditorToolbar";
import { useSelectedNote } from "@/context/SelectedNoteContext";
import ButtonAddTag from "../_ui/Button/ButtonAddTag";
import { useNotesManager } from "@/hooks/useNotesManager";
import { useNotesList } from "@/hooks/useNotesList";
import { useNotesListContext } from "@/context/NotesListContext";
import debounce from "lodash/debounce";
import ButtonDeleteNote from "../_ui/Button/ButtonDeleteNote";
import ButtonAddFavorite from "../_ui/Button/ButtonAddFavorite";
import ButtonArchieve from "../_ui/Button/ButtonArchieve";
import { useFoldersList } from "@/hooks/useFoldersList";
import FolderList from "../FoldersList/FolderList";

export default function HomePage() {
  const [isClient, setIsClient] = useState(false);
  const { selectedNoteId, selectedNote, updateNoteInList } = useSelectedNote();
  const { updateNoteFecth } = useNotesManager();
  const { refetch } = useNotesList();
  const { updateNote } = useNotesListContext();

  const [localNote, setLocalNote] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isArchived, setIsArchived] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [folder, setFolder] = useState<string[]>(["all-notes"]);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const isInitialLoad = useRef(true);
  const noteUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdates = useRef<Map<string | number, any>>(new Map());
  const {
    tags,
    loading,
    error,
    isMutating,
    createTag,
    deleteTag,
    getTagByLabel,
    refetchFolders,
  } = useFoldersList();

  useEffect(() => {
    if (selectedNote) {
      const pendingUpdate = pendingUpdates.current.get(selectedNote.id);
      if (pendingUpdate) {
        const updatedNote = { ...selectedNote, ...pendingUpdate };
        setLocalNote(updatedNote);
        setTitle(updatedNote.title || "");
        setIsFavorite(updatedNote.isFavorite || false);
        setIsArchived(updatedNote.isArchived || false);
        setIsDeleted(updatedNote.isDeleted || false);
        setFolder(updatedNote.folder || ["all-notes"]);
        pendingUpdates.current.delete(selectedNote.id);
      } else {
        setLocalNote(selectedNote);
        setTitle(selectedNote.title || "");
        setIsFavorite(selectedNote.isFavorite || false);
        setIsArchived(selectedNote.isArchived || false);
        setIsDeleted(selectedNote.isDeleted || false);
        setFolder(selectedNote.folder || ["all-notes"]);
      }

      isInitialLoad.current = true;
    }
  }, [selectedNote]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const syncWithServer = useCallback(
    async (noteData: any) => {
      if (!selectedNoteId) return;

      try {
        setIsSaving(true);
        console.log("Sincronizando com servidor:", noteData);

        pendingUpdates.current.set(selectedNoteId, noteData);

        await updateNoteFecth(selectedNoteId, noteData);

        updateNote(selectedNoteId, noteData);
        updateNoteInList(selectedNoteId, noteData);
        pendingUpdates.current.delete(selectedNoteId);
        setLastSaved(new Date());
        refetch();

        return true;
      } catch (error) {
        console.error("Erro ao salvar nota:", error);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [selectedNoteId, updateNoteFecth, updateNote, updateNoteInList, refetch]
  );
  console.log("NOTA ID", selectedNoteId);

  const updateNoteWithFolderLogic = useCallback(
    async (updates: any) => {
      if (!selectedNoteId || !localNote) return;

      const newIsDeleted = updates.isDeleted ?? isDeleted;
      const newIsArchived = updates.isArchived ?? isArchived;

      let newFolder = folder;

      if (newIsDeleted) {
        newFolder = ["trash"];
        updates.isArchived = false;
      } else if (newIsArchived) {
        newFolder = ["archived"];
        updates.isDeleted = false;
      } else {
        newFolder = ["all-notes"];
      }

      const noteData = {
        ...localNote,
        ...updates,
        folder: newFolder,
      };

      if (updates.isDeleted !== undefined) setIsDeleted(updates.isDeleted);
      if (updates.isArchived !== undefined) setIsArchived(updates.isArchived);
      setFolder(newFolder);
      setLocalNote(noteData);

      return await syncWithServer(noteData);
    },
    [selectedNoteId, localNote, isDeleted, isArchived, folder, syncWithServer]
  );

  const autoSaveTitle = useCallback(
    debounce(async (newTitle: string) => {
      if (!selectedNoteId || !localNote) return;

      const noteData = {
        ...localNote,
        title: newTitle,
        isDeleted: isDeleted,
        isFavorite: isFavorite,
        isArchived: isArchived,
        folder: isDeleted
          ? ["trash"]
          : isArchived
          ? ["archived"]
          : ["all-notes"],
      };

      await syncWithServer(noteData);
    }, 1000),
    [
      selectedNoteId,
      localNote,
      isDeleted,
      isFavorite,
      isArchived,
      syncWithServer,
    ]
  );

  useEffect(() => {
    if (!selectedNoteId || !localNote || isInitialLoad.current) {
      if (isInitialLoad.current) isInitialLoad.current = false;
      return;
    }

    if (noteUpdateTimeoutRef.current) {
      clearTimeout(noteUpdateTimeoutRef.current);
    }

    noteUpdateTimeoutRef.current = setTimeout(async () => {
      const noteData = {
        ...localNote,
        title: title,
        isDeleted: isDeleted,
        isFavorite: isFavorite,
        isArchived: isArchived,
        folder: isDeleted
          ? ["trash"]
          : isArchived
          ? ["archived"]
          : ["all-notes"],
      };

      console.log("Auto-save acionado:", noteData);
      await syncWithServer(noteData);
    }, 500);

    return () => {
      if (noteUpdateTimeoutRef.current) {
        clearTimeout(noteUpdateTimeoutRef.current);
      }
    };
  }, [title, isFavorite, isArchived, isDeleted, localNote]);

  const handleToggleFavorite = useCallback(async () => {
    const newIsFavorite = !isFavorite;

    setIsFavorite(newIsFavorite);
    setLocalNote((prev: any) => ({ ...prev, isFavorite: newIsFavorite }));

    const updates = { isFavorite: newIsFavorite };

    if (selectedNoteId) {
      updateNote(selectedNoteId, updates);
    }

    const noteData = {
      ...localNote,
      ...updates,
    };

    await syncWithServer(noteData);
  }, [isFavorite, selectedNoteId, localNote, updateNote, syncWithServer]);

  const handleToggleArchive = useCallback(async () => {
    const newIsArchived = !isArchived;

    setIsArchived(newIsArchived);
    setIsDeleted(false);
    setLocalNote((prev: any) => ({
      ...prev,
      isArchived: newIsArchived,
      isDeleted: false,
    }));

    await updateNoteWithFolderLogic({
      isArchived: newIsArchived,
      isDeleted: false,
    });
  }, [isArchived, updateNoteWithFolderLogic]);

  const handleToggleDelete = useCallback(async () => {
    const newIsDeleted = !isDeleted;

    setIsDeleted(newIsDeleted);
    setIsArchived(false);
    setLocalNote((prev: any) => ({
      ...prev,
      isDeleted: newIsDeleted,
      isArchived: false,
    }));

    await updateNoteWithFolderLogic({
      isDeleted: newIsDeleted,
      isArchived: false,
    });
  }, [isDeleted, updateNoteWithFolderLogic]);

  const handleDeleteTagNote = async (tag: string) => {
    setLocalNote((prev: any) => {
      const updateTags = {
        ...prev,
        tags: prev.tags.filter((t: string) => t !== tag),
      };

      syncWithServer(updateTags).catch((error) => {
        console.error("Erro ao sincronizar:", error);
      });

      return updateTags;
    });
  };
  const handleTagsChange = async (tagsData: string[]) => {
    // Atualiza o estado local imediatamente
    setLocalNote((prev: any) => {
      if (!prev) return prev;

      const updatedNote = {
        ...prev,
        tags: tagsData,
      };

      // Sincroniza com o servidor
      syncWithServer(updatedNote).catch((error) => {
        console.error("Erro ao sincronizar:", error);
      });

      return updatedNote;
    });
  };
  const handleDeleteTag = async (tagId: string) => {
    console.log("tagID", tagId);
    const result = await deleteTag(tagId);
    if (result.success) {
      console.log("Tag excluída com sucesso");
      refetchFolders();
    } else {
      console.error("Erro ao excluir tag:", result.error);
      alert("Erro ao excluir tag: " + result.error);
    }
  };

  const handleCreateTag = async (name: string) => {
    if (!name.trim()) return;

    if (!selectedNoteId) return;

    const result = await createTag({
      label: name,
      count: 1,
      idNotas: [selectedNoteId],
    });

    if (result.success) {
      console.log("Tag criada:", result.tag);
      refetchFolders();
    } else {
      console.error("Erro ao criar tag:", result.error);
    }
  };

  useEffect(() => {
    return () => {
      if (noteUpdateTimeoutRef.current) {
        clearTimeout(noteUpdateTimeoutRef.current);
      }
      pendingUpdates.current.clear();
    };
  }, []);

  if (!isClient) {
    return null;
  }

  if (!selectedNoteId) {
    return (
      <div className="flex-1 bg-gray-900 flex flex-col min-w-0 ">
        <div className="flex-1 overflow-hidden bg-[#0D0D0D] flex flex-col">
          <div
            className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:w-2
                      [&::-webkit-scrollbar-track]:bg-gray-900
                      [&::-webkit-scrollbar-thumb]:bg-gray-700
                      [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb:hover]:bg-gray-600
                      [scrollbar-width]:thin
                      [scrollbar-color]:#4a5568_#1a202c"
          >
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-2">
                Nenhuma nota selecionada
              </h3>
              <p>Selecione uma nota na lista ao lado para começar a editar</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-900 flex flex-col min-w-0 ">
      <div className="flex-1 overflow-hidden bg-[#0D0D0D] flex flex-col">
        <div
          className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:w-2
                    [&::-webkit-scrollbar-track]:bg-gray-900
                    [&::-webkit-scrollbar-thumb]:bg-gray-700
                    [&::-webkit-scrollbar-thumb]:rounded-full
                    [&::-webkit-scrollbar-thumb:hover]:bg-gray-600
                    [scrollbar-width]:thin
                    [scrollbar-color]:#4a5568_#1a202c"
        >
          <input
            type="text"
            placeholder="Título da nota..."
            className="w-full text-3xl font-bold bg-transparent text-white mb-6 focus:outline-none placeholder-gray-500"
            value={title}
            onChange={(e) => {
              const newTitle = e.target.value;
              setTitle(newTitle);
              setLocalNote((prev: any) => ({ ...prev, title: newTitle }));
              autoSaveTitle(newTitle);
            }}
            onBlur={() => {
              if (selectedNoteId && localNote) {
                const noteData = {
                  ...localNote,
                  title: title,
                };
                syncWithServer(noteData);
              }
            }}
          />

          <div className="flex justify-between items-center pb-4 pt-4 border-t border-gray-700">
            <div className="flex gap-2">
              <ButtonAddFavorite
                isFavorite={isFavorite}
                isDeleted={isDeleted}
                isSaving={isSaving}
                handleToggleFavorite={handleToggleFavorite}
              />

              <ButtonArchieve
                isArchived={isArchived}
                isSaving={isSaving}
                isDeleted={isDeleted}
                handleToggleArchive={handleToggleArchive}
              />
            </div>

            <ButtonDeleteNote
              isDeleted={isDeleted}
              isSaving={isSaving}
              handleToggleDelete={handleToggleDelete}
            />
          </div>

          <div className="pt-4 border-t border-gray-700 mb-6">
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex justify-between">
                <span>Criada em:</span>
                <span>
                  {localNote?.createdAt
                    ? new Date(localNote.createdAt).toLocaleDateString("pt-BR")
                    : "Data não disponível"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Última edição:</span>
                <span>{localNote?.lastUpdated || "Agora"}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {localNote?.tags &&
              localNote.tags.length > 0 &&
              localNote.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-blue-900 text-blue-300 rounded-full text-sm flex items-center"
                >
                  {tag}
                  <button
                    className="ml-2 text-s hover:text-red-400"
                    onClick={() => {
                      handleDeleteTagNote(tag);
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}

            <ButtonAddTag
              noteTags={localNote?.tags || []}
              allTags={tags}
              onTagsChange={handleTagsChange}
              onDeleteTag={handleDeleteTag}
              onAddTag={handleCreateTag}
            />
          </div>

          <EditorToolbar />
        </div>
      </div>
    </div>
  );
}
