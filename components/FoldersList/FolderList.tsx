"use client";

import HeaderFolderList from "./HeaderFolderList";
import Tags from "./Tags";
import NotesSystem from "./NotesSystem";

export default function FolderList() {
  return (
    <div className="w-full md:w-[20%] bg-[#0D0D0D] text-gray-300 border-r border-gray-800 flex flex-col">
      <HeaderFolderList />
      <div
        className="flex-1 overflow-y-auto p-4  [&::-webkit-scrollbar]:w-2
                      [&::-webkit-scrollbar-track]:bg-gray-900
                      [&::-webkit-scrollbar-thumb]:bg-gray-700
                      [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb:hover]:bg-gray-600
                      [scrollbar-width]:thin
                      [scrollbar-color]:#4a5568_#1a202c"
      >
        <NotesSystem />

        <Tags />
      </div>
    </div>
  );
}
