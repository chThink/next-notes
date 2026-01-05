import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function GET() {
  try {
    // Tentar múltiplos caminhos possíveis
    const possiblePaths = [
      path.join(process.cwd(), "lib", "data", "NotesList.json"),
    ];

    let fileContents = "";
    let usedPath = "";

    // Tentar cada caminho
    for (const filePath of possiblePaths) {
      try {
        fileContents = await fs.readFile(filePath, "utf-8");
        usedPath = filePath;
        break;
      } catch {
        continue;
      }
    }

    if (!fileContents) {
      return NextResponse.json(
        { error: "NotesList.json não encontrado" },
        { status: 404 }
      );
    }

    const data = JSON.parse(fileContents);

    // Garantir que temos pelo menos uma estrutura básica
    if (!data.notes) {
      data.notes = [];
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("💥 Erro fatal:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Erro ao buscar notas",
      },
      { status: 500 }
    );
  }
}
