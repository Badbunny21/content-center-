import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { platformMeta, type PlatformId } from "@/components/PlatformIcons";
import {
  Building2,
  PenTool,
  ArrowRight,
  Hash,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: businesses, isLoading: bLoading } = trpc.business.list.useQuery();
  const { data: allContent, isLoading: cLoading } = trpc.content.listAll.useQuery();

  const recentContent = allContent?.slice(0, 6) ?? [];
  const totalBusinesses = businesses?.length ?? 0;
  const totalContent = allContent?.length ?? 0;

  // Count content per platform
  const platformCounts = allContent?.reduce((acc, item) => {
    acc[item.platform] = (acc[item.platform] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) ?? {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your businesses and recent content.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Businesses</CardDescription>
            <CardTitle className="text-3xl">
              {bLoading ? <Skeleton className="h-9 w-12" /> : totalBusinesses}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="link"
              className="p-0 h-auto text-sm"
              onClick={() => navigate("/businesses")}
            >
              Manage businesses <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Content Pieces</CardDescription>
            <CardTitle className="text-3xl">
              {cLoading ? <Skeleton className="h-9 w-12" /> : totalContent}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(platformCounts).map(([platform, count]) => {
                const meta = platformMeta[platform as PlatformId];
                if (!meta) return null;
                const Icon = meta.Icon;
                return (
                  <Badge key={platform} variant="outline" className="text-[10px] gap-1">
                    <Icon className={`h-3 w-3 ${meta.color}`} />
                    {count}
                  </Badge>
                );
              })}
            </div>
            <Button
              variant="link"
              className="p-0 h-auto text-sm"
              onClick={() => navigate("/content")}
            >
              Generate more <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Platforms</CardDescription>
            <CardTitle className="text-3xl">4</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            {Object.entries(platformMeta).map(([key, meta]) => {
              const Icon = meta.Icon;
              return <Icon key={key} className={`h-5 w-5 ${meta.color}`} />;
            })}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {totalBusinesses === 0 && !bLoading && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold">No businesses yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Add your first business so we can generate tailored content for you.
              </p>
            </div>
            <Button onClick={() => navigate("/businesses")}>
              Add Business
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Content */}
      {recentContent.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Content</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => navigate("/content")}
            >
              View all <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
          <div className="grid gap-4">
            {recentContent.map((item) => {
              const meta = platformMeta[item.platform as PlatformId] ?? Object.values(platformMeta)[0];
              const Icon = meta.Icon;
              const business = businesses?.find((b) => b.id === item.businessId);
              return (
                <Card key={item.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${meta.bg}`}>
                      <Icon className={`h-5 w-5 ${meta.color}`} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="capitalize text-xs">
                          {item.platform}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {item.topic}
                        </span>
                        {business && (
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                            {business.name}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground line-clamp-2">
                        {item.content}
                      </p>
                      {item.hashtags && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Hash className="h-3 w-3" />
                          {item.hashtags.split(" ").slice(0, 5).join(" ")}
                          {item.hashtags.split(" ").length > 5 && "..."}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* CTA to Content Center */}
      {totalBusinesses > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-6 px-6 flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h3 className="font-semibold">Ready to create?</h3>
              <p className="text-sm text-muted-foreground">
                Generate fresh, human-like content across all platforms.
              </p>
            </div>
            <Button onClick={() => navigate("/content")}>
              <PenTool className="mr-2 h-4 w-4" />
              Go to Content Center
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
