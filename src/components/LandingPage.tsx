"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, CheckCircle2, Zap, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const features = [
  { icon: CheckCircle2, title: 'Daily Rituals', desc: 'Transform your daily routines into meaningful rituals with our intuitive interface.' },
  { icon: Zap, title: 'Momentum', desc: 'Visualize your progress and build unstoppable momentum with elegant streak tracking.' },
  { icon: Sparkles, title: 'Insights', desc: 'Understand your patterns with beautiful, data-driven visualizations and analytics.' },
];

export function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10 selection:text-primary">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center transition-transform group-hover:scale-110">
              <Flame className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight font-serif">HabitHero</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-medium hover:bg-muted/50">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="rounded-full px-6 shadow-lg shadow-primary/10 transition-all hover:translate-y-[-2px] hover:shadow-xl hover:shadow-primary/20">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

        <main>
          {/* Hero Section */}
          <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
            <div className="absolute inset-0 -z-10">
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-5xl md:text-7xl font-serif font-medium leading-[1.1] mb-8">
                  Cultivate Excellence, <br />
                  <span className="italic text-muted-foreground">One Habit at a Time.</span>
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto font-light leading-relaxed"
              >
                The most sophisticated way to track your progress and build a life of purpose.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link href="/signup">
                  <Button size="lg" className="rounded-full px-8 py-7 text-lg shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:translate-y-[-2px]">
                    Start Your Journey <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="rounded-full px-8 py-7 text-lg hover:bg-muted/50 transition-all">
                    View Demo
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

          {/* Daily Rituals Section */}
          <section className="py-24 px-6 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row items-center gap-16">
                <div className="flex-1">
                  <h2 className="text-4xl md:text-5xl font-serif font-medium mb-8">What will you master?</h2>
                  <p className="text-xl text-muted-foreground font-light leading-relaxed mb-12">
                    Whether it's physical health, mental clarity, or professional growth, HabitHero helps you stay consistent with what matters most.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6">
                    {[
                      { emoji: "💧", label: "Hydration", detail: "8 glasses daily" },
                      { emoji: "🏋️‍♂️", label: "Gym", detail: "4 days a week" },
                      { emoji: "🧘‍♂️", label: "Meditation", detail: "10 mins morning" },
                      { emoji: "📖", label: "Reading", detail: "20 pages night" },
                      { emoji: "🍎", label: "Nutrition", detail: "Whole foods" },
                      { emoji: "✍️", label: "Journaling", detail: "Daily reflection" }
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/50">
                        <span className="text-3xl">{item.emoji}</span>
                        <div>
                          <p className="font-serif font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex-1 relative">
                  <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse" />
                  <div className="bg-background rounded-[2rem] border border-border shadow-2xl p-8 transform rotate-2">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center border-b pb-4">
                        <h3 className="font-serif text-2xl italic">Daily Summary</h3>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="h-4 w-3/4 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-[80%] bg-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground">80% of daily goals achieved</p>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                          <span className="text-xl">🔥</span>
                          <span className="font-medium">14 Day Streak!</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border">
                          <span className="text-xl">✨</span>
                          <span className="font-medium">3 habits completed today</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="py-32 px-6 bg-muted/20">
            <div className="max-w-7xl mx-auto text-center">
              <h2 className="text-4xl md:text-5xl font-serif font-medium mb-16">Simple, Intentional Progress</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  { step: "01", title: "Define", desc: "Choose habits that align with your long-term vision." },
                  { step: "02", title: "Track", desc: "Mark your progress with a single, satisfying tap." },
                  { step: "03", title: "Analyze", desc: "Gain deep insights into your behavioral patterns." },
                  { step: "04", title: "Refine", desc: "Adjust your rituals as you evolve and grow." }
                ].map((item, i) => (
                  <div key={i} className="relative p-8 rounded-3xl bg-background border border-border/50">
                    <span className="absolute top-4 right-4 text-4xl font-serif font-black text-muted/10">{item.step}</span>
                    <h3 className="text-xl font-serif font-bold mb-4">{item.title}</h3>
                    <p className="text-muted-foreground font-light leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Features Section */}
        <section className="py-24 px-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-background border border-border flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:border-primary/50 group-hover:shadow-lg group-hover:shadow-primary/5">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-2xl font-serif font-medium mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-lg font-light">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Quote Section */}
        <section className="py-32 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-12 h-px bg-border mx-auto mb-12" />
            <p className="text-3xl md:text-4xl font-serif italic text-foreground/80 leading-snug mb-12">
              "We are what we repeatedly do. Excellence, then, is not an act, but a habit."
            </p>
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground font-medium">
              Aristotle
            </p>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-border/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <Link href="/" className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-primary" />
            <span className="font-semibold font-serif">HabitHero</span>
          </Link>
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="mailto:completeworks99@gmail.com" className="hover:text-primary transition-colors">Contact</Link>
          </div>
          <p className="text-sm text-muted-foreground font-light">
            © 2026 HabitHero. Built for excellence.
          </p>
        </div>
      </footer>
    </div>
  );
}
