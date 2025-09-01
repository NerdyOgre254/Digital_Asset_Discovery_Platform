import { useState } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";

const Login = (props) => {
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [isOnline, setIsOnline] = useState("offline");
  const [isAuth, setAuth] = useState(false);
  let navigate = useNavigate();

  const handleChange = (value) => {
    setAuth(value);
  };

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

  //sends network request to backend, creating 'promise' Object. On click, this function waits for the return result of the promise object
  //await = promise object, allows waiting for other object (folding clothes while waiting for pot to boil)
  const handleClick = async () => {
    const backEndStatus = await fetch("/status")
      .then((Response) => Response.text())
      .then((status) => {
        setIsOnline(status);
      })
      .catch((error) => {
        console.error("Error fetching status:", error);
      });
  };

  return (
    <div>
      <button onClick={handleClick}>Status Check</button>
      <p>Status: {isOnline}</p>
      <form onSubmit={handleSubmit}>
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
          onChange={(e) => setUserPassword(e.target.value)}
        />
        <input type="submit" onClick={handleSubmit} />
      </form>
    </div>
  );
};

export default Login;
