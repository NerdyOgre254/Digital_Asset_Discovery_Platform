import React, { useState } from "react";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { UserPlus, Copy, CheckCircle2, AlertCircle, Key } from "lucide-react";
import { handleAuthError } from "@/lib/auth";

function MainColumn() {
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCreateApiUser = async () => {
    if (!nickname.trim()) {
      setError("Please enter a nickname");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/setup/createapiuser?nickname=${encodeURIComponent(nickname)}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401 || response.status === 403) {
        handleAuthError();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Failed to create API user");
        setLoading(false);
        return;
      }

      setGeneratedPassword(data.password);
      setShowPasswordDialog(true);
      setNickname("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      handleCreateApiUser();
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Administration</h1>
        <p className="text-muted-foreground">
          Manage API users and system configuration
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Create API User
          </CardTitle>
          <CardDescription>
            Generate credentials for scanner agents to authenticate with the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="nickname" className="text-sm font-medium">
              Nickname
            </label>
            <Input
              id="nickname"
              placeholder="Enter API user nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className="max-w-md"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">Getting Started:</p>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Create an API user with a memorable nickname</li>
              <li>Save the generated password securely</li>
              <li>Configure your scanner agent with these credentials</li>
              <li>Start scanning and monitor results in the dashboard</li>
            </ol>
          </div>

          <Button
            onClick={handleCreateApiUser}
            disabled={loading || !nickname.trim()}
            className="gap-2"
          >
            <UserPlus className="w-4 h-4" />
            {loading ? "Creating..." : "Create API User"}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              API User Created Successfully
            </DialogTitle>
            <DialogDescription>
              Save this password - you&apos;ll need it to configure the scanner
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-secondary rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">Password:</p>
              <p className="font-mono text-sm break-all bg-background p-3 rounded border">
                {generatedPassword}
              </p>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This password will only be shown once. Make sure to save it securely.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPasswordDialog(false)}
            >
              Close
            </Button>
            <Button
              onClick={copyPassword}
              className="gap-2"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Password
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Admin() {
  return (
    <div className="min-h-screen flex flex-col">
      <Banner />
      <div className="flex flex-1">
        <div className="w-64 flex-shrink-0">
          <Sidebar />
        </div>
        <div className="flex-1 bg-background">
          <MainColumn />
        </div>
      </div>
    </div>
  );
}

export default Admin;
