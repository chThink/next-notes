"use client";

interface ButtonDeleteNoteProps {
  isDeleted: boolean;
  isSaving: boolean;
  handleToggleDelete: () => void;
}

export default function ButtonDeleteNote({
  isDeleted,
  isSaving,
  handleToggleDelete,
}: ButtonDeleteNoteProps) {
  return (
    <button
      onClick={handleToggleDelete}
      disabled={isSaving}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
        isDeleted
          ? "bg-green-600 hover:bg-green-700 text-white"
          : "bg-red-600 hover:bg-red-700 text-white"
      } ${isSaving ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isDeleted ? "Restaurar" : "Excluir"}
    </button>
  );
}
