"use client";

import { useRef, useState } from "react";
import { CloudArrowUp, SpinnerGap, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MediaUploaderProps {
  id: string;
  label: string;
  resourceType: "image" | "video";
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export function MediaUploader({
  id,
  label,
  resourceType,
  value,
  onChange,
  placeholder,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const signRes = await fetch("/api/v1/admin/media/sign-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceType }),
      });
      const signJson = await signRes.json();
      if (!signRes.ok || !signJson.success) {
        throw new Error(signJson.message || "Could not sign upload request.");
      }

      const { cloudName, apiKey, timestamp, folder, signature } = signJson.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("folder", folder);
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
        { method: "POST", body: formData }
      );
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok || !uploadJson.secure_url) {
        throw new Error(uploadJson.error?.message || "Cloudinary upload failed.");
      }

      onChange(uploadJson.secure_url);
      toast.success(`${resourceType === "image" ? "Image" : "Video"} uploaded.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? `https://... (${resourceType} URL)`}
          className="flex-1"
        />
        <input
          ref={inputRef}
          type="file"
          accept={resourceType === "image" ? "image/*" : "video/*"}
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <SpinnerGap className="size-4 animate-spin" />
          ) : (
            <CloudArrowUp className="size-4" />
          )}
          <span className="hidden sm:inline">
            {uploading ? "Uploading…" : "Upload"}
          </span>
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear media URL"
            onClick={() => onChange("")}
          >
            <Trash className="size-4" />
          </Button>
        )}
      </div>
      {resourceType === "image" && value && (
        <div className="relative mt-2 aspect-video w-48 overflow-hidden rounded-lg border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview"
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
