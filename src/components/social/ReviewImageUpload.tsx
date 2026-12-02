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

export interface ReviewImageUploadProps {
  userId: string;
  imageUrl: string | null;
  imagePath: string | null;
  disabled?: boolean;
  onUploaded: (result: {
    imageUrl: string | null;
    imagePath: string | null;
  }) => void;
}

export function ReviewImageUpload({
  userId,
  imageUrl,
  imagePath,
  disabled = false,
  onUploaded,
}: ReviewImageUploadProps) {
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
      setUploadError("Review image must be 5 MB or smaller.");
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
      const storagePath = buildUserStoragePath(userId, fileName);

      const { error } = await supabase.storage
        .from(STORAGE_BUCKETS.REVIEW_IMAGES)
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        setUploadError(error.message || "Failed to upload review photo.");
        return;
      }

      const { data } = supabase.storage
        .from(STORAGE_BUCKETS.REVIEW_IMAGES)
        .getPublicUrl(storagePath);

      onUploaded({ imageUrl: data.publicUrl, imagePath: storagePath });
    } catch {
      setUploadError("Unexpected error while uploading review photo.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      {uploadError && <Alert tone="error">{uploadError}</Alert>}

      {imageUrl ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sand bg-cream/50 p-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Review upload preview"
              className="h-14 w-14 rounded-lg object-cover"
            />
            <span className="truncate text-xs text-stone">
              {imagePath ? "Photo attached" : "External image linked"}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => onUploaded({ imageUrl: null, imagePath: null })}
          >
            Remove
          </Button>
        </div>
      ) : (
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-sand bg-cream/40 px-4 py-2.5 text-xs font-semibold text-charcoal hover:border-terracotta/50 hover:text-espresso">
          <span>
            {isUploading ? "Uploading photo..." : "+ Attach a dish photo (optional)"}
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
