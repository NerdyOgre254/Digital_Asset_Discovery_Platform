import { useState } from "react";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Link } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./screens/login";
import Dashboard from "./screens/dashboard";
/*screens to be added

import Register from "./screens/register";
import Settings from "./screens/settings";

*/

function App() {
  const [loginState, setLoginState] = useState("");

  const handleLoginChange = (newState) => {};

  return (
    <>
      <Routes>
        <Route path="/" element={<Login handleChange={handleAuth} />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}

export default App;

//code go away for a bit hole
/*
<Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuth={isAuth}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
*/
