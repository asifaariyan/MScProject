"use client";

import { EcommerceDashboard } from "@/components/ecommerce-dashboard";
import { motion } from "framer-motion";

export default function Home() {
    return (
        <main className="min-h-screen relative overflow-hidden bg-slate-50 dark:bg-[#0B1120] text-foreground selection:bg-blue-500/30">
            {/* Subtle Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent" />
                <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
                <div className="absolute top-[10%] right-[10%] w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[80px]" />
            </div>

            <div className="container relative z-10 py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="flex flex-col items-center text-center space-y-4 mb-10"
                >
                    <div className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300 mb-2">
                        Sentiment Intelligence 2.0
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl text-slate-900 dark:text-white">
                        Product Review <span className="text-gradient">Analytics</span>
                    </h1>

                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                        Turn unstructured customer feedback into actionable insights.
                        Enter any product name to begin real-time sentiment tracking.
                    </p>
                </motion.div>

                <EcommerceDashboard />

                <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-8 text-center text-muted-foreground text-sm">
                    <p>© {new Date().getFullYear()} Commerce Critic Analytics. Enterprise Grade Sentiment Engine.</p>
                </footer>
            </div>
        </main>
    );
}
