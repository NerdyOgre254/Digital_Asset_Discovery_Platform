import { useState, useEffect } from "react";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Link } from "react-router-dom";
import Login from "./screens/login";
import Dashboard from "./screens/dashboard";

function App() {
  const [isLoggedIn, setLoggedIn] = useState("");

  //note that the useEffect hook strips event handlers
  useEffect(() => {
    console.log("useEffect here");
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
      {isLoggedIn ? <Dashboard /> : <Login atLogin={onLogin} />}
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}

export default App;
