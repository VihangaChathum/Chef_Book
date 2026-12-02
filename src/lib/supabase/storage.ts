export const STORAGE_BUCKETS = {
  RECIPE_IMAGES: "recipe-images",
  REVIEW_IMAGES: "review-images",
} as const;

export function buildUserStoragePath(userId: string, fileName: string): string {
  const sanitizedFileName = fileName.replace(/^\/+/, "");
  return `${userId}/${sanitizedFileName}`;
}

export function isOwnedStoragePath(userId: string, storagePath: string): boolean {
  if (!userId || !storagePath) return false;
  if (storagePath.includes("..") || storagePath.startsWith("/")) return false;
  return storagePath.startsWith(`${userId}/`) && storagePath.length > userId.length + 1;
}

