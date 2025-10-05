import { useState } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo-new.png";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Database, Shield } from "lucide-react";

const Setup = ({ atLogin }) => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSetup = async (event) => {
    event.preventDefault();
    setError("");

    if (!userName.trim() || !password) {
      setError("Username and password are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.append("username", userName);
      params.append("password", password);
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      };

      // Create database
      const setupResponse = await fetch("/setup/createdb", options);

      if (!setupResponse.ok) {
        const text = await setupResponse.text();
        setError(text || "Setup failed");
        return;
      }

      await setupResponse.text(); // Consume the response

      // Auto-login after successful setup
      const loginResponse = await fetch("/auth/login", options);
      const loginData = await loginResponse.json();

      if (loginData.success) {
        document.cookie = "auth=" + loginData.token;
        atLogin(true);
        navigate("/dashboard");
      } else {
        setError("Setup successful but login failed. Please try logging in.");
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (e) {
      console.error("Setup error:", e.message);
      setError("Setup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-primary-bg via-secondary-bg to-primary-bg">
      <Card className="w-full max-w-md mx-4 shadow-2xl">
        <CardHeader className="space-y-4">
          <div className="flex justify-center mb-4">
            <img className="w-32 h-auto" src={logo} alt="Logo" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <Database className="w-6 h-6" />
            <CardTitle className="text-2xl">First Time Setup</CardTitle>
          </div>
          <CardDescription className="text-center">
            Create your admin account and initialize the database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">
                Username
              </label>
              <Input
                id="username"
                type="text"
                placeholder="Enter admin username"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password (min 6 characters)"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full"
                disabled={isLoading}
              />
            </div>
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Database"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
              onClick={() => navigate('/')}
              disabled={isLoading}
            >
              Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Setup;
