// context/SelectionContext.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface SelectionContextType {
  selectedItem: string;
  setSelectedItem: (id: string) => void;
}

const SelectionContext = createContext<SelectionContextType | undefined>(
  undefined
);

export function SelectedFolderProvider({ children }: { children: ReactNode }) {
  const [selectedItem, setSelectedItem] = useState<string>("all-notes");

  return (
    <SelectionContext.Provider value={{ selectedItem, setSelectedItem }}>
      {children}
    </SelectionContext.Provider>
  );
}

export function useSelectedFolder() {
  const context = useContext(SelectionContext);
  if (!context) {
    throw new Error(
      "useSelectedFolder must be used within a SelectedFolderProvider"
    );
  }
  return context;
}
