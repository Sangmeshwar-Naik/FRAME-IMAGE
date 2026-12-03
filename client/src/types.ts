export type User = { id: string; name: string; email: string };
export type ImageItem = {
  id: string; title: string; description?: string; tags?: string[];
  url: string; isFavorite: boolean; width: number; height: number;
  bytes: number; format: string; createdAt: string; collection?: string | null;
};
export type Collection = { id: string; name: string; description?: string; imageCount: number };
