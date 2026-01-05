"use client";

interface ButtonArchieveProps {
  isArchived: boolean;
  isSaving: boolean;
  isDeleted: boolean;
  handleToggleArchive: () => void;
}

export default function ButtonArchieve({
  isArchived,
  isSaving,
  isDeleted,
  handleToggleArchive,
}: ButtonArchieveProps) {
  return (
    <button
      onClick={handleToggleArchive}
      disabled={isSaving || isDeleted}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
        isArchived
          ? "bg-purple-600 hover:bg-purple-700 text-white"
          : "bg-gray-700 hover:bg-gray-600 text-white"
      } ${isSaving || isDeleted ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isArchived ? " Desarquivar" : "Arquivar"}
    </button>
  );
}
