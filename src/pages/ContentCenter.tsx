import { useState } from "react";
import { Link } from "react-router";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { platformMeta, type PlatformId } from "@/components/PlatformIcons";
import {
  Building2,
  Wand2,
  Copy,
  Check,
  Clock,
  Hash,
  FileText,
  AlertCircle,
  Sparkles,
  Trash2,
  Type,
  RotateCcw,
  Layers,
} from "lucide-react";

const platformIds: PlatformId[] = ["instagram", "twitter", "reddit", "tiktok"];

type TabId = PlatformId | "all";

export default function ContentCenter() {
  const utils = trpc.useUtils();
  const { data: businesses, isLoading: bLoading } = trpc.business.list.useQuery();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [generatingPlatform, setGeneratingPlatform] = useState<PlatformId | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const selectedBusiness = businesses?.find(
    (b) => b.id.toString() === selectedBusinessId
  );

  const topics = selectedBusiness?.keyTopics
    ? (JSON.parse(selectedBusiness.keyTopics) as string[])
    : [];

  const { data: contentHistory } = trpc.content.listByBusiness.useQuery(
    { businessId: Number(selectedBusinessId) },
    { enabled: !!selectedBusinessId && !isNaN(Number(selectedBusinessId)) }
  );

  const platformCounts = contentHistory?.reduce((acc, item) => {
    acc[item.platform] = (acc[item.platform] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) ?? {};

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

  const deleteMutation = trpc.content.delete.useMutation({
    onSuccess: () => {
      utils.content.listByBusiness.invalidate({ businessId: Number(selectedBusinessId) });
      toast.success("Content deleted");
    },
    onError: () => toast.error("Failed to delete content"),
    onSettled: () => setDeletingId(null),
  });

  const handleGenerate = (platform: PlatformId, topic?: string) => {
    if (!selectedBusinessId) {
      toast.error("Select a business first");
      return;
    }
    setGeneratingPlatform(platform);
    generateMutation.mutate({
      businessId: Number(selectedBusinessId),
      platform,
      topic: topic || selectedTopic || undefined,
    });
  };

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    deleteMutation.mutate({ id });
  };

  const filteredHistory = activeTab === "all"
    ? (contentHistory ?? [])
    : (contentHistory?.filter((c) => c.platform === activeTab) ?? []);

  const isGenerating = generatingPlatform === activeTab;
  const activeMeta = activeTab === "all" ? null : platformMeta[activeTab];
  const ActiveIcon = activeMeta?.Icon ?? Layers;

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
              {selectedBusiness ? selectedBusiness.name : "Business"}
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

      {/* Empty business CTA */}
      {!bLoading && !businesses?.length && (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold">No businesses yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Add your first business to start generating tailored content.
              </p>
            </div>
            <Button asChild>
              <Link to="/businesses">
                <Building2 className="mr-2 h-4 w-4" />
                Add Business
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Warning if business not scanned */}
      {selectedBusiness && topics.length === 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div className="text-sm text-amber-800 dark:text-amber-300">
              This business hasn't been scanned yet.{" "}
              <Link to="/businesses" className="underline font-medium">
                Go scan it
              </Link>{" "}
              to get topic-aware content.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Custom Platform Tabs */}
      <div className="space-y-4">
        {/* Tab Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {/* All tab */}
          <button
            onClick={() => setActiveTab("all")}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
              activeTab === "all"
                ? "bg-primary/10 text-primary border-primary/20 ring-1 ring-primary/20 ring-offset-1"
                : "bg-card border-border text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span className="hidden sm:inline">All</span>
            {contentHistory && contentHistory.length > 0 && (
              <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
                {contentHistory.length}
              </Badge>
            )}
          </button>

          {platformIds.map((pid) => {
            const meta = platformMeta[pid];
            const Icon = meta.Icon;
            const isActive = activeTab === pid;
            const count = platformCounts[pid] ?? 0;
            return (
              <button
                key={pid}
                onClick={() => setActiveTab(pid)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                  isActive
                    ? `${meta.bg} ${meta.color} ${meta.border} ring-1 ring-offset-1`
                    : "bg-card border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{meta.name}</span>
                {count > 0 && (
                  <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
                    {count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Platform Content */}
        <div className="space-y-4">
          {/* Generate Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${activeTab === "all" ? "bg-primary/10" : activeMeta?.bg} flex items-center justify-center`}>
                  <ActiveIcon className={`h-5 w-5 ${activeTab === "all" ? "text-primary" : activeMeta?.color}`} />
                </div>
                <div>
                  <CardTitle className="text-base">
                    {activeTab === "all" ? "All Platforms" : activeMeta?.name}
                  </CardTitle>
                  <CardDescription>
                    {activeTab === "all"
                      ? "View all generated content for this business"
                      : activeMeta?.desc}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!selectedBusinessId ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  Select a business above to start generating.
                </div>
              ) : activeTab === "all" ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  Select a platform tab above to generate content.
                </div>
              ) : (
                <Button
                  onClick={() => handleGenerate(activeTab)}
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
                      Generate {activeMeta?.name} Content
                      {selectedTopic && ` about "${selectedTopic}"`}
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Loading Skeleton */}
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
          {filteredHistory.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  {activeTab === "all" ? "All Generated Content" : `Generated for ${activeMeta?.name}`}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {filteredHistory.length} {filteredHistory.length === 1 ? "piece" : "pieces"}
                </Badge>
              </div>

              <div className="space-y-3">
                {filteredHistory.map((item) => {
                  const itemMeta = platformMeta[item.platform as PlatformId];
                  const ItemIcon = itemMeta?.Icon ?? Layers;
                  return (
                    <Card key={item.id} className="group">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant="outline"
                              className={`text-[10px] gap-1 ${itemMeta?.color ?? ""}`}
                            >
                              <ItemIcon className="h-3 w-3" />
                              {item.platform}
                            </Badge>
                            <Badge variant="secondary" className="text-[10px]">
                              {item.topic}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                            {item.platform === "twitter" && (
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${
                                  item.content.length > 280
                                    ? "text-red-500 border-red-200"
                                    : "text-green-600 border-green-200"
                                }`}
                              >
                                <Type className="h-2.5 w-2.5 mr-1" />
                                {item.content.length}/280
                              </Badge>
                            )}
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
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleGenerate(item.platform as PlatformId, item.topic)}
                              disabled={generatingPlatform === item.platform}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDelete(item.id)}
                              disabled={deletingId === item.id}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredHistory.length === 0 && !isGenerating && selectedBusinessId && (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center space-y-2">
                <FileText className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground">
                  {activeTab === "all"
                    ? "No content yet. Select a platform and generate your first post."
                    : `No ${activeMeta?.name} content yet. Click generate to create your first post.`}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
