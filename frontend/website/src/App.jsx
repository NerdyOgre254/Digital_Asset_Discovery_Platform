import { useState } from "react";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./screens/login";
/*screens to be added

import Register from "./screens/register";
import Dashboard from "./screens/dashboard";
import Settings from "./screens/settings";
*/

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
