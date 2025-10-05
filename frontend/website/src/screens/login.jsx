import { useState } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo-new.png";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";

const Login = ({ atLogin }) => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    try {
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
      const response = await fetch("/auth/login", options);
      const data = await response.json();
      if (data.success) {
        document.cookie = "auth=" + data.token;
        atLogin(true);
      } else {
        setError("Invalid username or password");
      }
    } catch (e) {
      console.error("Login error:", e.message);
      setError("Login failed. Please try again.");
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
            <Shield className="w-6 h-6" />
            <CardTitle className="text-2xl">Digital Asset Discovery Platform</CardTitle>
          </div>
          <CardDescription className="text-center">
            Sign in to access your network security dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">
                Username
              </label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full"
              />
            </div>
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" size="lg">
              Sign In
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
              onClick={() => navigate('/setup')}
            >
              First Setup
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
