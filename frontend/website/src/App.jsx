import { useState, useEffect } from "react";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Link } from "react-router-dom";
import Login from "./screens/login";
import Dashboard from "./screens/dashboard";
import Scan from "./screens/scan";
import Device from "./screens/device";
import Network from "./screens/network";
import Options from "./screens/options";

function App() {
  const [isLoggedIn, setLoggedIn] = useState("");

  //note that the useEffect hook strips event handlers
  useEffect(() => {
    const token = document.cookie;
    if (!!document.cookie) {
      setLoggedIn(true);
    }
  });

  const onLogin = (newState) => {
    setLoggedIn(newState);
  };

  return (
    <>
      <nav>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/scan">Scans</Link>
        <Link to="/device">Device</Link>
        <Link to="/network">Network</Link>
        <Link to="/options">Options</Link>
      </nav>
      {isLoggedIn ? <Dashboard /> : <Login atLogin={onLogin} />}
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/device" element={<Device />} />
        <Route path="/network" element={<Network />} />
        <Route path="/options" element={<Options />} />
      </Routes>
    </>
  );
}

export default App;
