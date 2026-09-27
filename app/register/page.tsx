"use client"

import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { toast } from 'sonner';

const RegisterPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.warning("Passwords do not match");
            return;
        }
        if (password.length < 6) {
            toast.warning("Password must be at least 6 characters long.");
            return;
        }
        const data = {
            email,
            password,
        };

        try {
            const response = await axios.post("/api/auth/register", data);

            if (response.data && response.data.success === false) {
                toast.error(response.data.error || "Registration failed.");
                return;
            }

            const message = response.data?.message || "User registered successfully!";
            toast.success(message);
            router.push("/login");
        } catch (error: any) {
            console.error("Registration error: ", error);
            const msg = error?.response?.data?.error || error?.response?.data?.message || "Failed to register.";
            toast.error(msg);
        }
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070709] px-4 py-12 text-white">
            {/* Background ambient radial gradients */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(255,90,54,0.15),transparent)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,90,54,0.08),transparent_40%)]" />

            {/* Subtle grid pattern */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

            <Card className="relative w-full max-w-md border-white/10 bg-[#121318]/90 text-white shadow-2xl shadow-black/80 backdrop-blur-2xl">
                <CardHeader className="border-b border-white/10 pb-5">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-[#FF5A36] hover:opacity-80 transition-opacity">
                            <span>Kriti®</span>
                            <span className="text-zinc-500 font-sans">\ studio</span>
                        </Link>
                        <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">// 00.01° AUTH</span>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-white mt-3">Create your account</CardTitle>
                    <CardDescription className="text-zinc-400 text-sm">
                        Access the Create\Studio AI video production platform.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="pt-6 space-y-4">
                        <div className="grid gap-2">
                            <Label className="text-zinc-300 text-xs font-mono uppercase tracking-wider" htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="creative@studio.design"
                                className="border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] focus-visible:border-[#FF5A36] h-11"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-zinc-300 text-xs font-mono uppercase tracking-wider" htmlFor="password">Password</Label>
                                <span className="text-[11px] text-zinc-500 font-mono">6+ characters</span>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] focus-visible:border-[#FF5A36] h-11"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-zinc-300 text-xs font-mono uppercase tracking-wider" htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="border-white/10 bg-black/40 text-white placeholder:text-zinc-600 focus-visible:ring-[#FF5A36] focus-visible:border-[#FF5A36] h-11"
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex-col gap-3 border-t border-white/10 bg-transparent pt-5">
                        <Button type="submit" className="h-11 w-full bg-[#FF5A36] font-semibold text-white hover:bg-[#ff6c4b] transition-colors rounded-full text-sm tracking-wide">
                            CREATE ACCOUNT →
                        </Button>
                    </CardFooter>
                </form>
                <div className="flex items-center justify-center border-t border-white/10 bg-transparent py-4 text-xs text-zinc-400">
                    <p>Already have an account? <Link href="/login" className="text-[#FF5A36] font-medium hover:underline ml-1">Sign in</Link></p>
                </div>
            </Card>
        </main>
    );
};


export default RegisterPage;