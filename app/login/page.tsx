"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const response = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        if (response?.error) {
            console.error("Login error: ", response.error);
            toast.error(response.error === "CredentialsSignin" ? "Invalid email or password." : response.error);
            return;
        } else {
            toast.success("Welcome back!");
            router.push("/");
            router.refresh();
        }
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070709] px-4 py-12 text-white">
            {/* Background ambient radial gradients */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(255,90,54,0.15),transparent)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(255,90,54,0.08),transparent_40%)]" />

            {/* Subtle grid pattern */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

            <Card className="relative w-full max-w-md border-white/10 bg-[#121318]/90 text-white shadow-2xl shadow-black/80 backdrop-blur-2xl">
                <CardHeader className="border-b border-white/10 pb-5">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-[#FF5A36] hover:opacity-80 transition-opacity">
                            <span>Kriti®</span>
                            <span className="text-zinc-500 font-sans">\ studio</span>
                        </Link>
                        <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">// 00.02° LOGIN</span>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-white mt-3">Welcome back</CardTitle>
                    <CardDescription className="text-zinc-400 text-sm">
                        Sign in to continue creating with Create\Studio AI.
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4 pt-6">
                        <div className="grid gap-2">
                            <Label className="text-zinc-300 text-xs font-mono uppercase tracking-wider" htmlFor="email">
                                Email Address
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="creative@studio.design"
                                autoComplete="email"
                                className="border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] focus-visible:border-[#FF5A36] h-11"
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-zinc-300 text-xs font-mono uppercase tracking-wider" htmlFor="password">
                                    Password
                                </Label>
                                <span className="text-[11px] font-mono text-zinc-500 hover:text-zinc-300 cursor-pointer">
                                    Forgot?
                                </span>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                className="border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] focus-visible:border-[#FF5A36] h-11"
                                required
                            />
                        </div>
                    </CardContent>

                    <CardFooter className="flex-col gap-3 border-t border-white/10 bg-transparent pt-5">
                        <Button type="submit" className="h-11 w-full bg-[#FF5A36] font-semibold text-white hover:bg-[#ff6c4b] transition-colors rounded-full text-sm tracking-wide">
                            SIGN IN →
                        </Button>
                    </CardFooter>
                </form>
                <div className="flex items-center justify-center border-t border-white/10 bg-transparent py-4 text-xs text-zinc-400">
                    <p>Don't have an account? <Link href="/register" className="text-[#FF5A36] font-medium hover:underline ml-1">Sign up</Link></p>
                </div>
            </Card>
        </main>
    );
};


export default LoginPage;