import { useState, useEffect } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import logo from "../assets/logo-new.png";

const Login = ({ atLogin }) => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      //get user subimssion and turn into request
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
      //get the response
      const response = await fetch("/auth/login", options);
      const data = await response.json();
      if (data.success) {
        //add a cookie, and lift state with callback handler
        document.cookie = "auth=" + data.token;
        atLogin(true);
      } else {
        console.log("error");
      }
    } catch (e) {
      setError(e.message);
    }
  };
  //return UI
  return (
    <>
      <img className="Logo" src={logo} alt="Logo" />;
      <div className="LoginForm">
        <form onSubmit={handleLogin}>
          <label>Username:</label>
          <input
            type="text"
            required
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
          <br />
          <label>Password:</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <br />
          <input type="submit" value="Log In" onClick={handleLogin} />
        </form>
      </div>
    </>
  );
};

export default Login;
