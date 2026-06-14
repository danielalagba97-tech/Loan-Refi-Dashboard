import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Shield, Building, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
                <Shield className="h-5 w-5" />
              </div>
              <span className="font-serif font-semibold text-xl tracking-tight">LoanFlow</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/">
              <span className={`cursor-pointer transition-colors hover:text-foreground/80 ${location === "/" ? "text-foreground" : "text-foreground/60"}`}>Home</span>
            </Link>
            <Link href="/dashboard">
              <span className={`cursor-pointer transition-colors hover:text-foreground/80 ${location === "/dashboard" ? "text-foreground" : "text-foreground/60"}`}>Dashboard</span>
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <Link href="/apply">
                <Button className="font-semibold" variant="default">Apply Now</Button>
              </Link>
            </div>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building className="h-5 w-5" />
            <span className="font-serif font-medium">LoanFlow Financial</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} LoanFlow. All rights reserved. Not a real bank.
          </p>
        </div>
      </footer>
    </div>
  );
}
