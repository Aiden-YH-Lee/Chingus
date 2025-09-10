import React, { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardFooter, Image, Input, Button, Chip } from "@nextui-org/react";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from "@nextui-org/react";
import axios from 'axios';
import config from '../config.json';
import { useParams } from 'react-router-dom';
import { RotateCcw } from 'react-feather';

function Profile() {


  const [actorInput, setActorInput] = useState('');
  const [emailID, setEmailID] = useState('');
  const [password, setPassword] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [profile, setProfile] = useState([]);
  const [recHash, setRecHash] = useState([]);
  const hasFetchedHashtags = useRef(false);
  const [actors, setActors] = useState([]);

  const username = localStorage.getItem("username")

  console.log(username);

  const fetchProfileAndHashtags = async () => {
    console.log(`Making GET request to: ${config.serverRootURL}/${username}/getProfile`);

    try {
      // Fetching profile data
      const profileResponse = await axios.get(`${config.serverRootURL}/${username}/getProfile`);
      setProfile(profileResponse.data.profile);
      console.log('Profile data:', profileResponse.data.profile);

      // Check if profile has hashtags before making the second request
      if (profileResponse.data.profile.hashtags) {
        console.log("Making GET request to: ${config.serverRootURL}/${username}/getHashtags");
        console.log(profileResponse.data.profile.hashtags);
        const hashtagsResponse = await axios.get(`${config.serverRootURL}/${username}/getHashtags`, {
          params:
            { text: profileResponse.data.profile.hashtags }
        });
        setRecHash(hashtagsResponse.data.results);
        console.log('Hashtag recommendations:', hashtagsResponse.data.results);
      } else {
        console.log("No hashtags available to fetch recommendations.");
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const getActors = async () => {
    try {
      const response = await axios.get(`${config.serverRootURL}/${username}/getSimilarActors`);
      console.log('Actors:', response.data);
      setActors(response.data);
    } catch (error) {
      console.error('Error fetching actors:', error);
    }

  }




  useEffect(() => {
    fetchProfileAndHashtags();
    getActors();
  }, []); // Runs only on component mount




  function handleActorInput(e) {
    e.preventDefault();
    //axios PUT request
    // axios.put()

  }

  function handleEmailID(e) {
    e.preventDefault();
    //axios PUT request
    axios.put(`${config.serverRootURL}/${username}/updateEmailID`, { emailID })
      .then(response => {
        alert('EmailID updated successfully!');
        console.log(response.data);
        fetchProfileAndHashtags();
      })
      .catch(error => {
        alert('Failed to update EmailID: ' + error.response.data.error);
        console.error('Error:', error.response);
      });


    //reset Email ID
    setEmailID('');
  }

  function handlePassword(e) {
    e.preventDefault();
    //axios PUT request
    axios.put(`${config.serverRootURL}/${username}/updatePassword`, { password })
      .then(response => {
        alert('Password updated successfully!');
        console.log(response.data);
        fetchProfileAndHashtags();
      })
      .catch(error => {
        alert('Failed to update password: ' + error.response.data.error);
        console.error('Error:', error.response);
      });

    //reset Password
    setPassword('');

  }

  function handleHashtags(e) {

    e.preventDefault();
    axios.put(`${config.serverRootURL}/${username}/updateHashtags`, { hashtags })
      .then(response => {
        alert('Hashtags updated successfully!');
        console.log(response.data);
        fetchProfileAndHashtags();
        console.log(profile);
      })
      .catch(error => {
        alert('Failed to update hashtags: ' + error.response.data.error);
        console.error('Error:', error.response);
      });

    setHashtags('');

  }


  return (
    <div style={{ display: 'flex', gap: '20px' }} className="mt-5">
      <Card className="py-4 mx-10 max-w-[800px]">
        <CardHeader className="pb-0 pt-2 px-4 flex-col items-start">

          {profile && (<div>
            <h4 className="font-bold text-large ml-2">{profile.username}'s Profile</h4>
            <div className="ml-2">First Name: {profile.firstName} </div>
            <div className="ml-2">Last Name: {profile.lastName}</div>
            <div className="ml-2 mb-2">Email Address: {profile.email_address}</div>

            {profile.hashtags && profile.hashtags.split(',').map(h => <Chip variant="dot" className="ml-2">{h}</Chip>)}
          </div>)}
          <Table aria-label="Example static collection table" className="mt-5">
            <TableHeader>
              <TableColumn>Top 5 Most Similar Actors</TableColumn>
              <TableColumn>Name</TableColumn>
              <TableColumn>STATUS</TableColumn>
            </TableHeader>
            <TableBody>
              {actors.map((actor, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Image
                      src={actor.actorImage}
                      alt={`Actor ${index + 1}`}
                      width={100}
                      height={100}
                      objectFit="cover"
                      css={{ borderRadius: '50%' }}
                    />
                  </TableCell>
                  <TableCell>{actor.primaryName}</TableCell>
                  <TableCell>{/* Insert status or role information here if available */}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>


        </CardHeader>

      </Card>

      <Card className="py-4 mx-10 w-1/2">
        <CardHeader className="pb-0 pt-2 px-4 flex-col items-start">
          <h4 className="font-bold text-large">Update Profile</h4>
          <div className="flex w-full items-center space-x-2 mt-5">
            <Input size="sm" className="flex-grow" type="text" label="Actor"
              value={actorInput} onChange={(e) => setActorInput(e.target.value)} placeholder="Choose actor from Top 5 Actors" />
            <Button isIconOnly size="lg" radius="small" className="flex-none">
              <RotateCcw />
            </Button>
          </div>

          <div className="flex w-full items-center space-x-2 mt-5">
            <Input size="sm" className="flex-grow" type="email" label="Email"
              value={emailID} onChange={(e) => setEmailID(e.target.value)}
              placeholder="Update Email ID" />
            <Button isIconOnly size="lg" radius="small" className="flex-none" onClick={(e) => handleEmailID(e)}>
              <RotateCcw />
            </Button>
          </div>

          <div className="flex w-full items-center space-x-2 mt-5">
            <Input size="sm" className="flex-grow" type="password" label="Password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Update Password" />
            <Button isIconOnly size="lg" radius="small" className="flex-none" onClick={(e) => handlePassword(e)}>
              <RotateCcw />
            </Button>
          </div>

          <div className="flex w-full items-center space-x-2 mt-5">
            <Input size="sm" className="flex-grow" type="text" label="Hashtags [make sure to separate by ,]"
              value={hashtags} onChange={(e) => setHashtags(e.target.value)}
              placeholder="Update Hashtags" />
            <Button isIconOnly size="lg" radius="small" className="flex-none" onClick={(e) => handleHashtags(e)}>
              <RotateCcw />
            </Button>
          </div>


          <div className="text-sm ml-3 mt-2 mb-2">Recommended Hashtags</div>

          <div>
            {recHash.map((rec) => {
              return <Chip variant="dot" className="ml-2">{rec}</Chip>;
            })}
          </div>

        </CardHeader>
      </Card>

    </div>
  );
}

export default Profile;
