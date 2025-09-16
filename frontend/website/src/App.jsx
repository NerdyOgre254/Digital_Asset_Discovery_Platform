import { useState, useEffect } from "react";
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./screens/login";
import Dashboard from "./screens/dashboard";
import Scan from "./screens/scan";
import Device from "./screens/device";
import Network from "./screens/network";
import Options from "./screens/options";

function App() {
  const [isLoggedIn, setLoggedIn] = useState(false);

  //note that the useEffect hook strips event handlers
  useEffect(() => {
    const token = document.cookie;
    if (!!document.cookie) {
      setLoggedIn(true);
    }
  }, []);

  const onLogin = (newState) => {
    setLoggedIn(newState);
  };

  return (
    <>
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
          path="/network"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Network />
            </PrivateRoute>
          }
        />
        <Route
          path="/options"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Options />
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
