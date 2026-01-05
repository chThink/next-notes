export default interface NotesProps {
  id: number;
  title: string;
  lastUpdated: string;
  createdAt: string;
  tags: Array<string>;
  preview: string;
  pinned: boolean;
  text: string;
  isFavorite: boolean;
  folder: Array<string>;
  isRecent: boolean;
  isArchived: boolean;
  isDeleted: boolean;
}
