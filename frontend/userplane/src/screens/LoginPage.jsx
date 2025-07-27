import { Button } from "@mantine/core";

function LoginPage(props) {
    return (
        <>
        <body>
        <img src="frontend\userplane\src\assets\logo.jpg"></img>
        <Button variant="filled" color="#afd7ad" autoContrast margin="10">Login</Button>
        <Button variant="filled" color="#afd7ad" autoContrast>Register</Button>
        </body>
        </>
    );
}

export default LoginPage;