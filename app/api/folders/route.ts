// app/api/folders/route.ts - VERSÃO COMPLETA
import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

// GET - para ler dados
export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "lib", "data", "folders.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const data = JSON.parse(fileContents);

    console.log("GET /api/folders - Retornando dados");
    return NextResponse.json(data);
  } catch (error) {
    console.error("Erro no GET:", error);
    return NextResponse.json(
      { error: "Erro ao carregar dados" },
      { status: 500 }
    );
  }
}

// POST - para criar tags
export async function POST(request: Request) {
  console.log("POST /api/folders - Recebendo requisição");

  try {
    // Ler o body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      console.error("Erro ao parsear JSON:", error);
      return NextResponse.json(
        {
          success: false,
          error: "JSON inválido",
          details: "Não foi possível parsear o JSON do body",
        },
        { status: 400 }
      );
    }

    console.log("Body recebido:", body);

    const { label, count = 1, idNotas = [] } = body;

    if (!label || label.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Nome da tag não fornecido" },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), "lib", "data", "folders.json");

    // Ler dados existentes
    const fileContents = await fs.readFile(filePath, "utf-8");
    const jsonData = JSON.parse(fileContents);

    // Verificar se tag já existe
    const tagExists = jsonData.tags?.some(
      (tag: any) => tag.label.toLowerCase() === label.toLowerCase().trim()
    );

    if (tagExists) {
      return NextResponse.json(
        { success: false, error: "Uma tag com este nome já existe" },
        { status: 400 }
      );
    }

    // Criar nova tag
    const newTag = {
      id: label
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
      label: label.trim(),
      count: count,
      icon: "/Tag.png",
      idNotas: idNotas,
      color: getRandomColor(),
    };

    // Inicializar array de tags se não existir
    if (!jsonData.tags) {
      jsonData.tags = [];
    }

    // Adicionar nova tag
    jsonData.tags.push(newTag);

    // Salvar dados atualizados
    await fs.writeFile(filePath, JSON.stringify(jsonData, null, 2), "utf-8");

    console.log(`✅ Tag "${newTag.label}" criada com sucesso!`);

    return NextResponse.json(
      {
        success: true,
        tag: newTag,
        message: "Tag criada com sucesso",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Erro no POST:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// PUT - para atualizar tags (adicionar/remover notas, mudar label, etc.)
export async function PUT(request: Request) {
  console.log("PUT /api/folders - Atualizando tag");

  try {
    const body = await request.json();
    console.log("Body recebido (PUT):", body);

    const { tagId, action, noteId, newLabel, count } = body;

    if (!tagId) {
      return NextResponse.json(
        { success: false, error: "ID da tag não fornecido" },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), "lib", "data", "folders.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const jsonData = JSON.parse(fileContents);

    // Encontrar a tag
    const tagIndex = jsonData.tags?.findIndex((tag: any) => tag.id === tagId);

    if (tagIndex === -1 || tagIndex === undefined) {
      return NextResponse.json(
        { success: false, error: "Tag não encontrada" },
        { status: 404 }
      );
    }

    const tag = jsonData.tags[tagIndex];

    // Executar ação baseada no parâmetro
    if (action === "addNote") {
      // Adicionar nota à tag se não existir
      if (noteId !== undefined && !tag.idNotas.includes(noteId)) {
        tag.idNotas.push(noteId);
        tag.count = tag.idNotas.length;
        console.log(`✅ Nota ${noteId} adicionada à tag "${tag.label}"`);
      }
    } else if (action === "removeNote") {
      // Remover nota da tag
      if (noteId !== undefined) {
        tag.idNotas = tag.idNotas.filter((id: number) => id !== noteId);
        tag.count = tag.idNotas.length;
        console.log(`✅ Nota ${noteId} removida da tag "${tag.label}"`);
      }
    } else if (action === "updateLabel" && newLabel) {
      // Atualizar label da tag
      tag.label = newLabel.trim();
      console.log(`✅ Label da tag atualizado para "${tag.label}"`);
    } else if (action === "updateCount" && count !== undefined) {
      // Atualizar contador
      tag.count = count;
      console.log(`✅ Contador da tag "${tag.label}" atualizado para ${count}`);
    } else if (action === "updateTagWithNotes") {
      // Atualizar toda a lista de notas da tag
      if (Array.isArray(body.idNotas)) {
        tag.idNotas = body.idNotas;
        tag.count = tag.idNotas.length;
        console.log(`✅ Lista de notas da tag "${tag.label}" atualizada`);
      }
    }

    // Salvar dados atualizados
    await fs.writeFile(filePath, JSON.stringify(jsonData, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      tag: tag,
      message: "Tag atualizada com sucesso",
    });
  } catch (error) {
    console.error("❌ Erro no PUT:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// DELETE - para deletar tags
export async function DELETE(request: Request) {
  console.log("DELETE /api/folders - Deletando tag");

  try {
    // Para DELETE, geralmente o ID vem como query param
    const url = new URL(request.url);
    const tagId = url.searchParams.get("id");

    // Ou pode vir no body
    let body;
    try {
      body = await request.json().catch(() => ({}));
    } catch {
      body = {};
    }

    const finalTagId = tagId || body.tagId || body.id;

    if (!finalTagId) {
      return NextResponse.json(
        { success: false, error: "ID da tag não fornecido" },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), "lib", "data", "folders.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const jsonData = JSON.parse(fileContents);

    // Encontrar a tag
    const tagIndex = jsonData.tags?.findIndex(
      (tag: any) => tag.id === finalTagId
    );

    if (tagIndex === -1 || tagIndex === undefined) {
      return NextResponse.json(
        { success: false, error: "Tag não encontrada" },
        { status: 404 }
      );
    }

    // Remover a tag
    const deletedTag = jsonData.tags[tagIndex];
    jsonData.tags.splice(tagIndex, 1);

    // Salvar dados atualizados
    await fs.writeFile(filePath, JSON.stringify(jsonData, null, 2), "utf-8");

    console.log(`✅ Tag "${deletedTag.label}" deletada com sucesso!`);

    return NextResponse.json({
      success: true,
      message: "Tag deletada com sucesso",
      deletedTag: deletedTag,
    });
  } catch (error) {
    console.error("❌ Erro no DELETE:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// Função auxiliar
function getRandomColor(): string {
  const colors = [
    "text-red-400",
    "text-blue-400",
    "text-green-400",
    "text-purple-400",
    "text-orange-400",
    "text-cyan-400",
    "text-yellow-400",
    "text-pink-400",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
