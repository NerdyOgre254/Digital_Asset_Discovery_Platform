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
import Dashboard from "./screens/dashboard";
import Scan from "./screens/scan";
import Device from "./screens/device";

function App() {
  const [isLoggedIn, setLoggedIn] = useState(false);

  //note that the useEffect hook strips event handlers
  useEffect(() => {
    if (document.cookie) {
      setLoggedIn(true);
    }
  }, []);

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
      </Routes>
    </Router>
  );
}

export default App;
