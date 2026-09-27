"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { apiClient, VideoFormData } from "@/lib/api-client";
import { IVideo } from "@/models/Video.model";
import FileUpload from "@/components/FileUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Plus,
  ArrowUpRight,
  Sparkles,
  Award,
  Clock,
  Globe2,
  Film,
  Layers,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Maximize2
} from "lucide-react";

export default function Home() {
  const { data: session } = useSession();

  // Time state for live ticking clock
  const [bengaluruTime, setBengaluruTime] = useState("");
  const [laTime, setLaTime] = useState("");
  const [selectedTimeZone, setSelectedTimeZone] = useState<"BLR" | "LA">("BLR");

  // Video gallery state
  const [videos, setVideos] = useState<IVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");

  // Modal states
  const [activeVideoModal, setActiveVideoModal] = useState<IVideo | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);

  // Upload video form state
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isSubmittingVideo, setIsSubmittingVideo] = useState(false);

  // Contact modal form state
  const [chatName, setChatName] = useState("");
  const [chatEmail, setChatEmail] = useState("");
  const [chatProject, setChatProject] = useState("");
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Video player controls
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  // Clock effect
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Bengaluru IST (UTC+5:30)
      const blrString = now.toLocaleTimeString("en-GB", {
        timeZone: "Asia/Kolkata",
        hour12: false,
      });
      setBengaluruTime(blrString);

      // Los Angeles (UTC-8 / UTC-7 DST)
      const laString = now.toLocaleTimeString("en-GB", {
        timeZone: "America/Los_Angeles",
        hour12: false,
      });
      setLaTime(laString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch videos from API
  const fetchVideos = async () => {
    try {
      setLoadingVideos(true);
      const data = await apiClient.getVideos();
      setVideos(data || []);
    } catch (error) {
      console.error("Failed to fetch videos:", error);
      // Fallback data
      setVideos([
        {
          _id: "1" as any,
          title: "SONNAIR — Autonomous Navigation Experience",
          description: "Next-generation automotive digital interface and ambient HUD motion system designed for autonomous luxury EVs.",
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4",
          thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
          controls: true,
        },
        {
          _id: "2" as any,
          title: "AURELIS — Generative Brand Film 2026",
          description: "AI-driven kinetic brand campaign exploring organic architecture, fluid simulations, and responsive typographic systems.",
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-42861-large.mp4",
          thumbnailUrl: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
          controls: true,
        },
        {
          _id: "3" as any,
          title: "VELOCE — Sound & Motion Spatial Canvas",
          description: "Real-time generative spatial visualizer built for acoustic performance and interactive installations.",
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-ink-swirling-in-water-43306-large.mp4",
          thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
          controls: true,
        }
      ]);
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Handle video submission
  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!videoTitle.trim() || !videoDescription.trim()) {
      toast.error("Please provide both title and description.");
      return;
    }

    const finalVideoUrl = videoUrl.trim() || "https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4";
    const finalThumbnailUrl = thumbnailUrl.trim() || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80";

    setIsSubmittingVideo(true);

    try {
      const payload: VideoFormData = {
        title: videoTitle.trim(),
        description: videoDescription.trim(),
        videoUrl: finalVideoUrl,
        thumbnailUrl: finalThumbnailUrl,
        controls: true,
        transformation: {
          width: 1920,
          height: 1080,
          quality: 100,
        },
      };

      await apiClient.createVideo(payload);
      toast.success("AI Video published to showcase!");
      setIsUploadModalOpen(false);
      setVideoTitle("");
      setVideoDescription("");
      setVideoUrl("");
      setThumbnailUrl("");
      fetchVideos();
    } catch (error: any) {
      console.error("Video creation error:", error);
      // If unauthorized, offer demo addition to local state
      if (error?.message?.includes("Unauthorized") || error?.message?.includes("401")) {
        const demoItem: IVideo = {
          _id: Date.now().toString() as any,
          title: videoTitle.trim(),
          description: videoDescription.trim(),
          videoUrl: finalVideoUrl,
          thumbnailUrl: finalThumbnailUrl,
          controls: true,
        };
        setVideos((prev) => [demoItem, ...prev]);
        toast.success("Added to showcase preview! (Sign in to persist in MongoDB database)");
        setIsUploadModalOpen(false);
        setVideoTitle("");
        setVideoDescription("");
        setVideoUrl("");
        setThumbnailUrl("");
      } else {
        toast.error(error?.message || "Failed to publish video.");
      }
    } finally {
      setIsSubmittingVideo(false);
    }
  };

  // Handle contact form submit
  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingChat(true);
    setTimeout(() => {
      setIsSendingChat(false);
      setIsChatModalOpen(false);
      setChatName("");
      setChatEmail("");
      setChatProject("");
      toast.success("Thank you! Our studio team will get in touch within 2 hours.");
    }, 800);
  };

  return (
    <div className="relative min-h-screen bg-[#070709] text-white selection:bg-[#FF5A36] selection:text-white font-sans overflow-x-hidden">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(255,90,54,0.12),transparent_70%)]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_50%_40%_at_100%_40%,rgba(40,80,255,0.06),transparent_60%)]" />

      {/* Subtle Swiss grid guides */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.025] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:40px_40px]" />

      {/* ========================================================================= */}
      {/* TOP NAVIGATION BAR */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#070709]/80 border-b border-white/[0.06] transition-all">
        <div className="max-w-[1520px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          {/* Logo: kriti® */}
          <div className="flex items-center gap-4">
            <Link href="/" className="group flex items-baseline gap-1 focus:outline-none">
              <span className="text-2xl font-black tracking-tight text-[#FF5A36] transition-transform duration-300 group-hover:scale-105">
                kriti<span className="text-sm font-normal align-top">®</span>
              </span>
              <span className="hidden sm:inline-block text-xs font-mono tracking-widest text-zinc-400 pl-1 border-l border-white/10 ml-3">
                STUDIO // AI VIDEO
              </span>
            </Link>
          </div>

          {/* Center Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest uppercase text-zinc-400">
            <a href="#work" className="hover:text-white transition-colors duration-200">
              Work
            </a>
            <a href="#studio" className="hover:text-white transition-colors duration-200">
              Studio
            </a>
            <a href="#capabilities" className="hover:text-white transition-colors duration-200">
              Capabilities
            </a>
            <a href="#showreel" className="hover:text-white transition-colors duration-200">
              Showreel
            </a>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="text-[#FF5A36] hover:text-[#ff7455] flex items-center gap-1 font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Upload Video
            </button>
          </nav>

          {/* Right Action / Auth Button */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] text-[11px] font-mono text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>AVAILABLE FOR SELECT PROJECTS</span>
            </div>

            {session?.user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-mono text-zinc-300">
                  {session.user.email?.split("@")[0]}
                </span>
                <Button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  variant="outline"
                  size="sm"
                  className="rounded-full border-white/15 bg-white/5 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:bg-white/10"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-white"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="sm"
                    className="rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono uppercase tracking-wider border border-white/10"
                  >
                    Join
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* HERO SECTION — EXACT REPLICA OF THE REFERENCE IMAGE */}
      {/* ========================================================================= */}
      <section className="relative min-h-[calc(100vh-80px)] flex flex-col justify-between max-w-[1520px] mx-auto px-6 lg:px-12 pt-8 pb-12 overflow-hidden">
        {/* Top bar row inside hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
          {/* Left Hero Content & Headline */}
          <div className="lg:col-span-8 flex flex-col pt-4">
            {/* Technical coordinate tag */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-[1px] bg-zinc-600" />
              <span className="text-xs font-mono tracking-widest text-zinc-500 uppercase">
                // 00.01°
              </span>
            </div>

            {/* Sub-headline: Digital experiences that connect, scale and perform. */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-normal tracking-tight text-zinc-100 max-w-2xl leading-[1.25] mb-2">
              Digital experiences that connect, scale and perform
              <span className="text-[#FF5A36]">.</span>
            </h2>

            {/* Huge Headline: Kriti\Studio */}
            <div className="my-3 sm:my-5">
              <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[116px] xl:text-[132px] font-extrabold tracking-tighter leading-[0.92] select-none">
                <span className="text-[#FF5A36] drop-shadow-[0_10px_35px_rgba(255,90,54,0.3)]">
                  Kriti
                </span>
                <span className="text-white">\</span>
                <span className="text-white">Studio</span>
              </h1>
            </div>

            {/* Studio manifesto & subtext */}
            <div className="mt-4 max-w-xl space-y-1">
              <p className="text-xs sm:text-sm font-mono tracking-wider text-zinc-400 uppercase leading-relaxed">
                A DESIGN & AI VIDEO STUDIO TRUSTED BY STARTUPS AND LEADING BRANDS.
              </p>
              <p className="text-xs sm:text-sm font-mono tracking-wider text-zinc-400 uppercase leading-relaxed">
                WE CREATE STORIES PEOPLE REMEMBER.
              </p>
            </div>

            {/* Live Studio Time: Bengaluru / LA */}
            <div className="mt-8 pt-6 border-t border-white/[0.08] max-w-md">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#FF5A36]" />
                  <span className="text-zinc-300 font-semibold tracking-wider">
                    OUR TIME {selectedTimeZone === "BLR" ? bengaluruTime : laTime}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/5 rounded-full p-0.5 border border-white/10">
                  <button
                    onClick={() => setSelectedTimeZone("BLR")}
                    className={`px-2 py-0.5 rounded-full text-[10px] transition-colors ${
                      selectedTimeZone === "BLR"
                        ? "bg-[#FF5A36] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    BLR UTC+5:30
                  </button>
                  <button
                    onClick={() => setSelectedTimeZone("LA")}
                    className={`px-2 py-0.5 rounded-full text-[10px] transition-colors ${
                      selectedTimeZone === "LA"
                        ? "bg-[#FF5A36] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    LA UTC-8
                  </button>
                </div>
              </div>
              <div className="text-[11px] font-mono text-zinc-500 mt-1 uppercase">
                {selectedTimeZone === "BLR" ? "BENGALURU, INDIA" : "LOS ANGELES, CALIFORNIA"}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 mt-8">
              <a
                href="#work"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#FF5A36] text-white font-semibold text-xs tracking-wider uppercase transition-all duration-300 hover:bg-[#ff6d4a] hover:scale-105 shadow-[0_10px_25px_rgba(255,90,54,0.35)]"
              >
                <span>SEE WORK</span>
                <span className="text-base leading-none">→</span>
              </a>

              <button
                onClick={() => setIsChatModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white text-zinc-950 font-semibold text-xs tracking-wider uppercase transition-all duration-300 hover:bg-zinc-200 hover:scale-105"
              >
                <span>LET'S CHAT</span>
                <span className="text-base leading-none">→</span>
              </button>

              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/15 bg-white/[0.03] text-zinc-300 font-mono text-xs tracking-wider uppercase transition-all duration-300 hover:border-white/40 hover:text-white"
              >
                <Plus className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span>NEW AI VIDEO</span>
              </button>
            </div>
          </div>

          {/* Right Column: Statistics & Worldwide clients */}
          <div className="lg:col-span-4 flex flex-col lg:items-end justify-between lg:text-right pt-4">
            <div className="space-y-2">
              <div className="text-6xl sm:text-7xl font-extrabold text-[#FF5A36] tracking-tight">
                120+
              </div>
              <p className="text-xs font-mono tracking-widest text-zinc-400 uppercase max-w-[220px] lg:ml-auto">
                QUIETLY MAKING NOISE FOR BRANDS WORLDWIDE
              </p>
              {/* Partner Brand Logos */}
              <div className="pt-4 flex lg:justify-end items-center gap-4 text-zinc-500 font-mono text-xs tracking-wider uppercase">
                <span className="text-zinc-300 font-semibold flex items-center gap-1">
                  <span className="text-[#FF5A36]">✦</span> aurelis
                </span>
                <span className="text-zinc-600">|</span>
                <span>sonnair</span>
                <span className="text-zinc-600">|</span>
                <span>kinetix</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center / Hero Artwork Container (Surreal portrait with electric-blue flowers) */}
        <div className="relative w-full my-6 sm:my-10 flex items-center justify-center">
          {/* Technical side ticks */}
          <div className="absolute left-0 top-1/4 hidden md:flex flex-col gap-12 text-[11px] font-mono text-zinc-600">
            <div className="flex items-center gap-2">
              <span className="w-4 h-[1px] bg-zinc-700" />
              <span>// 00.02° SYSTEM</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-[1px] bg-zinc-700" />
              <span>// 00.03° SYNTHESIS</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-[1px] bg-zinc-700" />
              <span>// 00.04° PRODUCTION</span>
            </div>
          </div>

          {/* Central Artwork Card */}
          <div className="relative w-full max-w-4xl h-[340px] sm:h-[440px] md:h-[520px] lg:h-[580px] rounded-3xl overflow-hidden border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.8)] group">
            {/* Image */}
            <Image
              src="/hero-portrait.jpg"
              alt="Kriti Studio Surreal Model with Blue Flowers"
              fill
              priority
              className="object-cover object-center transform transition-transform duration-1000 group-hover:scale-105"
            />

            {/* Subtle Vignette & Gradient Overlays */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent opacity-80" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709]/40 via-transparent to-[#070709]/40" />

            {/* In-Artwork Badge */}
            <div className="absolute bottom-6 left-6 z-10 flex items-center gap-3">
              <div className="px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-mono tracking-wider text-zinc-300">
                AI ART DIRECTION // ISSUE 04
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Bar: Showreel 2025 Card (Matching bottom-right of reference image) */}
        <div id="showreel" className="w-full flex flex-col lg:flex-row items-end justify-between gap-6 pt-4 border-t border-white/[0.06] relative z-10">
          <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
            <span>KRITI® STUDIO DESIGN SYSTEM</span>
            <span className="text-zinc-700">•</span>
            <span>HYPER-RESOLUTION GENERATIVE MOTION</span>
          </div>

          {/* Showreel Card Widget */}
          <div className="w-full sm:w-[380px] rounded-2xl border border-white/[0.12] bg-[#121318]/90 backdrop-blur-xl p-4 shadow-2xl transition-all duration-300 hover:border-white/25">
            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-2">
              <span className="tracking-widest uppercase font-semibold text-white">SHOWREEL</span>
              <span className="text-[#FF5A36] font-bold">\\2025</span>
            </div>

            {/* Video Preview Box */}
            <div
              onClick={() => {
                setActiveVideoModal({
                  title: "SONNAIR — Autonomous Navigation System",
                  description: "Award-winning futuristic automotive UI/UX concept and HUD motion graphics.",
                  videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4",
                  thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
                  controls: true,
                });
              }}
              className="group relative aspect-[16/9] w-full rounded-xl overflow-hidden cursor-pointer border border-white/10 bg-black/60"
            >
              <Image
                src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"
                alt="Sonnair Car Navigation System"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-[#FF5A36] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 ml-0.5 fill-current" />
                </div>
              </div>
              <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-mono text-white">
                SONNAIR CAR NAVIGATION SYSTEM
              </div>
            </div>

            {/* Award Citation */}
            <div className="mt-3 flex items-center gap-2 text-[11px] font-mono text-zinc-400">
              <Award className="w-3.5 h-3.5 text-[#FF5A36]" />
              <span className="tracking-wide">BEST DIGITAL CAMPAIGN, WOBBLY AWARDS</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: LIVE AI VIDEO GALLERY (Connected to `/api/video`) */}
      {/* ========================================================================= */}
      <section id="work" className="py-24 max-w-[1520px] mx-auto px-6 lg:px-12 border-t border-white/[0.06]">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#FF5A36] uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>// 02 FEATURED REPERTOIRE</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Selected Works & AI Productions
            </h2>
            <p className="text-zinc-400 text-sm font-mono mt-2 max-w-xl">
              Real-time generative video simulations, brand commercial films, and spatial motion systems.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF5A36] text-white text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#ff6d4a] transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>UPLOAD NEW VIDEO</span>
            </button>
          </div>
        </div>

        {/* Video Cards Grid */}
        {loadingVideos ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-[16/10] rounded-2xl bg-white/[0.03] animate-pulse border border-white/5" />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <Film className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400 font-mono text-sm">No videos found in repository.</p>
            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className="mt-4 rounded-full bg-[#FF5A36] text-white text-xs font-mono uppercase"
            >
              Upload the first AI Video
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {videos.map((vid, idx) => (
              <div
                key={vid._id?.toString() || idx}
                onClick={() => setActiveVideoModal(vid)}
                className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0E0F14] cursor-pointer transition-all duration-300 hover:border-white/30 hover:shadow-2xl hover:shadow-[#FF5A36]/10"
              >
                {/* Media Thumbnail Container */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                  <Image
                    src={vid.thumbnailUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"}
                    alt={vid.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 rounded-full bg-[#FF5A36] text-white flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Aspect Ratio / Tech specs tag */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-mono text-zinc-300 border border-white/10">
                    {vid.transformation?.width || 1920}×{vid.transformation?.height || 1080}
                  </div>
                </div>

                {/* Info Content */}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#FF5A36] tracking-widest mb-1.5">
                      // PRODUCTION {String(idx + 1).padStart(2, "0")}
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-white group-hover:text-[#FF5A36] transition-colors">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-2 font-mono line-clamp-2 leading-relaxed">
                      {vid.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-zinc-500">
                    <span>PLAY REEL</span>
                    <span className="text-[#FF5A36] group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: CAPABILITIES & SWISS MATRIX */}
      {/* ========================================================================= */}
      <section id="capabilities" className="py-24 max-w-[1520px] mx-auto px-6 lg:px-12 border-t border-white/[0.06]">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#FF5A36] uppercase mb-4">
          <Layers className="w-3.5 h-3.5" />
          <span>// 03 DISCIPLINE & METHODOLOGY</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Crafted with algorithmic precision.
            </h2>
            <p className="text-sm font-mono text-zinc-400 mt-4 leading-relaxed">
              Bridging high-fashion editorial aesthetics with state-of-the-art neural video pipelines. From prompt engineering to full 4K delivery.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                num: "01",
                title: "Generative Video Synthesis",
                desc: "Custom generative diffusion models tailored for luxury brands, fashion editorial, and automotive digital campaigns."
              },
              {
                num: "02",
                title: "Spatial Motion Systems",
                desc: "Interaction choreography, real-time GLSL visualizers, and spatial computing environments for visionOS and the modern web."
              },
              {
                num: "03",
                title: "Cinematic Brand Films",
                desc: "Full-scale creative direction, sound design, musical architecture, and color grading built to establish iconic brand memories."
              },
              {
                num: "04",
                title: "Next-Gen Web Experiences",
                desc: "High-performance digital products engineered on Next.js, WebGL, and custom headless microservices."
              }
            ].map((serv) => (
              <div
                key={serv.num}
                className="p-8 rounded-2xl border border-white/[0.08] bg-[#0E0F14]/70 hover:border-white/20 transition-all group"
              >
                <div className="text-sm font-mono text-[#FF5A36] font-bold mb-4">
                  {serv.num} //
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#FF5A36] transition-colors">
                  {serv.title}
                </h3>
                <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                  {serv.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: STUDIO IMPACT & CLIENT MARQUEE */}
      {/* ========================================================================= */}
      <section id="studio" className="py-24 max-w-[1520px] mx-auto px-6 lg:px-12 border-t border-white/[0.06]">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#121318] to-[#0A0B0E] p-8 sm:p-14 relative overflow-hidden">
          <div className="pointer-events-none absolute right-0 top-0 w-96 h-96 bg-[#FF5A36]/10 rounded-full blur-3xl" />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="pt-4 md:pt-0 md:px-6 first:px-0">
              <div className="text-4xl sm:text-5xl font-extrabold text-white">120+</div>
              <div className="text-xs font-mono text-zinc-400 mt-2 uppercase">Global Productions</div>
            </div>
            <div className="pt-4 md:pt-0 md:px-6">
              <div className="text-4xl sm:text-5xl font-extrabold text-[#FF5A36]">99.4%</div>
              <div className="text-xs font-mono text-zinc-400 mt-2 uppercase">Client Retention</div>
            </div>
            <div className="pt-4 md:pt-0 md:px-6">
              <div className="text-4xl sm:text-5xl font-extrabold text-white">48+</div>
              <div className="text-xs font-mono text-zinc-400 mt-2 uppercase">Industry Honors</div>
            </div>
            <div className="pt-4 md:pt-0 md:px-6">
              <div className="text-4xl sm:text-5xl font-extrabold text-white">4.2x</div>
              <div className="text-xs font-mono text-zinc-400 mt-2 uppercase">Engagement Delta</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* FOOTER */}
      {/* ========================================================================= */}
      <footer className="w-full border-t border-white/[0.08] bg-[#050507] pt-20 pb-12">
        <div className="max-w-[1520px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/[0.08]">
            <div className="md:col-span-6 space-y-4">
              <div className="text-3xl font-black text-[#FF5A36] tracking-tight">
                kriti<span className="text-lg">®</span>
              </div>
              <p className="text-sm font-mono text-zinc-400 max-w-sm leading-relaxed">
                Kriti\Studio is an independent design & AI video studio crafting memorable digital experiences worldwide.
              </p>
              <div className="text-xs font-mono text-zinc-500 pt-2">
                HEADQUARTERS: INDIRANAGAR, BENGALURU, KA 560038
              </div>
            </div>

            <div className="md:col-span-3 space-y-3 text-xs font-mono">
              <div className="text-white uppercase font-bold tracking-wider mb-2">Navigation</div>
              <div><a href="#work" className="text-zinc-400 hover:text-white transition-colors">Selected Work</a></div>
              <div><a href="#studio" className="text-zinc-400 hover:text-white transition-colors">Studio Manifesto</a></div>
              <div><a href="#capabilities" className="text-zinc-400 hover:text-white transition-colors">Capabilities</a></div>
              <div><a href="#showreel" className="text-zinc-400 hover:text-white transition-colors">Showreel 2025</a></div>
            </div>

            <div className="md:col-span-3 space-y-3 text-xs font-mono">
              <div className="text-white uppercase font-bold tracking-wider mb-2">Connect</div>
              <div><a href="mailto:hello@kritistudio.ai" className="text-zinc-400 hover:text-white transition-colors">hello@kritistudio.ai</a></div>
              <div><a href="#" className="text-zinc-400 hover:text-white transition-colors">Twitter / X @kritistudio</a></div>
              <div><a href="#" className="text-zinc-400 hover:text-white transition-colors">Instagram @kritistudio</a></div>
              <div><a href="#" className="text-zinc-400 hover:text-white transition-colors">LinkedIn // Kriti Studio</a></div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-zinc-600 gap-4">
            <div>© {new Date().getFullYear()} KRITI® STUDIO INC. ALL RIGHTS RESERVED.</div>
            <div className="flex items-center gap-4">
              <span>BENGALURU // LOS ANGELES // TOKYO</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* VIDEO PLAYER MODAL */}
      {/* ========================================================================= */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-2xl animate-in fade-in">
          <div className="relative w-full max-w-5xl rounded-2xl overflow-hidden border border-white/15 bg-[#0E0F14] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/40">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#FF5A36] uppercase">// SHOWCASE PLAYBACK</span>
                <span className="text-sm font-bold text-white truncate max-w-md">{activeVideoModal.title}</span>
              </div>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-[16/9] w-full bg-black">
              <video
                ref={modalVideoRef}
                src={activeVideoModal.videoUrl}
                controls={activeVideoModal.controls ?? true}
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>

            {/* Modal Footer Info */}
            <div className="p-6 bg-[#0E0F14] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-lg font-bold text-white">{activeVideoModal.title}</h4>
                <p className="text-xs font-mono text-zinc-400 mt-1 max-w-2xl">{activeVideoModal.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={activeVideoModal.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-full border border-white/15 text-xs font-mono text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  Direct Stream Link ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* UPLOAD / GENERATE AI VIDEO MODAL */}
      {/* ========================================================================= */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-white/15 bg-[#121318] shadow-2xl p-6 text-white max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <div className="text-[10px] font-mono text-[#FF5A36] uppercase tracking-wider">// KRITI STUDIO PIPELINE</div>
                <h3 className="text-xl font-bold text-white">Publish New AI Video</h3>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVideo} className="space-y-4">
              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider">Video Title</Label>
                <Input
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="e.g. SONNAIR — HUD Navigation Vision"
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36]"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider">Description</Label>
                <Input
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  placeholder="e.g. Neural volumetric simulation engineered for automotive HUD..."
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36]"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider mb-2 block">
                  Upload Video File (via ImageKit)
                </Label>
                <FileUpload
                  fileType="video"
                  onSuccess={(res) => {
                    if (res?.url) {
                      setVideoUrl(res.url);
                      if (res.thumbnailUrl) {
                        setThumbnailUrl(res.thumbnailUrl);
                      }
                    }
                  }}
                />
              </div>

              <div className="pt-2">
                <Label className="text-xs font-mono uppercase text-zinc-400">Or Paste Direct Video URL</Label>
                <Input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://assets.mixkit.co/...mp4"
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] text-xs font-mono"
                />
              </div>

              <div>
                <Label className="text-xs font-mono uppercase text-zinc-400">Poster / Thumbnail URL</Label>
                <Input
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/...jpg"
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] text-xs font-mono"
                />
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="text-xs font-mono uppercase text-zinc-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingVideo}
                  className="rounded-full bg-[#FF5A36] hover:bg-[#ff6d4a] text-white text-xs font-mono uppercase tracking-wider font-semibold px-6"
                >
                  {isSubmittingVideo ? "Publishing..." : "Publish to Showcase →"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LET'S CHAT MODAL */}
      {/* ========================================================================= */}
      {isChatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in">
          <div className="relative w-full max-w-md rounded-2xl overflow-hidden border border-white/15 bg-[#121318] shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <div className="text-[10px] font-mono text-[#FF5A36] uppercase tracking-wider">// DIRECT INQUIRY</div>
                <h3 className="text-xl font-bold text-white">Let's Create Something</h3>
              </div>
              <button
                onClick={() => setIsChatModalOpen(false)}
                className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChatSubmit} className="space-y-4">
              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider">Your Name</Label>
                <Input
                  value={chatName}
                  onChange={(e) => setChatName(e.target.value)}
                  placeholder="Arjun Mehta"
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36]"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider">Email Address</Label>
                <Input
                  type="email"
                  value={chatEmail}
                  onChange={(e) => setChatEmail(e.target.value)}
                  placeholder="arjun@company.com"
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36]"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-mono uppercase text-zinc-300 tracking-wider">Project Overview</Label>
                <Input
                  value={chatProject}
                  onChange={(e) => setChatProject(e.target.value)}
                  placeholder="Brand film, generative AI video, spatial UX..."
                  className="mt-1 border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36]"
                  required
                />
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsChatModalOpen(false)}
                  className="text-xs font-mono uppercase text-zinc-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSendingChat}
                  className="rounded-full bg-[#FF5A36] hover:bg-[#ff6d4a] text-white text-xs font-mono uppercase tracking-wider font-semibold px-6"
                >
                  {isSendingChat ? "Transmitting..." : "Send Inquiry →"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
