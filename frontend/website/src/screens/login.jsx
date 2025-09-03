import { useState, useEffect } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ atLogin }) => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  let navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      //get user subimssion, cram into request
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
        document.cookie = "auth=" + data.token;
        console.log("here");
        atLogin(true);
      } else {
        console.log("error");
      }
      console.log(data);
    } catch (e) {
      setError(e.message);
    }
  };
  //return UI
  return (
    <div>
      <form onSubmit={handleLogin}>
        <label>Username:</label>
        <input
          type="text"
          required
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
        <label>Password:</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input type="submit" onClick={handleLogin} />
      </form>
    </div>
  );
};

export default Login;

//code timeout section
/*
const handleSubmit = async (event) => {
    event.preventDefault();
    console.log({ userName }, { userPassword });

    const params = new URLSearchParams();
    params.append("username", userName);
    params.append("password", userPassword);
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    };
    await fetch("/auth/login", options)
      .then((response) => response.json())
      .then((data) => {
        if (data.token) {
        }
      })
      .catch((error) => console.error("Error:", error));
  };

*/

/* more code timeout

useEffect(() => {
    async function loginFetch() {
      try {
        const params = new URLSearchParams();
        params.append("username", userName);
        params.append("password", userPassword);
        const options = {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: params.toString(),
        };
        const response = await fetch("/auth/login", options)
          .then((response) => response.json())
          .then((data) => {
            if (data.token) {
              setAuth(true);
              navigate("/dashboard");
            }
          });
      } catch (error) {
        console.log("Error: ", error);
      }
    }
    loginFetch();
  }, []);

  */

/* even more code timeout jesus fucking christ

    const [userName, setUserName] = useState("");
  const [userPassword, setPassword] = useState("");
  let navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const params = new URLSearchParams();
      params.append("username", userName);
      params.append("password", userPassword);
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      };
      const data = await fetch("/auth/login", options);
      console.log(data.token.value);
    } catch (error) {
      setError(error.message);
    }
  };
  return (
    <div>
      <form onSubmit={handleLogin}>
        <label>Username:</label>
        <input
          type="text"
          required
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
        <label>Password:</label>
        <input
          type="password"
          required
          value={userPassword}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input type="submit" onClick={handleLogin} />
      </form>
    </div>
  );*/
