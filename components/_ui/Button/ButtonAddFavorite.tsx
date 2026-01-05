"use client";

interface ButtonAddFavoriteProps {
  isFavorite: boolean;
  isSaving: boolean;
  isDeleted: boolean;
  handleToggleFavorite: () => void;
}
export default function ButtonAddFavorite({
  isFavorite,
  isSaving,
  isDeleted,
  handleToggleFavorite,
}: ButtonAddFavoriteProps) {
  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isSaving}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
        isFavorite
          ? "bg-yellow-600 hover:bg-yellow-700 text-white"
          : "bg-gray-700 hover:bg-gray-600 text-white"
      } ${isSaving || isDeleted ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isFavorite ? "Favorito" : "Favoritar"}
    </button>
  );
}
