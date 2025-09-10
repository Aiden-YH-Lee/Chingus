import React, { useState, useEffect } from 'react';
import { Button } from '@nextui-org/react';
import { Heart } from 'react-feather';
import axios from 'axios';
import config from "../config.json"


const LikeButton = (props) => {
  const [liked, setLiked] = useState(props.liked);
  const username = localStorage.getItem("username");

  const rootURL = config.serverRootURL;

  useEffect(() => {
    setLiked(props.liked);
  }, [props.liked]);

  /**
   * 
  app.post("/:username/likePost/:postID", routes.add_like);
  app.post("/:username/unlikePost/:postID", routes.remove_like);
   */
  const handleClick = async () => {

    try {
      if (!liked) {
        // Send a POST request to like the post
        await axios.post(`${rootURL}/${username}/likePost/${props.postID}`);
        setLiked(true);
      } else {
        // Send a POST request to unlike the post
        await axios.post(`${rootURL}/${username}/unlikePost/${props.postID}`);
        setLiked(false);
      }
      props.onChange?.()
    } catch (error) {
      console.log(error);
      alert("An error occurred. Please try again later.");
    }
  };

  return (
    <Button
      isIconOnly
      color="danger"
      variant={liked ? "solid" : ""}
      onClick={handleClick}
    >
      <Heart />
    </Button>
  );
};

export default LikeButton;