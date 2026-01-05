"use client";

import Image from "next/image";
import { useSelectedFolder } from "@/context/SelectedFolderContext";
import { useFoldersList } from "@/hooks/useFoldersList";
import { useNotesList } from "@/hooks/useNotesList";

export default function NotesSystem() {
  const { systemFolders } = useFoldersList();
  const { notesCounts } = useNotesList();

  const countsByFolderId: Record<string, number> = {
    "all-notes": notesCounts.allNotes,
    favorites: notesCounts.favorites,
    recent: notesCounts.recent,
    archived: notesCounts.archived,
    trash: notesCounts.trash,
  };
  const { selectedItem, setSelectedItem } = useSelectedFolder();

  return (
    <div className="mb-6 ">
      <div className="space-y-1">
        {systemFolders.map((folder) => {
          const isSelected = selectedItem === folder.id;

          return (
            <button
              key={folder.id}
              onClick={() => setSelectedItem(folder.id)}
              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                isSelected ? "bg-gray-700 text-white" : "hover:bg-gray-800"
              }`}
            >
              <div className="flex items-center">
                <Image
                  src={folder.icon}
                  alt="folder icon"
                  width={20}
                  height={20}
                  className="mr-3"
                />
                <span className="font-medium">{folder.label}</span>
              </div>
              <div className="flex items-center space-x-2">
                {countsByFolderId[folder.id] ?? 0}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
