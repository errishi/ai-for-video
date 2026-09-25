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

        if(response?.error) {
            console.error("Login error: ", response.error);
            toast.error("Failed to login. Please check your credentials.");
            return;
        }else {
           router.push("/");
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.18),transparent_35%)]" />
            <Card className="relative w-full max-w-md border-white/10 bg-white/[0.07] text-white shadow-2xl shadow-black/30 backdrop-blur-xl">
                <CardHeader className="border-b border-white/10 pb-5">
                    <CardTitle className="text-2xl">Welcome back</CardTitle>
                    <CardDescription className="text-slate-400">
                        Sign in to continue creating with AI for Video.
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-5 pt-6">
                        <div className="grid gap-2">
                            <Label className="text-slate-200" htmlFor="email">
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus-visible:ring-cyan-400"
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-200" htmlFor="password">
                                    Password
                                </Label>
                                <Link
                                    href="#"
                                    className="text-xs font-medium text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="********"
                                autoComplete="current-password"
                                className="border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus-visible:ring-cyan-400"
                                required
                            />
                        </div>
                    </CardContent>

                    <CardFooter className="flex-col gap-3 border-t border-white/10 bg-transparent pt-5">
                        <Button type="submit" className="h-11 w-full bg-cyan-400 font-semibold text-slate-950 hover:bg-cyan-300">
                            Sign in
                        </Button>
                    </CardFooter>
                </form>
                <div className="flex items-center justify-center border-t border-white/10 bg-transparent py-4 text-sm text-slate-500">
                    <p>Don't have an account? <Link href="/register" className="text-cyan-300 hover:text-cyan-200">Sign up</Link></p>
                </div>
            </Card>
        </main>
    );
};

export default LoginPage;