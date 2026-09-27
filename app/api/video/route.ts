import { authOptions } from "@/lib/auth";
import { ConnectToDatabase } from "@/lib/db";
import Video, { IVideo } from "@/models/Video.model";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";


// Curated starter showcase videos in case database is freshly initialized
const DEFAULT_SHOWCASE_VIDEOS: Partial<IVideo>[] = [
    {
        title: "SONNAIR — Autonomous Navigation Experience",
        description: "Next-generation automotive digital interface and ambient HUD motion system designed for autonomous luxury EVs.",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        controls: true,
        transformation: {
            width: 1920,
            height: 1080,
            quality: 100,
        },
    },
    {
        title: "AURELIS — Generative Brand Film 2026",
        description: "AI-driven kinetic brand campaign exploring organic architecture, fluid simulations, and responsive typographic systems.",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-42861-large.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
        controls: true,
        transformation: {
            width: 1920,
            height: 1080,
            quality: 100,
        },
    },
    {
        title: "VELOCE — Sound & Motion Spatial Canvas",
        description: "Real-time generative spatial visualizer built for acoustic performance and interactive installations.",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-ink-swirling-in-water-43306-large.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        controls: true,
        transformation: {
            width: 1920,
            height: 1080,
            quality: 100,
        },
    },
];

export async function GET() {
    try {
        await ConnectToDatabase();
        const videos = await Video.find({}).sort({ createdAt: -1 }).lean();

        if (!videos || videos.length === 0) {
            return NextResponse.json(DEFAULT_SHOWCASE_VIDEOS, { status: 200 });
        }

        return NextResponse.json(videos, { status: 200 });
    } catch (error: any) {
        console.error("Video fetch error:", error);
        // Fallback to starter showcase items so the UI stays functional
        return NextResponse.json(DEFAULT_SHOWCASE_VIDEOS, { status: 200 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized. Please sign in to publish videos." },
                { status: 401 }
            );
        }

        await ConnectToDatabase();

        const body: Partial<IVideo> = await request.json();
        const title = typeof body.title === "string" ? body.title.trim() : "";
        const description = typeof body.description === "string" ? body.description.trim() : "";
        const videoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
        const thumbnailUrl = typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "";

        if (!title || !description || !videoUrl || !thumbnailUrl) {
            return NextResponse.json(
                { error: "Title, description, videoUrl, and thumbnailUrl are required." },
                { status: 400 }
            );
        }

        const isHttpUrl = (value: string) => {
            try {
                const url = new URL(value);
                return url.protocol === "http:" || url.protocol === "https:";
            } catch {
                return false;
            }
        };

        if (!isHttpUrl(videoUrl) || !isHttpUrl(thumbnailUrl)) {
            return NextResponse.json(
                { error: "Video and thumbnail URLs must use HTTP or HTTPS." },
                { status: 400 }
            );
        }

        const videoData = {
            title,
            description,
            videoUrl,
            thumbnailUrl,
            controls: body.controls ?? true,
            transformation: {
                height: body.transformation?.height ?? 1080,
                width: body.transformation?.width ?? 1920,
                quality: body.transformation?.quality ?? 100,
            },
        };

        const newVideo = await Video.create(videoData);

        return NextResponse.json(newVideo, { status: 201 });
    } catch (error: any) {
        console.error("Video creation failed:", error);
        return NextResponse.json(
            { error: error?.message || "Failed to create video" },
            { status: 500 }
        );
    }
}
