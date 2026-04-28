import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Linkedin,
  Instagram,
  Twitter,
  Newspaper,
  Building2,
  Wand2,
  Copy,
  Check,
  Clock,
  Hash,
  FileText,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const platforms = [
  { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950" },
  { id: "instagram", name: "Instagram", icon: Instagram, color: "text-pink-600", bg: "bg-pink-50 dark:bg-pink-950" },
  { id: "twitter", name: "X / Twitter", icon: Twitter, color: "text-slate-700 dark:text-slate-300", bg: "bg-slate-100 dark:bg-slate-800" },
  { id: "blog", name: "Blog / Newsletter", icon: Newspaper, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950" },
] as const;

type PlatformId = typeof platforms[number]["id"];

export default function ContentCenter() {
  const utils = trpc.useUtils();
  const { data: businesses, isLoading: bLoading } = trpc.business.list.useQuery();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<PlatformId>("linkedin");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [generatingPlatform, setGeneratingPlatform] = useState<PlatformId | null>(null);

  const selectedBusiness = businesses?.find(
    (b) => b.id.toString() === selectedBusinessId
  );

  const topics = selectedBusiness?.keyTopics
    ? (JSON.parse(selectedBusiness.keyTopics) as string[])
    : [];

  const { data: contentHistory } = trpc.content.listByBusiness.useQuery(
    { businessId: Number(selectedBusinessId) },
    { enabled: !!selectedBusinessId }
  );

  const generateMutation = trpc.content.generate.useMutation({
    onSuccess: () => {
      utils.content.listByBusiness.invalidate({ businessId: Number(selectedBusinessId) });
      toast.success("Content generated successfully!");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to generate content");
    },
    onSettled: () => setGeneratingPlatform(null),
  });

  const handleGenerate = (platform: PlatformId) => {
    if (!selectedBusinessId) {
      toast.error("Select a business first");
      return;
    }
    setGeneratingPlatform(platform);
    generateMutation.mutate({
      businessId: Number(selectedBusinessId),
      platform,
      topic: selectedTopic || undefined,
    });
  };

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Content Center</h1>
        <p className="text-muted-foreground">
          Generate human-like, ready-to-post content tailored to your business.
        </p>
      </div>

      {/* Business Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex items-center gap-2 text-sm font-medium min-w-[120px]">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              Business
            </div>
            <Select
              value={selectedBusinessId}
              onValueChange={(v) => {
                setSelectedBusinessId(v);
                setSelectedTopic("");
              }}
              disabled={bLoading}
            >
              <SelectTrigger className="w-full sm:w-80">
                <SelectValue placeholder="Select a business..." />
              </SelectTrigger>
              <SelectContent>
                {businesses?.map((b) => (
                  <SelectItem key={b.id} value={b.id.toString()}>
                    {b.name}
                  </SelectItem>
                ))}
                {!businesses?.length && (
                  <SelectItem value="none" disabled>
                    No businesses added yet
                  </SelectItem>
                )}
              </SelectContent>
            </Select>

            {selectedBusiness && topics.length > 0 && (
              <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                <SelectTrigger className="w-full sm:w-64">
                  <SelectValue placeholder="Pick a topic (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Auto-select topic</SelectItem>
                  {topics.map((topic) => (
                    <SelectItem key={topic} value={topic}>
                      {topic}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Warning if business not scanned */}
      {selectedBusiness && topics.length === 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div className="text-sm text-amber-800 dark:text-amber-300">
              This business hasn't been scanned yet.{" "}
              <a href="/businesses" className="underline font-medium">
                Go scan it
              </a>{" "}
              to get topic-aware content.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Platform Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as PlatformId)}>
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full">
          {platforms.map((p) => {
            const Icon = p.icon;
            return (
              <TabsTrigger key={p.id} value={p.id} className="gap-2">
                <Icon className={`h-4 w-4 ${p.color}`} />
                <span className="hidden sm:inline">{p.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {platforms.map((platform) => {
          const Icon = platform.icon;
          const isGenerating = generatingPlatform === platform.id;
          const currentHistory = contentHistory?.filter(
            (c) => c.platform === platform.id
          ) ?? [];

          return (
            <TabsContent key={platform.id} value={platform.id} className="space-y-4 mt-4">
              {/* Generate Card */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg ${platform.bg} flex items-center justify-center`}>
                      <Icon className={`h-5 w-5 ${platform.color}`} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{platform.name}</CardTitle>
                      <CardDescription>
                        {platform.id === "linkedin" && "Professional thought-leadership posts"}
                        {platform.id === "instagram" && "Visual, engaging captions with hashtags"}
                        {platform.id === "twitter" && "Punchy, high-impact tweets"}
                        {platform.id === "blog" && "In-depth, educational long-form content"}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!selectedBusinessId ? (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      Select a business above to start generating.
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleGenerate(platform.id)}
                      disabled={isGenerating || generateMutation.isPending}
                      className="w-full"
                      size="lg"
                    >
                      {isGenerating ? (
                        <>
                          <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Generate {platform.name} Content
                          {selectedTopic && ` about "${selectedTopic}"`}
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Latest Generated */}
              {isGenerating && (
                <Card className="border-dashed">
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              )}

              {/* History */}
              {currentHistory.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Generated for {platform.name}
                    </h3>
                    <Badge variant="outline" className="text-xs">
                      {currentHistory.length} pieces
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {currentHistory.map((item) => (
                      <Card key={item.id} className="group">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-[10px]">
                                {item.topic}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() =>
                                  handleCopy(
                                    item.content +
                                      (item.hashtags ? `\n\n${item.hashtags}` : ""),
                                    item.id
                                  )
                                }
                              >
                                {copiedId === item.id ? (
                                  <Check className="h-3.5 w-3.5 text-green-500" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            </div>
                          </div>

                          <div className="text-sm leading-relaxed whitespace-pre-wrap">
                            {item.content}
                          </div>

                          {item.hashtags && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1 border-t">
                              <Hash className="h-3 w-3" />
                              {item.hashtags}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {currentHistory.length === 0 && !isGenerating && selectedBusinessId && (
                <Card className="border-dashed">
                  <CardContent className="py-8 text-center space-y-2">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      No {platform.name} content yet. Click generate to create your first post.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
