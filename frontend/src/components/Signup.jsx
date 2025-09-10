import React, { useState } from 'react';
import { Card, CardHeader, CardBody, Input, Button } from '@nextui-org/react';
import axios from 'axios';
import config from '../config.json';
import { useNavigate } from 'react-router-dom';


function Signup() {
    const [loginName, setLoginName] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [affiliation, setAffiliation] = useState('');
    const [birthday, setBirthday] = useState('');
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [hashtags, setHashtags] = useState('');

    const navigate = useNavigate();


    const handleSignup = async (e) => {
        console.log("Form submission triggered");  // Add this line to confirm function call

        e.preventDefault();
        // Data to be sent to the backend
        const signupData = {
            loginName,
            firstName,    // Assuming these variables are gathered from your form inputs
            lastName,
            email,
            password,     // Ensure this is encrypted or handled securely by your backend
            profilePhoto, // This should be properly formatted, e.g., as FormData if it's a file
            affiliation,
            birthday,
            hashtags      // Make sure hashtags are an array or formatted as needed
        };

        const rootURL = config.serverRootURL;

        console.log("Submit signup data", signupData);

        try {
            const response = await axios.post(`${rootURL}/postSignup`, signupData);
            console.log('Signup successful:', response.data);
            // Here you can handle post-signup logic, like redirecting to a login page or displaying a success message

            if (profilePhoto) {

                try {

                    const formData = new FormData();
                    formData.append('image', profilePhoto);

                    axios.post(`${rootURL}/${loginName}/setProfilePicture`, formData, {
                        headers: {
                            "Content-Type": "multipart/form-data"
                        }
                    })

                    console.log('Profile picture uploaded successfully!');

                } catch (err) {
                    console.log(err.message);
                }

            };

            alert("Signup was successful!");
            navigate('/login');

        } catch (error) {
            console.error('Signup failed:', error.response ? error.response.data : error.message);
            // Handle errors, e.g., display error messages to the user
            alert("Signup failed.");

        }
    };

    const handlePhotoChange = (event) => {
        if (event.target.files.length > 0) {
            const file = event.target.files[0];
            setProfilePhoto(file);
        }
    };

    return (
        <div style={{ marginTop: "40px", marginLeft: "33%" }}>
            <Card isBlurred
                className="flex flex-col items-center justify-center border-none bg-background/60 dark:bg-default-100/50 max-w-[500px] text-center"
                shadow="sm">
                <CardHeader>
                    <p className="w-full text-xl font-bold">Sign Up</p>
                </CardHeader>
                <CardBody>
                    <form onSubmit={handleSignup} className="flex flex-col items-center gap-5 w-full">
                        <Input
                            isRequired
                            type="text"
                            label="Login Name"
                            className="w-full max-w-md"
                            radius="sm"
                            value={loginName}
                            onChange={(e) => setLoginName(e.target.value)}
                        />
                        <Input
                            isRequired
                            type="text"
                            label="First Name"
                            className="w-full max-w-md"
                            radius="sm"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                        />
                        <Input
                            isRequired
                            type="text"
                            label="Last Name"
                            className="w-full max-w-md"
                            radius="sm"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                        />
                        <Input
                            isRequired
                            type="email"
                            label="Email Address"
                            className="w-full max-w-md"
                            radius="sm"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                        <Input
                            isRequired
                            type="text"
                            label="Affiliation"
                            className="w-full max-w-md"
                            radius="sm"
                            value={affiliation}
                            onChange={(e) => setAffiliation(e.target.value)}
                        />
                        <Input
                            isRequired
                            type="date"
                            label="Birthday"
                            className="w-full max-w-md"
                            radius="sm"
                            value={birthday}
                            onChange={(e) => setBirthday(e.target.value)}
                        />
                        <input
                            type="file"
                            accept="image/*"
                            capture="user"
                            onChange={handlePhotoChange}
                            className="w-full max-w-md file:btn file:btn-block file:btn-gradient"
                        />
                        <Input
                            isRequired
                            type="text"
                            label="Hashtags"
                            className="w-full max-w-md"
                            radius="sm"
                            value={hashtags}
                            onChange={(e) => setHashtags(e.target.value)}
                        />
                        <Button type="submit" shadow color="gradient" fullWidth>Submit</Button>
                    </form>
                </CardBody>
            </Card>
        </div>
    );
}

export default Signup;