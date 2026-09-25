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
            toast.warning("Password do not match");
            return;
        }
        const data = {
            email,
            password
        };

        try {
            const response = await axios.post("/api/auth/register", data);

            if (!response.data.success) {
                toast.error(response.data.error || "Registration failed.");
                return;
            }

            const { message } = response.data;
            console.log(response.data)
            toast.success(message);
            router.push("/login");
        } catch (error) {
            console.error("Registration error: ", error);
            toast.error("Failed to register.");
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.18),transparent_35%)]" />
            <Card className="relative w-full max-w-md border-white/10 bg-white/[0.07] text-white shadow-2xl shadow-black/30 backdrop-blur-xl">
                <CardHeader className="border-b border-white/10 pb-5">
                    <CardTitle className="text-2xl">Create your account</CardTitle>
                    <CardDescription className="text-slate-400">
                        Set up your AI for Video workspace in a few seconds.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-5">
                            <div className="grid gap-2">
                                <Label className="text-slate-200" htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus-visible:ring-cyan-400"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-slate-200" htmlFor="password">Password</Label>
                                    <span className="text-xs text-slate-500">8+ characters</span>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus-visible:ring-cyan-400"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-slate-200" htmlFor="confirmPassword">Confirm password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus-visible:ring-cyan-400"
                                    required
                                />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex-col gap-3 border-t border-white/10 bg-transparent pt-5">
                        <Button type="submit" className="h-11 w-full bg-cyan-400 font-semibold text-slate-950 hover:bg-cyan-300">
                            Create account
                        </Button>
                    </CardFooter>
                </form>
                <div className="flex items-center justify-center border-t border-white/10 bg-transparent py-4 text-sm text-slate-500">
                    <p>Already have an account? <Link href="/login" className="text-cyan-300 hover:text-cyan-200">Sign in</Link></p>
                </div>
            </Card>
        </main>
    )
}

export default RegisterPage;