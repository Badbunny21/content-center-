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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  Plus,
  Building2,
  ScanLine,
  Trash2,
  Globe,
  Tag,
  Users,
  Palette,
  Check,
  AlertCircle,
} from "lucide-react";

export default function Businesses() {
  const utils = trpc.useUtils();
  const { data: businesses, isLoading } = trpc.business.list.useQuery();
  const createMutation = trpc.business.create.useMutation({
    onSuccess: () => {
      utils.business.list.invalidate();
      toast.success("Business added!");
    },
    onError: (err) => toast.error(err.message || "Failed to add business"),
  });
  const scanMutation = trpc.business.scan.useMutation({
    onSuccess: () => {
      utils.business.list.invalidate();
      toast.success("Business scanned successfully! AI topics discovered.");
    },
    onError: (err) => {
      toast.error(err.message || "Scan failed. Check your AI API key.");
    },
  });
  const deleteMutation = trpc.business.delete.useMutation({
    onSuccess: () => utils.business.list.invalidate(),
  });

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [scanningId, setScanningId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const handleCreate = () => {
    if (!name.trim()) return;
    createMutation.mutate(
      { name, description: description || undefined, url: url || undefined },
      {
        onSuccess: () => {
          setOpen(false);
          setName("");
          setDescription("");
          setUrl("");
        },
      }
    );
  };

  const handleScan = (id: number) => {
    setScanningId(id);
    scanMutation.mutate(
      { id },
      {
        onSettled: () => setScanningId(null),
      }
    );
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    deleteMutation.mutate(
      { id },
      {
        onSettled: () => {
          setDeletingId(null);
          setConfirmDeleteId(null);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Businesses</h1>
          <p className="text-muted-foreground">
            Add your businesses and let AI analyze them for better content.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Business
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add a Business</DialogTitle>
              <DialogDescription>
                Tell us about your business so we can generate tailored content.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Business Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Acme Coffee Co."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="What does your business do?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">Website URL</Label>
                <Input
                  id="url"
                  placeholder="https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!name.trim() || createMutation.isPending}
              >
                {createMutation.isPending ? "Adding..." : "Add Business"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && businesses?.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold">No businesses yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Add your first business to start generating content.
              </p>
            </div>
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Business
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {businesses?.map((business) => {
          const topics = business.keyTopics
            ? (JSON.parse(business.keyTopics) as string[])
            : [];
          const isScanned = topics.length > 0;

          return (
            <Card key={business.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{business.name}</CardTitle>
                    {business.industry && (
                      <Badge variant="secondary" className="text-xs">
                        {business.industry}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setConfirmDeleteId(business.id)}
                    disabled={deletingId === business.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription className="line-clamp-2">
                  {business.description || "No description provided."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                {business.url && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Globe className="h-3.5 w-3.5" />
                    <a
                      href={business.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate hover:underline"
                    >
                      {business.url}
                    </a>
                  </div>
                )}

                {isScanned ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs">
                      <Palette className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">Tone:</span>
                      <span className="font-medium">{business.tone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">Audience:</span>
                      <span className="font-medium line-clamp-1">
                        {business.targetAudience}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Tag className="h-3.5 w-3.5" />
                        Key Topics
                      </div>
                      <ScrollArea className="h-20">
                        <div className="flex flex-wrap gap-1">
                          {topics.map((topic) => (
                            <Badge
                              key={topic}
                              variant="outline"
                              className="text-[10px] font-normal"
                            >
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-3 text-center space-y-2">
                    <AlertCircle className="h-5 w-5 text-muted-foreground mx-auto" />
                    <p className="text-xs text-muted-foreground">
                      Scan this business to discover topics and tone.
                    </p>
                  </div>
                )}

                <Button
                  variant={isScanned ? "outline" : "default"}
                  size="sm"
                  className="w-full"
                  onClick={() => handleScan(business.id)}
                  disabled={scanningId === business.id}
                >
                  {scanningId === business.id ? (
                    <>Scanning...</>
                  ) : isScanned ? (
                    <>
                      <Check className="mr-1.5 h-3.5 w-3.5" />
                      Re-scan
                    </>
                  ) : (
                    <>
                      <ScanLine className="mr-1.5 h-3.5 w-3.5" />
                      Scan Business
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!confirmDeleteId} onOpenChange={() => setConfirmDeleteId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Business</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this business? All associated content will also be removed. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setConfirmDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
              disabled={!!deletingId}
            >
              {deletingId ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
