import React, { useState } from 'react';
import { Input, Button, Card, CardHeader, CardBody, Divider } from '@nextui-org/react';
import axios from 'axios';
import config from '../config.json';
import { useNavigate } from 'react-router-dom';

function Login(props) {

    const navigate = useNavigate();
    const rootURL = config.serverRootURL;

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');


    const handleLogin = async (e) => {
        e.preventDefault(); // Prevent form from submitting traditionally
        const loginData = {
            username,
            password,
        };
        // Making the POST request to the backend
        try {
            const response = await fetch(`${rootURL}/login`, {
                method: "POST",
                body: JSON.stringify(loginData),
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include"
            });
            if(!response.ok) throw new Error("Login failed")
            const data = await response.json();
            console.log('Login successful:', response, data);
            alert('Login successful!');
            console.log(data);
            localStorage.setItem('username', data.username);
            console.log(localStorage.getItem('username'));
            // navigate to the feed
            navigate(`/${data.username}/feed`);

        } catch (error) {
            console.error('Login failed:', error);
            alert('Login failed! Please check your credentials.');
        }

    };

    return (
        <div style={{ marginTop: "200px", marginLeft: "33%" }}>
            <Card isBlurred
                className="flex flex-col items-center justify-center border-none bg-background/60 dark:bg-default-100/50 max-w-[500px] text-center"
                shadow="sm">
                <CardHeader>
                    <p className="w-full text-xl font-bold">Login</p>
                </CardHeader>
                <CardBody>
                    <form onSubmit={handleLogin} className="flex flex-col items-center gap-5 w-full">
                        <Input
                            isRequired
                            type="username"
                            label="Login Name"
                            className="w-full max-w-md"
                            radius="sm"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <Input
                            isRequired
                            type="password"
                            label="Password"
                            className="w-full max-w-md"
                            radius="sm"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <Button type="submit" shadow color="gradient" fullWidth>Submit</Button>
                    </form>
                </CardBody>
            </Card>
        </div>
    );
}

export default Login;
