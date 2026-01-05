"use client";

import { useSelectedNote } from "@/context/SelectedNoteContext";
import { useState } from "react";

interface FolderItem {
  id: string;
  label: string;
  count: number;
  icon: string;
  idNotas: number[];
  color?: string; // Apenas para tags
}

interface NoteTagsSelected {
  noteTags?: string[]; // Array de tags já selecionadas
  allTags: FolderItem[]; // Todas as tags disponíveis
  onTagsChange?: (selectedTags: string[]) => void; // Callback quando tags mudarem
  onDeleteTag?: (tagId: string) => void; // Callback para excluir uma tag pelo ID
  onAddTag?: (name: string) => void; // Callback para adicionar uma nova tag
}

export default function ButtonCreateNewNote({
  noteTags,
  allTags,
  onTagsChange,
  onDeleteTag,
  onAddTag,
}: NoteTagsSelected) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>(noteTags || []);
  const [newTag, setNewTag] = useState("");
  const [tagToDelete, setTagToDelete] = useState<FolderItem | null>(null);
  const { selectedNoteId, selectedNote, updateNoteInList } = useSelectedNote();

  // Abrir/fechar modal
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
    setTagToDelete(null);
  };

  // Fechar modal ao clicar fora
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      toggleModal();
    }
  };

  // Alternar seleção de tag
  const toggleTagSelection = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };

  // Adicionar nova tag
  const handleAddNewTag = () => {
    if (newTag.trim() && !allTags.some((tag) => tag.label === newTag.trim())) {
      const tagToAdd = newTag.trim();
      if (onAddTag) {
        onAddTag(tagToAdd);
      }
      setSelectedTags((prev) => [...prev, tagToAdd]);
      if (onTagsChange) {
        onTagsChange([...selectedTags, tagToAdd]);
      }
      setNewTag("");
    }
  };

  // Confirmar exclusão de tag
  const confirmDeleteTag = () => {
    if (tagToDelete && onDeleteTag) {
      onDeleteTag(tagToDelete.id);
      // Remover da seleção se estiver selecionada
      if (selectedTags.includes(tagToDelete.label)) {
        setSelectedTags((prev) => prev.filter((t) => t !== tagToDelete.label));
      }
      setTagToDelete(null);
    }
  };

  // Aplicar seleção
  const handleApply = () => {
    if (onTagsChange) {
      onTagsChange(selectedTags);
    }
    toggleModal();
  };

  // Cancelar
  const handleCancel = () => {
    if (!noteTags) return;
    setSelectedTags(noteTags); // Restaurar seleção original
    toggleModal();
  };

  // Tags disponíveis (todas menos as já selecionadas)
  const availableTags = allTags.filter(
    (tag) => !selectedTags.includes(tag.label)
  );

  return (
    <>
      {/* Botão para abrir modal */}
      <button
        onClick={toggleModal}
        className="px-3 py-1 bg-gray-800 text-gray-400 rounded-full text-sm hover:bg-gray-700 transition-colors"
      >
        + Adicionar tags
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={handleBackdropClick}
        >
          <div
            className="bg-gray-800 rounded-lg w-full max-w-md max-h-[80vh] overflow-hidden border border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white">
                Adicionar Tags
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Selecione tags existentes, crie novas ou exclua
              </p>
            </div>

            {/* Conteúdo */}
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              {/* Tags selecionadas */}
              {selectedTags.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-300 mb-2">
                    Tags selecionadas: ({selectedTags.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.map((tag) => (
                      <div
                        key={tag}
                        className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded-full text-sm"
                      >
                        <span>{tag}</span>
                        <button
                          onClick={() => toggleTagSelection(tag)}
                          className="ml-1 text-xs hover:text-red-300"
                          title="Remover da seleção"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags disponíveis */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-medium text-gray-300">
                    Tags disponíveis ({availableTags.length})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableTags.length > 0 ? (
                    availableTags.map((tag) => (
                      <div
                        key={tag.id}
                        className="flex items-center gap-1 bg-gray-700 text-white px-3 py-1 rounded-full text-sm"
                      >
                        <button
                          onClick={() => toggleTagSelection(tag.label)}
                          className=" bg-gray-700 text-gray-300 rounded-full text-sm hover:bg-gray-600 transition-colors"
                        >
                          {tag.label}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setTagToDelete(tag);
                          }}
                          className="ml-1 text-xs text-gray-400 hover:text-red-300"
                          title="Excluir tag"
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm italic">
                      Nenhuma tag disponível
                    </p>
                  )}
                </div>
              </div>

              {/* Criar nova tag */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">
                  Criar nova tag:
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddNewTag()}
                    placeholder="Digite o nome da tag"
                    className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAddNewTag}
                    disabled={!newTag.trim()}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Criar
                  </button>
                </div>
                {allTags.some((tag) => tag.label === newTag.trim()) && (
                  <p className="text-yellow-500 text-xs mt-2">
                    Esta tag já existe! Selecione-a na lista acima.
                  </p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-700 flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApply}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação de exclusão */}
      {tagToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-sm p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">
              Confirmar exclusão
            </h3>
            <p className="text-gray-300 mb-2">
              Tem certeza que deseja excluir a tag{" "}
              <span className="font-semibold text-white">
                "{tagToDelete.label}"
              </span>
              ?
            </p>
            {tagToDelete.count > 0 && (
              <p className="text-yellow-500 text-sm mb-4">
                ⚠️ Esta tag está sendo usada em {tagToDelete.count} nota(s). A
                exclusão irá remover esta tag de todas as notas.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTagToDelete(null)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeleteTag}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
