// components/HeaderNotesList.tsx - VERSÃO SIMPLIFICADA
"use client";

import { useSelectedFolder } from "@/context/SelectedFolderContext";
import ButtonCreateNewNote from "../_ui/Button/ButtonCreateNewNote";
import { useNotesList } from "@/hooks/useNotesList";
import Image from "next/image";
import { useFoldersList } from "@/hooks/useFoldersList";

export default function HeaderNotesList() {
  const { filteredNotes } = useNotesList();
  const { selectedItem } = useSelectedFolder();
  const { systemFolders } = useFoldersList();

  const getIcon = () => {
    const folder = systemFolders?.find((f) => f.id === selectedItem);
    if (folder?.icon) return folder.icon;
  };

  const getDisplayName = () => {
    const folder = systemFolders?.find((f) => f.id === selectedItem);
    if (folder?.label) return folder.label;

    switch (selectedItem) {
      case "all-notes":
        return "Todas as Notas";
      case "favorites":
        return "Favoritos";
      case "recent":
        return "Recentes";
      case "archived":
        return "Arquivadas";
      case "trash":
        return "Lixeira";
      default:
        return selectedItem.charAt(0).toUpperCase() + selectedItem.slice(1);
    }
  };

  return (
    <div className="text-white p-6 pb-0">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center">
          <Image
            src={getIcon() || "/Tag.png"}
            alt="favorite icon"
            width={20}
            height={20}
            className="mr-3"
          />
          <div>
            {getDisplayName()}
            <span className="ml-2 text-sm font-normal text-gray-400">
              ({filteredNotes.length})
            </span>
          </div>
        </h2>
        <ButtonCreateNewNote />
      </div>
    </div>
  );
}
