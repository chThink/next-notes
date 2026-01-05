"use client";

import { useSelectedNote } from "@/context/SelectedNoteContext";
import { useNotesList } from "@/hooks/useNotesList";
import { useNotesManager } from "@/hooks/useNotesManager";
import { useEffect, useRef, useState } from "react";

export default function WorkingEditor() {
  const editorRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { selectedNote, selectedNoteId } = useSelectedNote();
  const [contentHeight, setContentHeight] = useState<number>(0);
  const { updateNoteFecth } = useNotesManager();
  const { refetch } = useNotesList();
  const [text, setText] = useState("");

  useEffect(() => {
    if (editorRef.current && selectedNote) {
      editorRef.current.textContent = selectedNote.text || "";
      setTimeout(() => {
        if (editorRef.current) {
          const height = editorRef.current.scrollHeight;
          setContentHeight(height);
        }
      }, 0);
    } else if (editorRef.current && !selectedNote) {
      editorRef.current.textContent = "";
      setContentHeight(0);
    }
  }, [selectedNote]);

  useEffect(() => {
    const updateHeight = () => {
      if (editorRef.current) {
        const height = editorRef.current.scrollHeight;
        const viewportHeight = window.innerHeight;

        const newHeight = Math.max(height, viewportHeight);
        setContentHeight(newHeight);
      }
    };

    const observer = new MutationObserver(updateHeight);

    if (editorRef.current) {
      observer.observe(editorRef.current, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    window.addEventListener("resize", updateHeight);

    updateHeight();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.execCommand("insertLineBreak");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      const height = editorRef.current.scrollHeight;
      const viewportHeight = window.innerHeight;

      const newHeight = Math.max(height, viewportHeight);
      setContentHeight(newHeight);
    }

    if (selectedNoteId && editorRef.current) {
      const newText = editorRef.current.textContent || "";
      updateNoteFecth(selectedNoteId, { text: newText });
      refetch();
    }
  };

  if (!selectedNoteId) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0D0D0D] text-gray-500">
        <div className="text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold mb-2">
            Nenhuma nota selecionada
          </h3>
          <p>Selecione uma nota na lista ao lado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-[#0D0D0D]" style={{ minHeight: "100vh" }}>
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-auto"
        style={{
          minHeight: "100vh",
          height: contentHeight > 0 ? "auto" : "100vh",
        }}
      >
        <div
          ref={editorRef}
          contentEditable
          className="min-h-screen w-full p-6 bg-[#0D0D0D] text-white focus:outline-none"
          style={{
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
            fontFamily: "monospace",
            lineHeight: "1.6",
            outline: "none",
            minHeight: "100vh",
            height: contentHeight > 0 ? "auto" : "100vh",
          }}
          data-gramm="false"
          data-gramm_editor="false"
          data-enable-grammarly="false"
          onInput={handleInput}
          onChange={(e) => {
            const newText = (e.target as HTMLDivElement).textContent || "";
            setText(newText);
            updateNoteFecth(selectedNoteId, { text: newText });
          }}
          onBlur={() => {
            refetch();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              refetch();
              e.preventDefault();
            }
          }}
        />
      </div>
    </div>
  );
}
