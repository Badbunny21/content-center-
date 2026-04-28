import { Instagram, Twitter } from "lucide-react";

export function RedditIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.542.245-.216.567-.353.93-.353.748 0 1.35.601 1.35 1.35 0 .678-.5 1.24-1.157 1.34l.01.006c-.001.018-.002.036-.002.055 0 3.37-3.92 6.106-8.76 6.106-4.838 0-8.758-2.736-8.758-6.106 0-.02 0-.037-.002-.056l.01-.006A1.357 1.357 0 0 1 4.4 10.64c0-.748.601-1.35 1.35-1.35.36 0 .682.137.926.352 1.192-.91 2.847-1.472 4.67-1.542l-.8-3.748-2.597.548a1.25 1.25 0 0 1-2.498-.055c0-.688.562-1.248 1.25-1.248.368 0 .698.16.938.418l2.828-.596a.75.75 0 0 1 .888.53l.955 4.48c1.826.084 3.49.654 4.682 1.565.244-.213.564-.348.922-.348zM7.81 12.86a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zm8.38 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7z" />
    </svg>
  );
}

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.66 2.52-4.9 1.5-1.34 3.54-2.02 5.52-1.85.02.23.02.46.02.69-.01 1.83-.02 3.65-.02 5.48-.1.02-.21.03-.31.04-.93.17-1.82.68-2.38 1.45-.55.75-.75 1.73-.52 2.62.29 1.17 1.3 2.1 2.49 2.26.93.13 1.88-.14 2.6-.72.72-.58 1.17-1.45 1.2-2.38.02-3.01.01-6.02.02-9.03-.01-1.35-.01-2.7-.01-4.05z" />
    </svg>
  );
}

export const platformMeta = {
  instagram: {
    name: "Instagram",
    Icon: Instagram,
    color: "text-pink-600",
    bg: "bg-pink-50 dark:bg-pink-950",
    border: "border-pink-200 dark:border-pink-800",
    desc: "Visual, engaging captions with hashtags",
  },
  twitter: {
    name: "X / Twitter",
    Icon: Twitter,
    color: "text-slate-800",
    bg: "bg-slate-100 dark:bg-slate-800",
    border: "border-slate-200 dark:border-slate-700",
    desc: "Punchy, high-impact tweets",
  },
  reddit: {
    name: "Reddit",
    Icon: RedditIcon,
    color: "text-orange-600",
    bg: "bg-orange-50 dark:bg-orange-950",
    border: "border-orange-200 dark:border-orange-800",
    desc: "Authentic, community-native posts",
  },
  tiktok: {
    name: "TikTok",
    Icon: TikTokIcon,
    color: "text-cyan-600",
    bg: "bg-cyan-50 dark:bg-cyan-950",
    border: "border-cyan-200 dark:border-cyan-800",
    desc: "Trendy, energetic video scripts",
  },
} as const;

export type PlatformId = keyof typeof platformMeta;
