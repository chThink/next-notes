// components/SearchBar.tsx - BARRA DE BUSCA PURA
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import iconSearch from "@/public/Search.png";

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  onSearch,
  placeholder = "Buscar por título ou tags...",
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const searchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleInputChange = (value: string) => {
    setQuery(value);

    // Debounce: espera 300ms antes de fazer a busca
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      onSearch(value);
    }, 300);
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              handleClear();
            }
          }}
          placeholder={placeholder}
          className="w-full px-4 py-2 pl-10 pr-10 rounded-lg 
                   bg-gray-700 text-white 
                   border border-gray-600 
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400"
        />

        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          <Image src={iconSearch} alt="search icon" width={20} height={20} />
        </div>

        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 
                     text-gray-400 hover:text-white transition-colors"
            aria-label="Limpar busca"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
