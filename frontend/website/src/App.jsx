import { useState } from "react";
import "./App.css";

function App() {
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [isOnline, setIsOnline] = useState("offline");

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log({ userName }, { userPassword });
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

    /*Response = await backEndStatus.json();*/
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
        <input type="submit" />
      </form>
    </div>
  );
}

export default App;
