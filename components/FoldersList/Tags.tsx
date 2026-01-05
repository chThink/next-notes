"use client";

import Image from "next/image";
import { useSelectedFolder } from "@/context/SelectedFolderContext";
import { useFoldersList } from "@/hooks/useFoldersList";
import { useNotesList } from "@/hooks/useNotesList";

export default function Tags() {
  const { selectedItem, setSelectedItem } = useSelectedFolder();
  const { tags, loading } = useFoldersList();
  const { notesCounts } = useNotesList();

  if (loading) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between px-2 mb-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Tags
        </h3>
      </div>

      <div className="space-y-1">
        {tags.map((tag) => {
          const isSelected = selectedItem === tag.id;

          return (
            <button
              key={tag.id}
              onClick={() => setSelectedItem(tag.id)}
              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                isSelected ? "bg-gray-700 text-white" : "hover:bg-gray-800"
              }`}
            >
              <div className="flex items-center">
                <Image
                  src={tag.icon}
                  alt="tag icon"
                  width={20}
                  height={20}
                  className="mr-3"
                />
                <span className="font-medium">{tag.label}</span>
              </div>

              <span className="text-sm text-gray-400">
                {notesCounts.tags[tag.id.toLowerCase()] ?? 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
