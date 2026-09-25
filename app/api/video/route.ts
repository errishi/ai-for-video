import { authOptions } from "@/lib/auth";
import { ConnectToDatabase } from "@/lib/db";
import Video, { IVideo } from "@/models/Video.model";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/video
 * Fetches all videos from the database, sorted by creation date in descending order.
 * Returns a JSON response with the list of videos or an error message if the fetch fails.
 */

export async function GET() {
    try {
        await ConnectToDatabase();
        const videos = await Video.find({}).sort({ createdAt: -1 }).lean();

        if(!videos || videos.length === 0){
            return NextResponse.json(
                [],
                {status: 200}
            );
        }

        return NextResponse.json(videos);
    } catch (error) {
        console.error("Video fetch error: ", error);
        return NextResponse.json(
            {error: "Failed to fetch videos."},
            {status: 500}
        );
    }
}

/**
 * POST /api/video
 * Creates a new video entry in the database with the provided data.
 * Expects a JSON body containing the video details.
 * Returns a JSON response with the created video or an error message if the creation fails.
 */

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if(!session){
            return NextResponse.json(
                {error: "Unauthorized"},
                {status: 401}
            );
        }

        await ConnectToDatabase();

        const body: IVideo = await request.json()
        if(!body.title || !body.description || !body.videoUrl || !body.thumbnailUrl){
            return NextResponse.json(
                {error: "Missing required fields."},
                {status: 400}
            );
        }

        const videoData = {
            ...body,
            controls: body?.controls ?? true,
            transformation: {
                height: 1920,
                width: 1080,
                quality: body.transformation?.quality ?? 100
            },
        };

        const newVideo = await Video.create(videoData);

        return NextResponse.json(newVideo);
    } catch (error) {
        console.error("Video upload failed", error);
        return NextResponse.json(
            {error: "Failed to create video"},
            {status: 500}
        )
    }
}