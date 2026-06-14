import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout";
import { ArrowRight, ShieldCheck, Clock, TrendingDown } from "lucide-react";

export default function Home() {
  return (
    <Layout>
      <section className="flex-1 bg-primary text-primary-foreground py-20 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-tight">
              Serious money,<br/>
              <span className="text-accent">simplified.</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Consolidate your debt with institutional-grade rates. Transparent terms, no hidden fees, and a platform built for your peace of mind.
            </p>
            <div className="pt-4">
              <Link href="/apply">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6 h-auto rounded-md shadow-lg shadow-accent/20 transition-all hover:scale-105">
                  Start your application <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
            <div className="pt-8 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-medium text-primary-foreground/60">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Bank-level security
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" /> 5-minute decision
              </div>
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4" /> Lower your rates
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="space-y-4 p-6 rounded-xl bg-card border border-border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold">Trustworthy</h3>
              <p className="text-muted-foreground leading-relaxed">
                Institutional-grade security and transparent terms. You'll always know exactly what you're paying.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-xl bg-card border border-border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-accent/10 text-accent flex items-center justify-center">
                <TrendingDown className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold">Competitive Rates</h3>
              <p className="text-muted-foreground leading-relaxed">
                We leverage deep market liquidity to offer refinancing rates that traditional banks struggle to match.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-xl bg-card border border-border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold">Fast Process</h3>
              <p className="text-muted-foreground leading-relaxed">
                Apply in minutes, get an instant decision, and manage your payments easily through our intuitive dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
