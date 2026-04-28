import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Instagram,
  Twitter,
  Sparkles,
  ArrowRight,
  Building2,
  PenTool,
  ScanLine,
  Zap,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

function getOAuthUrl() {
  const kimiAuthUrl = import.meta.env.VITE_KIMI_AUTH_URL;
  const appID = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${kimiAuthUrl}/api/oauth/authorize`);
  url.searchParams.set("client_id", appID);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "profile");
  url.searchParams.set("state", state);

  return url.toString();
}

function RedditIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.542.245-.216.567-.353.93-.353.748 0 1.35.601 1.35 1.35 0 .678-.5 1.24-1.157 1.34l.01.006c-.001.018-.002.036-.002.055 0 3.37-3.92 6.106-8.76 6.106-4.838 0-8.758-2.736-8.758-6.106 0-.02 0-.037-.002-.056l.01-.006A1.357 1.357 0 0 1 4.4 10.64c0-.748.601-1.35 1.35-1.35.36 0 .682.137.926.352 1.192-.91 2.847-1.472 4.67-1.542l-.8-3.748-2.597.548a1.25 1.25 0 0 1-2.498-.055c0-.688.562-1.248 1.25-1.248.368 0 .698.16.938.418l2.828-.596a.75.75 0 0 1 .888.53l.955 4.48c1.826.084 3.49.654 4.682 1.565.244-.213.564-.348.922-.348zM7.81 12.86a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zm8.38 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.66 2.52-4.9 1.5-1.34 3.54-2.02 5.52-1.85.02.23.02.46.02.69-.01 1.83-.02 3.65-.02 5.48-.1.02-.21.03-.31.04-.93.17-1.82.68-2.38 1.45-.55.75-.75 1.73-.52 2.62.29 1.17 1.3 2.1 2.49 2.26.93.13 1.88-.14 2.6-.72.72-.58 1.17-1.45 1.2-2.38.02-3.01.01-6.02.02-9.03-.01-1.35-.01-2.7-.01-4.05z" />
    </svg>
  );
}

const features = [
  {
    icon: ScanLine,
    title: "AI Business Scanner",
    desc: "Add your business and our AI instantly analyzes it — extracting your industry, tone, audience, and 8–12 content topics.",
  },
  {
    icon: PenTool,
    title: "4 Platform Generator",
    desc: "Generate ready-to-post content for Instagram, X, Reddit, and TikTok — each written in the native voice of that platform.",
  },
  {
    icon: Zap,
    title: "Never Repeats",
    desc: "Smart topic rotation tracks what you've already posted and automatically picks fresh angles every time.",
  },
  {
    icon: Building2,
    title: "Business Aware",
    desc: "Every post is deeply contextualized to your selected business — no generic fluff, no copy-paste templates.",
  },
];

const platforms = [
  { name: "Instagram", icon: Instagram, color: "text-pink-600", bg: "bg-pink-50 dark:bg-pink-950", desc: "Visual captions with auto hashtags" },
  { name: "X / Twitter", icon: Twitter, color: "text-slate-800", bg: "bg-slate-100 dark:bg-slate-800", desc: "Punchy tweets under 280 chars" },
  { name: "Reddit", icon: RedditIcon, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950", desc: "Authentic community-native posts" },
  { name: "TikTok", icon: TikTokIcon, color: "text-cyan-600", bg: "bg-cyan-50 dark:bg-cyan-950", desc: "Trendy video scripts with hooks" },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">Content Center</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild>
                <Link to="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button onClick={() => { window.location.href = getOAuthUrl(); }}>
                Get Started
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <Badge variant="secondary" className="text-sm px-3 py-1">
            <Zap className="h-3.5 w-3.5 mr-1.5 inline" />
            AI-Powered Content Generation
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Never run out of things to{" "}
            <span className="text-primary">say</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Add your business once. Our AI scans it, learns your voice, and generates
            endless human-like content across Instagram, X, Reddit, and TikTok.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            {user ? (
              <Button size="lg" asChild>
                <Link to="/dashboard">
                  Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button size="lg" onClick={() => { window.location.href = getOAuthUrl(); }}>
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Platform icons row */}
          <div className="flex items-center justify-center gap-6 pt-8">
            {platforms.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.name} className={`h-12 w-12 rounded-xl ${p.bg} flex items-center justify-center`} title={p.name}>
                  <Icon className={`h-6 w-6 ${p.color}`} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold">How it works</h2>
            <p className="text-muted-foreground">Three steps to endless content</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Add your business",
                desc: "Enter your business name, description, and website. The more we know, the better the content.",
                icon: Building2,
              },
              {
                step: "02",
                title: "AI scans & learns",
                desc: "One click and our AI extracts your industry, tone, target audience, and 8–12 content topics.",
                icon: ScanLine,
              },
              {
                step: "03",
                title: "Generate & post",
                desc: "Pick a platform, hit generate, and get human-like content ready to copy and publish.",
                icon: PenTool,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="border-0 shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-bold text-primary/30">{item.step}</span>
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>{item.desc}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold">Built for creators</h2>
            <p className="text-muted-foreground">Everything you need to stay consistent</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="border-0 shadow-sm">
                  <CardHeader>
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{f.title}</CardTitle>
                    <CardDescription>{f.desc}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platforms detail */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold">Native by platform</h2>
            <p className="text-muted-foreground">Each platform gets its own voice</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {platforms.map((p) => {
              const Icon = p.icon;
              return (
                <Card key={p.name} className="border-0 shadow-sm">
                  <CardContent className="p-6 text-center space-y-3">
                    <div className={`h-12 w-12 rounded-xl ${p.bg} flex items-center justify-center mx-auto`}>
                      <Icon className={`h-6 w-6 ${p.color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{p.name}</h3>
                      <p className="text-sm text-muted-foreground">{p.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Ready to stop staring at a blank screen?
          </h2>
          <p className="text-muted-foreground text-lg">
            Join and start generating business-aware content in seconds.
          </p>
          {user ? (
            <Button size="lg" asChild>
              <Link to="/dashboard">
                Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <Button size="lg" onClick={() => { window.location.href = getOAuthUrl(); }}>
              Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Content Center
          </div>
          <div>Built with AI</div>
        </div>
      </footer>
    </div>
  );
}
