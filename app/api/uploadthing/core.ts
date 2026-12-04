import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { requireAdmin } from "@/lib/auth/session";

const f = createUploadthing();

async function authAdmin() {
    try {
        const admin = await requireAdmin();
        return { adminId: admin.user.id };
    } catch {
        throw new UploadThingError("Unauthorized");
    }
}

export const ourFileRouter = {
    imageUploader: f({
        image: {
            maxFileSize: "4MB",
            maxFileCount: 1,
        },
    })
        .middleware(async () => authAdmin())
        .onUploadComplete(async ({ metadata, file }) => {
            return { uploadedBy: metadata.adminId, url: file.ufsUrl };
        }),

    documentUploader: f({
        pdf: {
            maxFileSize: "16MB",
            maxFileCount: 1,
        },
        text: {
            maxFileSize: "4MB",
            maxFileCount: 1,
        },
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
            maxFileSize: "16MB",
            maxFileCount: 1,
        },
    })
        .middleware(async () => authAdmin())
        .onUploadComplete(async ({ metadata, file }) => {
            return { uploadedBy: metadata.adminId, url: file.ufsUrl };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;