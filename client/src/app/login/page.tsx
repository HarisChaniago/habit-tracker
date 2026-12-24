
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        identifier,
                        password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login gagal.");
            }

            localStorage.setItem("token", data.token);

            router.push("/");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Terjadi kesalahan saat login."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#0b0d12] px-5 py-10 text-white">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-bold">
                        H
                    </div>

                    <h1 className="mt-5 text-2xl font-bold">Welcome Back</h1>

                    <p className="mt-2 text-sm text-zinc-500">
                        Sign in to continue your journey.
                    </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-[#11141d] p-7 shadow-xl sm:p-8">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-zinc-300">
                                Username or Email
                            </label>

                            <input
                                type="text"
                                value={identifier}
                                onChange={(event) => setIdentifier(event.target.value)}
                                placeholder="Enter your username or email"
                                className="w-full rounded-xl border border-white/10 bg-[#171b26] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-zinc-300">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full rounded-xl border border-white/10 bg-[#171b26] px-4 py-3 pr-16 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-violet-400"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Signing In..." : "Sign In"}
                        </button>
                    </form>

                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-white/5" />
                        <span className="text-xs text-zinc-600">HABITFLOW</span>
                        <div className="h-px flex-1 bg-white/5" />
                    </div>

                    <p className="text-center text-xs text-zinc-500">
                        Build better habits, one day at a time.
                    </p>
                </div>

                <p className="mt-8 text-center text-xs text-zinc-600">
                    © 2026 HabitFlow. All rights reserved.
                </p>
            </div>
        </main>
    );
}
