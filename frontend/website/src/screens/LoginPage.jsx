import { Button } from "@mantine/core";
import logo from "../assets/logo.jpg";

function LoginPage() {
  return (
    <>
      <body>
        <img src={logo}></img>
        <Button variant="filled" color="#afd7ad" autoContrast margin="10">
          Login
        </Button>
        <Button variant="filled" color="#afd7ad" autoContrast>
          Register
        </Button>
      </body>
    </>
  );
}

export default LoginPage;
