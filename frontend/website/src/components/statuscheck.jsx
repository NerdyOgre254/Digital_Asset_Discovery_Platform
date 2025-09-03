import { useState } from "react";

//sends network request to backend, creating 'promise' Object. On click, this function waits for the return result of the promise object
//await = promise object, allows waiting for other object (folding clothes while waiting for pot to boil)
const StatusCheck = async () => {
  const [isOnline, setIsOnline] = useState("offline");
  const backEndStatus = await fetch("/status")
    .then((Response) => Response.text())
    .then((status) => {
      setIsOnline(status);
    })
    .catch((error) => {
      console.error("Error fetching status: ", error);
    });
};

export default StatusCheck;
