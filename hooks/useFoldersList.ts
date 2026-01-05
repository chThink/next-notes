// hooks/useFoldersList.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { FoldersData, TagFolder, Folder } from "@/lib/types/folders";

interface CreateTagData {
  label: string;
  count?: number;
  idNotas?: number[];
}

export function useFoldersList() {
  const [data, setData] = useState<FoldersData>({
    tags: [],
    foldersSystem: [],
    folder: [], // Inicializar como array vazio
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  // Função para buscar pastas/tags da API
  const fetchFolders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/folders");

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const jsonData = await response.json();

      // Garantir que todos os campos existam
      setData({
        tags: jsonData.tags || [],
        foldersSystem: jsonData.foldersSystem || [],
        folder: jsonData.folder || [], // Use folder (singular)
      });
      setError(null);
    } catch (err) {
      console.error("Erro ao buscar pastas:", err);
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, []);

  // Buscar dados inicialmente
  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  // ========== FUNÇÕES PARA TAGS ==========

  // Criar nova tag - usa POST
  const createTag = useCallback(async (tagData: CreateTagData) => {
    setIsMutating(true);
    try {
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          label: tagData.label,
          count: tagData.count || 1,
          idNotas: tagData.idNotas || [],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Atualizar o estado local com a nova tag
        setData((prev) => ({
          ...prev,
          tags: [...prev.tags, result.tag],
        }));

        return {
          success: true,
          tag: result.tag,
        };
      } else {
        throw new Error(result.error || "Erro ao criar tag");
      }
    } catch (err) {
      console.error("Erro ao criar tag:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    } finally {
      setIsMutating(false);
    }
  }, []);

  // Atualizar tag existente - usa PUT
  const updateTag = useCallback(async (tagId: string, updates: any) => {
    setIsMutating(true);
    try {
      const response = await fetch("/api/folders", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tagId,
          ...updates,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Atualizar o estado local
        setData((prev) => ({
          ...prev,
          tags: prev.tags.map((tag) =>
            tag.id === tagId ? { ...tag, ...result.tag } : tag
          ),
        }));

        return {
          success: true,
          tag: result.tag,
        };
      } else {
        throw new Error(result.error || "Erro ao atualizar tag");
      }
    } catch (err) {
      console.error("Erro ao atualizar tag:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    } finally {
      setIsMutating(false);
    }
  }, []);

  // Excluir tag - usa DELETE
  const deleteTag = useCallback(async (tagId: string) => {
    setIsMutating(true);
    try {
      const response = await fetch(`/api/folders?id=${tagId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Atualizar o estado local removendo a tag
        setData((prev) => ({
          ...prev,
          tags: prev.tags.filter((tag) => tag.id !== tagId),
        }));

        return {
          success: true,
          deletedTag: result.deletedTag,
        };
      } else {
        throw new Error(result.error || "Erro ao excluir tag");
      }
    } catch (err) {
      console.error("Erro ao excluir tag:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    } finally {
      setIsMutating(false);
    }
  }, []);

  // Atualizar contagem de uma tag (adicionar/remover nota)
  const updateTagCount = useCallback(
    async (tagId: string, noteId: number, action: "add" | "remove") => {
      setIsMutating(true);
      try {
        const response = await fetch("/api/folders", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tagId,
            action: action === "add" ? "addNote" : "removeNote",
            noteId,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
          // Atualizar o estado local
          setData((prev) => ({
            ...prev,
            tags: prev.tags.map((tag) =>
              tag.id === tagId ? { ...tag, ...result.tag } : tag
            ),
          }));

          return { success: true };
        } else {
          throw new Error(result.error || "Erro ao atualizar contador");
        }
      } catch (err) {
        console.error("Erro ao atualizar contador de tag:", err);
        return {
          success: false,
          error: err instanceof Error ? err.message : "Erro desconhecido",
        };
      } finally {
        setIsMutating(false);
      }
    },
    []
  );

  // Atualizar múltiplas tags de uma vez
  const updateMultipleTagsCount = useCallback(
    async (
      operations: Array<{
        tagId: string;
        noteId: number;
        action: "add" | "remove";
      }>
    ) => {
      setIsMutating(true);
      try {
        // Executar todas as operações
        const results = await Promise.all(
          operations.map((op) => updateTagCount(op.tagId, op.noteId, op.action))
        );

        // Verificar se alguma operação falhou
        const hasError = results.some((result) => !result.success);

        if (hasError) {
          throw new Error("Uma ou mais operações falharam");
        }

        return { success: true };
      } catch (err) {
        console.error("Erro ao atualizar múltiplas tags:", err);
        return {
          success: false,
          error: err instanceof Error ? err.message : "Erro desconhecido",
        };
      } finally {
        setIsMutating(false);
      }
    },
    [updateTagCount]
  );

  // Buscar tag por label (nome)
  const getTagByLabel = useCallback(
    (label: string) => {
      return data.tags.find(
        (tag) => tag.label.toLowerCase() === label.toLowerCase()
      );
    },
    [data.tags]
  );

  // Buscar tag por ID
  const getTagById = useCallback(
    (id: string) => {
      return data.tags.find((tag) => tag.id === id);
    },
    [data.tags]
  );

  // Verificar se uma tag existe
  const tagExists = useCallback(
    (label: string) => {
      return data.tags.some(
        (tag) => tag.label.toLowerCase() === label.toLowerCase()
      );
    },
    [data.tags]
  );

  // Obter tags mais usadas (ordenadas por count)
  const getMostUsedTags = useCallback(
    (limit: number = 5) => {
      return [...data.tags].sort((a, b) => b.count - a.count).slice(0, limit);
    },
    [data.tags]
  );

  // ========== FUNÇÕES PARA PASTAS ==========

  // Criar nova pasta do usuário
  const createUserFolder = useCallback(async (label: string, icon?: string) => {
    setIsMutating(true);
    try {
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          label: label.trim(),
          icon: icon || "📁",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Atualizar estado local
        setData((prev) => ({
          ...prev,
          folder: [...prev.folder, result.folder],
        }));

        return {
          success: true,
          folder: result.folder,
        };
      } else {
        throw new Error(result.error || "Erro ao criar pasta");
      }
    } catch (err) {
      console.error("Erro ao criar pasta:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    } finally {
      setIsMutating(false);
    }
  }, []);

  // Excluir pasta do usuário
  const deleteUserFolder = useCallback(async (folderId: string) => {
    setIsMutating(true);
    try {
      const response = await fetch(`/api/folders?id=${folderId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ folderId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Atualizar estado local
        setData((prev) => ({
          ...prev,
          folder: prev.folder.filter((folder) => folder.id !== folderId),
        }));

        return { success: true };
      } else {
        throw new Error(result.error || "Erro ao excluir pasta");
      }
    } catch (err) {
      console.error("Erro ao excluir pasta:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    } finally {
      setIsMutating(false);
    }
  }, []);

  // ========== FUNÇÕES GERAIS ==========

  // Obter todos os itens como uma lista única
  const getAllItems = useCallback(() => {
    return [...data.foldersSystem, ...data.folder, ...data.tags];
  }, [data]);

  // Buscar item por ID (qualquer tipo)
  const getItemById = useCallback(
    (id: string) => {
      const allItems = getAllItems();
      return allItems.find((item: any) => item.id === id);
    },
    [getAllItems]
  );

  // Refetch dos dados
  const refetchFolders = fetchFolders;

  // Estatísticas - com segurança para valores undefined
  const stats = {
    totalTags: data?.tags?.length || 0,
    totalSystemFolders: data?.foldersSystem?.length || 0,
    totalUserFolders: data?.folder?.length || 0,
    totalItems:
      (data?.tags?.length || 0) +
      (data?.foldersSystem?.length || 0) +
      (data?.folder?.length || 0),
    totalNotesInAll: getAllItems().reduce(
      (sum: number, item: any) => sum + (item?.count || 0),
      0
    ),
    mostUsedTag:
      data.tags.length > 0
        ? [...data.tags].sort((a, b) => b.count - a.count)[0]
        : null,
  };

  return {
    // Dados
    tags: data.tags,
    systemFolders: data.foldersSystem,
    userFolders: data.folder,
    allItems: getAllItems(),

    // Estados
    loading,
    error,
    isMutating,

    // Métodos principais
    refetchFolders,

    // Métodos para tags
    createTag,
    updateTag,
    deleteTag,
    updateTagCount,
    updateMultipleTagsCount,
    getTagByLabel,
    getTagById,
    tagExists,
    getMostUsedTags,

    // Métodos para pastas
    createUserFolder,
    deleteUserFolder,

    // Métodos gerais
    getItemById,

    // Estatísticas
    stats,
  };
}
