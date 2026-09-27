"use client";

import { upload } from "@imagekit/next";
import { useState, useRef } from "react";
import { Progress } from "./ui/progress";
import axios from "axios";
import { toast } from "sonner";
import { UploadCloud, CheckCircle2, Film, Image as ImageIcon, AlertCircle } from "lucide-react";

interface FileUploadProps {
    onSuccess: (res: any) => void;
    onProgress?: (progress: number) => void;
    fileType?: "image" | "video";
}

const FileUpload = ({
    onSuccess,
    onProgress,
    fileType = "video"
}: FileUploadProps) => {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const validateFile = (file: File) => {
        if (fileType === "video") {
            if (!file.type.startsWith("video/")) {
                toast.error("Please upload a valid video file (MP4, WebM, QuickTime).");
                return false;
            }
        } else if (fileType === "image") {
            if (!file.type.startsWith("image/")) {
                toast.error("Please upload a valid image file (PNG, JPG, WebP).");
                return false;
            }
        }

        if (file.size > 100 * 1024 * 1024) {
            toast.error("File size must be less than 100 MB.");
            return false;
        }

        return true;
    };

    const processUpload = async (file: File) => {
        if (!validateFile(file)) return;

        setUploading(true);
        setProgress(0);
        setFileName(file.name);

        try {
            const authRes = await axios.get("/api/auth/imagekit-auth");
            const { authenticationParameter, publicKey } = authRes.data;

            if (!authenticationParameter || !publicKey) {
                throw new Error("Missing ImageKit authorization credentials.");
            }

            const res = await upload({
                file,
                fileName: file.name,
                publicKey,
                signature: authenticationParameter.signature,
                expire: authenticationParameter.expire,
                token: authenticationParameter.token,
                onProgress: (event) => {
                    if (event.lengthComputable) {
                        const percent = Math.round((event.loaded / event.total) * 100);
                        setProgress(percent);
                        onProgress?.(percent);
                    }
                },
            });

            toast.success(`${fileType === "video" ? "Video" : "Image"} uploaded successfully!`);
            onSuccess(res);
        } catch (error: any) {
            console.error("Upload error:", error);
            const msg = error?.response?.data?.error || error?.message || "Upload failed. Please try again.";
            toast.error(msg);
            setFileName(null);
        } finally {
            setUploading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processUpload(file);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processUpload(file);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    return (
        <div className="w-full">
            <input
                ref={fileInputRef}
                type="file"
                accept={fileType === "video" ? "video/*" : "image/*"}
                onChange={handleFileChange}
                className="hidden"
            />

            <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`relative group cursor-pointer border border-dashed rounded-xl p-6 transition-all text-center flex flex-col items-center justify-center gap-3 ${
                    isDragOver
                        ? "border-[#FF5A36] bg-[#FF5A36]/10"
                        : "border-white/15 bg-black/30 hover:border-white/30 hover:bg-black/40"
                }`}
            >
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-[#FF5A36] group-hover:scale-110 transition-all">
                    {uploading ? (
                        <div className="w-5 h-5 border-2 border-[#FF5A36] border-t-transparent rounded-full animate-spin" />
                    ) : fileName ? (
                        <CheckCircle2 className="w-6 h-6 text-[#FF5A36]" />
                    ) : fileType === "video" ? (
                        <Film className="w-6 h-6" />
                    ) : (
                        <ImageIcon className="w-6 h-6" />
                    )}
                </div>

                <div className="space-y-1">
                    <p className="text-sm font-medium text-white">
                        {uploading
                            ? `Uploading ${fileType}... ${progress}%`
                            : fileName
                            ? fileName
                            : `Drop your ${fileType} here or click to browse`}
                    </p>
                    <p className="text-xs text-zinc-500 font-mono">
                        {fileType === "video"
                            ? "MP4, WebM, MOV (Max 100MB)"
                            : "PNG, JPG, WebP (Max 10MB)"}
                    </p>
                </div>

                {uploading && (
                    <div className="w-full max-w-xs mt-2">
                        <Progress value={progress} className="h-1.5 bg-white/10 [&>div]:bg-[#FF5A36]" />
                    </div>
                )}
            </div>
        </div>
    );
};


export default FileUpload;