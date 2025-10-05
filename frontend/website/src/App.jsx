import { useState, useEffect } from "react";
import React from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./screens/login";
import Setup from "./screens/setup";
import Dashboard from "./screens/dashboard";
import Scan from "./screens/scan";
import Device from "./screens/device";
import Admin from "./screens/admin";

function App() {
  const [isLoggedIn, setLoggedIn] = useState(false);

  //note that the useEffect hook strips event handlers
  useEffect(() => {
    if (document.cookie) {
      setLoggedIn(true);
    }
  }, []);

  // Check for cookie changes periodically to detect logout
  useEffect(() => {
    const checkAuth = setInterval(() => {
      const hasAuthCookie = document.cookie.split(';').some(c => c.trim().startsWith('auth='));
      if (!hasAuthCookie && isLoggedIn) {
        setLoggedIn(false);
      }
    }, 1000);

    return () => clearInterval(checkAuth);
  }, [isLoggedIn]);

  const onLogin = (newState) => {
    setLoggedIn(newState);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isLoggedIn ? (
              <Navigate to="/dashboard" />
            ) : (
              <Login atLogin={onLogin} />
            )
          }
        />
        <Route
          path="/setup"
          element={
            isLoggedIn ? (
              <Navigate to="/dashboard" />
            ) : (
              <Setup atLogin={onLogin} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Scan />
            </PrivateRoute>
          }
        />
        <Route
          path="/device"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Device />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Admin />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
