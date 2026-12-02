"use client";

import { useState, type ChangeEvent } from "react";
import { Alert, Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { buildUserStoragePath, STORAGE_BUCKETS } from "@/lib/supabase/storage";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export interface RecipeImageUploadProps {
  userId: string;
  imageUrl: string | null;
  imagePath: string | null;
  disabled?: boolean;
  onUploaded: (result: { imageUrl: string | null; imagePath: string | null }) => void;
}

export function RecipeImageUpload({
  userId,
  imageUrl,
  imagePath,
  disabled = false,
  onUploaded,
}: RecipeImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setUploadError("Please upload a JPEG, PNG, WebP, or AVIF image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
      const storagePath = buildUserStoragePath(userId, fileName);

      const { error } = await supabase.storage
        .from(STORAGE_BUCKETS.RECIPE_IMAGES)
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        setUploadError(error.message || "Failed to upload image.");
        return;
      }

      const { data } = supabase.storage
        .from(STORAGE_BUCKETS.RECIPE_IMAGES)
        .getPublicUrl(storagePath);

      onUploaded({
        imageUrl: data.publicUrl,
        imagePath: storagePath,
      });
    } catch {
      setUploadError("Unexpected error while uploading image.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-espresso">
        Recipe photo (optional)
      </label>

      {uploadError && <Alert tone="error">{uploadError}</Alert>}

      {imageUrl ? (
        <div className="overflow-hidden rounded-2xl border border-sand bg-cream-dark/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Recipe preview"
            className="h-56 w-full object-cover"
          />
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="truncate text-xs text-stone">
              {imagePath ? `Stored: ${imagePath}` : "External image linked"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              onClick={() => onUploaded({ imageUrl: null, imagePath: null })}
            >
              Remove photo
            </Button>
          </div>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sand bg-cream/60 px-6 py-8 text-center transition-colors hover:border-terracotta/50 hover:bg-cream-dark/40">
          <span className="text-sm font-semibold text-espresso">
            {isUploading ? "Uploading image..." : "Click to upload a dish photo"}
          </span>
          <span className="mt-1 text-xs text-stone">
            JPEG, PNG, WebP, or AVIF up to 5 MB
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            disabled={disabled || isUploading}
            onChange={handleFileChange}
          />
        </label>
      )}
    </div>
  );
}
