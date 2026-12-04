"use client";

import { useState, type ChangeEvent } from "react";
import { generateReactHelpers } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { secondaryButtonClass } from "./ui";

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

interface UploadThingButtonProps {
    endpoint: "imageUploader" | "documentUploader";
    targetInputId: string;
    label?: string;
}

export function UploadThingButton({
                                      endpoint,
                                      targetInputId,
                                      label = "Upload file",
                                  }: UploadThingButtonProps) {
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isError, setIsError] = useState(false);

    const { startUpload, isUploading } = useUploadThing(endpoint, {
        onClientUploadComplete: (res) => {
            const uploadedUrl = res?.[0]?.ufsUrl;
            if (!uploadedUrl) return;

            const input = document.getElementById(targetInputId) as HTMLInputElement | null;
            if (input) {
                input.value = uploadedUrl;
                input.dispatchEvent(new Event("input", { bubbles: true }));
                input.dispatchEvent(new Event("change", { bubbles: true }));
            }

            setIsError(false);
            setStatusMessage("Uploaded and filled URL.");
        },
        onUploadError: (err) => {
            setIsError(true);
            setStatusMessage(err.message || "Upload failed.");
        },
    });

    async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const files = e.target.files ? Array.from(e.target.files) : [];
        if (files.length === 0) return;

        setStatusMessage(null);
        setIsError(false);
        await startUpload(files);
        e.target.value = "";
    }

    const accept = endpoint === "imageUploader" ? "image/*" : ".pdf,.doc,.docx,.txt,application/pdf";

    return (
        <div className="mt-2 flex flex-wrap items-center gap-3">
            <label className={`${secondaryButtonClass} cursor-pointer py-1.5 text-sm`}>
                <span>{isUploading ? "Uploading…" : label}</span>
                <input
                    type="file"
                    accept={accept}
                    disabled={isUploading}
                    onChange={handleFileChange}
                    className="sr-only"
                />
            </label>
            {statusMessage ? (
                <span
                    className={`text-sm font-medium ${
                        isError ? "text-danger" : "text-ok"
                    }`}
                >
          {statusMessage}
        </span>
            ) : null}
        </div>
    );
}