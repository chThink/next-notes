// app/api/notes/route.ts - VERSÃO COMPLETA
import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "lib/data/NotesList.json");

// Helper para ler o arquivo
async function readNotesFile() {
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

// Helper para escrever no arquivo
async function writeNotesFile(data: any) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// GET - Buscar todas as notas
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder");
    const tag = searchParams.get("tag");

    const data = await readNotesFile();

    let notes = data.notes || [];

    // Filtros opcionais
    if (folder) {
      notes = notes.filter(
        (note: any) =>
          Array.isArray(note.folder) && note.folder.includes(folder)
      );
    }

    if (tag) {
      notes = notes.filter(
        (note: any) => Array.isArray(note.tags) && note.tags.includes(tag)
      );
    }

    return NextResponse.json({ notes });
  } catch (error) {
    return NextResponse.json({ error: "Erro ao ler notas" }, { status: 500 });
  }
}

// GET - Buscar nota por ID
export async function GET_ID(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await readNotesFile();
    const note = data.notes.find((n: any) => n.id.toString() === params.id);

    if (!note) {
      return NextResponse.json(
        { error: "Nota não encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar nota" }, { status: 500 });
  }
}

// POST - Criar nova nota
export async function POST(request: Request) {
  try {
    const newNote = await request.json();
    const data = await readNotesFile();

    // Gera novo ID
    const newId =
      data.notes.length > 0
        ? Math.max(...data.notes.map((n: any) => n.id)) + 1
        : 1;

    const noteWithId = {
      id: newId,
      title: newNote.title || "",
      text: newNote.text || "",
      preview: newNote.preview || newNote.text?.substring(0, 100) || "",
      tags: newNote.tags || [],
      folder: newNote.folder || [],
      isFavorite: newNote.isFavorite || false,
      isRecent: newNote.isRecent || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastUpdated: "Agora",
    };

    data.notes.unshift(noteWithId);
    await writeNotesFile(data);

    return NextResponse.json(noteWithId, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Erro ao criar nota" }, { status: 500 });
  }
}

// PUT - Atualizar nota existente
export async function PUT(request: Request) {
  try {
    const updatedNote = await request.json();
    const data = await readNotesFile();

    const index = data.notes.findIndex((n: any) => n.id === updatedNote.id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Nota não encontrada" },
        { status: 404 }
      );
    }

    // Mantém dados originais e atualiza apenas os fornecidos
    data.notes[index] = {
      ...data.notes[index],
      ...updatedNote,
      updatedAt: new Date().toISOString(),
      lastUpdated: "Agora",
    };

    await writeNotesFile(data);

    return NextResponse.json(data.notes[index]);
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao atualizar nota" },
      { status: 500 }
    );
  }
}

// PATCH - Atualizar parcialmente (apenas título ou tags, por exemplo)
export async function PATCH(request: Request) {
  try {
    const partialUpdate = await request.json();
    const { id, ...updates } = partialUpdate;

    if (!id) {
      return NextResponse.json(
        { error: "ID da nota é obrigatório" },
        { status: 400 }
      );
    }

    const data = await readNotesFile();
    const index = data.notes.findIndex((n: any) => n.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Nota não encontrada" },
        { status: 404 }
      );
    }

    // Atualiza apenas os campos fornecidos
    data.notes[index] = {
      ...data.notes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
      lastUpdated: "Agora",
    };

    // Atualiza preview se o texto mudar
    if (updates.text) {
      data.notes[index].preview = updates.text.substring(0, 100);
    }

    await writeNotesFile(data);

    return NextResponse.json(data.notes[index]);
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao atualizar nota" },
      { status: 500 }
    );
  }
}

// DELETE - Remover nota
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "ID da nota é obrigatório" },
        { status: 400 }
      );
    }

    const data = await readNotesFile();
    const initialLength = data.notes.length;

    data.notes = data.notes.filter((n: any) => n.id !== id);

    if (data.notes.length === initialLength) {
      return NextResponse.json(
        { error: "Nota não encontrada" },
        { status: 404 }
      );
    }

    await writeNotesFile(data);

    return NextResponse.json({
      success: true,
      message: "Nota removida com sucesso",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao remover nota" },
      { status: 500 }
    );
  }
}
