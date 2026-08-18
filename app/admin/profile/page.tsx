"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { type DiffItem } from "@/app/api/profile/resume/diff/route";

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";

export default function AdminProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const uploadId = searchParams.get("uploadId");

  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [diff, setDiff] = useState<DiffItem[]>([]);
  const [status, setStatus] = useState<"pending" | "reviewed" | "applied">("pending");
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approvedPaths, setApprovedPaths] = useState<Set<string>>(new Set());
  const [showValues, setShowValues] = useState(true);
  const [error, setError] = useState("");

  const fetchDiff = useCallback(async () => {
    if (!uploadId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/profile/resume/diff?uploadId=${uploadId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch diff");
      setDiff(data.diff || []);
      setStatus(data.status || "pending");
      const approved = new Set<string>(
        data.diff?.filter((d: DiffItem) => d.type !== "removed").map((d: DiffItem) => d.path) || []
      );
      setApprovedPaths(approved);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [uploadId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_authed");
      if (saved === "true") setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed && uploadId) fetchDiff();
  }, [authed, uploadId, fetchDiff]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthed(true);
      localStorage.setItem("admin_authed", "true");
    } else {
      setError("Invalid password");
    }
  };

  const handleLogout = () => {
    setAuthed(false);
    localStorage.removeItem("admin_authed");
    router.push("/");
  };

  const togglePath = (path: string) => {
    const newSet = new Set(approvedPaths);
    if (newSet.has(path)) newSet.delete(path);
    else newSet.add(path);
    setApprovedPaths(newSet);
  };

  const handleApprove = async () => {
    if (approvedPaths.size === 0) return;
    try {
      setApproving(true);
      const res = await fetch("/api/profile/resume/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uploadId, approvedPaths: Array.from(approvedPaths) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve");
      alert(`Success: ${data.message}`);
      setStatus("applied");
      fetchDiff();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setApproving(false);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Admin Access</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <Button type="submit" className="w-full">
                Enter
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!uploadId) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <Button variant="ghost" onClick={handleLogout}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                No upload ID provided. Use <code>?uploadId=...</code> to review a resume extraction.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const stats = {
    added: diff.filter((d) => d.type === "added").length,
    changed: diff.filter((d) => d.type === "changed").length,
    removed: diff.filter((d) => d.type === "removed").length,
  };

  const getTypeColor = (type: DiffItem["type"]) =>
    type === "added" ? "bg-green-100 text-green-800" :
    type === "changed" ? "bg-yellow-100 text-yellow-800" :
    "bg-red-100 text-red-800";

  const getTypeIcon = (type: DiffItem["type"]) =>
    type === "added" ? <CheckCircle2 className="h-4 w-4 text-green-600" /> :
    type === "changed" ? <MinusCircle className="h-4 w-4 text-yellow-600" /> :
    <XCircle className="h-4 w-4 text-red-600" />

  const formatValue = (val: unknown) => {
    if (val === undefined) return <span className="text-muted-foreground italic">undefined</span>;
    if (val === null) return <span className="text-muted-foreground italic">null</span>;
    if (typeof val === "object") return <pre className="text-xs bg-muted p-2 rounded max-h-32 overflow-auto">{JSON.stringify(val, null, 2)}</pre>;
    return String(val);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Review Resume Changes</h1>
            <p className="text-muted-foreground">Upload ID: {uploadId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={handleLogout}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Logout
            </Button>
            <Badge variant={status === "applied" ? "default" : status === "reviewed" ? "secondary" : "outline"}>
              {status}
            </Badge>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm" role="alert">
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-6">
          <Card className="flex-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-medium">Added: {stats.added}</span>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MinusCircle className="h-5 w-5 text-yellow-600" />
                <span className="font-medium">Changed: {stats.changed}</span>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-600" />
                <span className="font-medium">Removed: {stats.removed}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Button
            onClick={handleApprove}
            disabled={approvedPaths.size === 0 || approving || status === "applied"}
            className="flex-1 sm:flex-none"
            size="lg"
          >
            <Save className="mr-2 h-4 w-4" />
            {approving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Applying...
              </>
            ) : (
              `Apply ${approvedPaths.size} Change${approvedPaths.size !== 1 ? "s" : ""}`
            )}
          </Button>
          <Button variant="outline" onClick={() => setShowValues(!showValues)}>
            <Eye className="mr-2 h-4 w-4" />
            {showValues ? "Hide Values" : "Show Values"}
          </Button>
          <Button variant="outline" onClick={fetchDiff} disabled={loading}>
            <Loader2 className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : diff.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No changes detected</p>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All ({diff.length})</TabsTrigger>
              <TabsTrigger value="added">Added ({stats.added})</TabsTrigger>
              <TabsTrigger value="changed">Changed ({stats.changed})</TabsTrigger>
              <TabsTrigger value="removed">Removed ({stats.removed})</TabsTrigger>
            </TabsList>

            {["all", "added", "changed", "removed"].map((filter) => (
              <TabsContent key={filter} value={filter} className="space-y-3">
                {diff
                  .filter((d) => filter === "all" || d.type === filter)
                  .map((item) => (
                    <Card key={item.path} className={approvedPaths.has(item.path) ? "ring-2 ring-green-500" : ""}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-1">
                            <Button
                              variant={approvedPaths.has(item.path) ? "default" : "outline"}
                              size="icon"
                              onClick={() => togglePath(item.path)}
                              className={approvedPaths.has(item.path) ? "bg-green-500 hover:bg-green-600" : ""}
                            >
                              {approvedPaths.has(item.path) ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <span className={getTypeColor(item.type) + " px-2 py-0.5 rounded text-xs font-medium"}>
                                  {item.type}
                                </span>
                              )}
                            </Button>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <code className="text-sm bg-muted px-2 py-1 rounded font-mono break-all">
                                {item.path}
                              </code>
                              <Badge variant="outline" className={getTypeColor(item.type)}>
                                {getTypeIcon(item.type)}
                                {item.type}
                              </Badge>
                            </div>
                            {showValues && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                {item.type !== "added" && item.oldValue !== undefined && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Current Value</p>
                                    <div className="bg-red-50 p-3 rounded border border-red-200">
                                      {formatValue(item.oldValue)}
                                    </div>
                                  </div>
                                )}
                                {item.type !== "removed" && item.newValue !== undefined && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">New Value (from resume)</p>
                                    <div className="bg-green-50 p-3 rounded border border-green-200">
                                      {formatValue(item.newValue)}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}