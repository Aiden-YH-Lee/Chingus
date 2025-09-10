import React, { useState } from 'react';
import { Card, CardBody, Input, Button, Spinner } from '@nextui-org/react';
import { Search } from 'react-feather';
import Post from './Postt';
import Person from './Person';
import axios from 'axios';
import config from '../config.json';

function Searches(props) {
  const rootURL = config.serverRootURL;
  const [personInput, setPersonInput] = useState('');
  const [postInput, setPostInput] = useState('');
  const [personSearchResults, setPersonSearchResults] = useState([]);
  const [postSearchResults, setPostSearchResults] = useState([]);
  const [isPersonRecommendation, setIsPersonRecommendation] = useState(false);
  const [isPostRecommendation, setIsPostRecommendation] = useState(false);
  const [isPersonSearchLoading, setIsPersonSearchLoading] = useState(false);
  const [isPostSearchLoading, setIsPostSearchLoading] = useState(false);

  const handlePersonSearch = async (e) => {
    e.preventDefault();
    setIsPersonSearchLoading(true);
    try {
      const response = await axios.post(`${rootURL}/personSearch`, { text: personInput });
      console.log('Person Search successful:', response.data);
      setPersonSearchResults(response.data.results);
      setIsPersonRecommendation(response.data.isRecommendation);
    } catch (error) {
      console.error('Person Search failed:', error.response ? error.response.data : error.message);
      alert('Person Search Failed');
    }
    setPersonInput('');
    setIsPersonSearchLoading(false);
  };

  const handlePostSearch = async (e) => {
    e.preventDefault();
    setIsPostSearchLoading(true);
    try {
      const response = await axios.post(`${rootURL}/postSearch`, { text: postInput });
      console.log('Post Search successful:', response.data);
      setPostSearchResults(response.data.results);
      setIsPostRecommendation(response.data.isRecommendation);
    } catch (error) {
      console.error('Post Search failed:', error.response ? error.response.data : error.message);
      alert('Post Search Failed');
    }
    setPostInput('');
    setIsPostSearchLoading(false);
  };

  return (
    <div className="flex space-x-4 m-5">
      {/* Person Search and Results */}
      <div className="w-1/2">
        <Card>
          <CardBody>
            <form className="flex items-center" onSubmit={handlePersonSearch}>
              <Input
                type="text"
                label="Person"
                placeholder="Search for a person"
                value={personInput}
                onChange={(e) => setPersonInput(e.target.value)}
              />
              <Button isIconOnly type="submit" className="ml-2" disabled={isPersonSearchLoading}>
                {isPersonSearchLoading ? <Spinner /> : <Search />}
              </Button>
            </form>
          </CardBody>
        </Card>
        <div className="mt-4 space-y-4">
          {isPersonSearchLoading ? (
            <p>Loading person search...</p>
          ) : personSearchResults.length > 0 ? (
            <>
              <h2 className="text-xl font-bold">
                {isPersonRecommendation ? 'Person Recommendations' : 'Person Search Results'}
              </h2>
              {isPersonRecommendation && (
                <p>No search results found. How about these recommendations?</p>
              )}
              {personSearchResults.map((person) => (
                <Person
                  key={person.userID}
                  firstName={person.firstName}
                  lastName={person.lastName}
                  email={person.email}
                  password={person.password}
                  affiliation={person.affiliation}
                  birthday={person.birthday}
                  profilePhoto={person.profilePhoto}
                  hashtags={person.hashtags}
                />
              ))}
            </>
          ) : (
            <p>Person Search Assistant: Waiting for user input...</p>
          )}
        </div>
      </div>

      {/* Post Search and Results */}
      <div className="w-1/2">
        <Card>
          <CardBody>
            <form className="flex items-center" onSubmit={handlePostSearch}>
              <Input
                type="text"
                label="Post"
                placeholder="Search for a post"
                value={postInput}
                onChange={(e) => setPostInput(e.target.value)}
              />
              <Button isIconOnly type="submit" className="ml-2" disabled={isPostSearchLoading}>
                {isPostSearchLoading ? <Spinner /> : <Search />}
              </Button>
            </form>
          </CardBody>
        </Card>
        <div className="mt-4 space-y-4">
          {isPostSearchLoading ? (
            <p>Loading post search...</p>
          ) : postSearchResults.length > 0 ? (
            <>
              <h2 className="text-xl font-bold">
                {isPostRecommendation ? 'Post Recommendations' : 'Post Search Results'}
              </h2>
              {isPostRecommendation && (
                <p>No search results found. How about these recommendations?</p>
              )}
              {postSearchResults.map((post) => (
                <Post
                  key={post.postID}
                  text={post.post}
                  url={post.image_url}
                  hashtags={post.hashtags}
                  comments={post.comments}
                />
              ))}
            </>
          ) : (
            <p>Post Search Assistant: Waiting for user input...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Searches;