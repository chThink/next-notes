export interface TagFolder {
  id: string;
  label: string;
  color: string;
  count: number;
  icon: string;
  idNotas: number[];
}

export interface FoldersSystem {
  id: string;
  icon: string;
  label: string;
  count: number;
  idNotas: number[];
}

export interface Folder {
  id: string;
  label: string;
  icon: string;
  count: number;
  idNotas: number[];
}

export interface FoldersData {
  tags: TagFolder[];
  foldersSystem: FoldersSystem[];
  folder: Folder[];
}
