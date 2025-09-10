import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody, Image, Chip, Input, Button } from "@nextui-org/react";
import LikeButton from './LikeButton';
import config from "../config.json";
import axios from 'axios';
import ThreadedComment from './ThreadedComment'; // Import the ThreadedComment component

function Post(props) {
  const rootURL = config.serverRootURL;
  const username = localStorage.getItem("username");
  const [likes, setLikes] = useState([]);
  const postID = props.postID;

  const [commentInput, setCommentInput] = useState('');
  const [postComments, setPostComments] = useState([]);

  const refreshLikes = async () => {
    const res = await fetch(`${rootURL}/${username}/likes/${postID}`);
    const data = await res.json();
    setLikes(data);
    console.log(likes);
  }

  const fetchComments = async () => {
    try {
      const response = await axios.get(`${rootURL}/${username}/getFeed/${postID}/getComment`, {
        withCredentials: true
      });
      setPostComments([...response.data.results]);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  }
  
  useEffect(() => {
    refreshLikes();
    fetchComments();
  }, []);

  const handleCommentInput = async () => {
    try {
      const response = await axios.post(
        `${rootURL}/${username}/getFeed/${postID}/createComment`,
        { content: commentInput },
        { withCredentials: true }
      );
  
      // Fetch comments again after adding a new comment
      await fetchComments();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  
    // Reset the comment input
    setCommentInput('');
  };

  const userLiked = likes?.some(u => u.username === username) ?? false;

  return (
    <Card className="py-4 max-w-[700px] mx-auto text-center">
      <CardHeader className="pb-0 pt-2 px-5 flex-col items-start">
        <h4 className="w-full font-bold text-large">{props.text}</h4>
      </CardHeader>
      <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
        <Image alt="Card background" src={props.url} className="self-center object-cover" />
        <div className="mt-4 flex flex-wrap">
          {props.hashtags.map((tag, index) => (
            <Chip key={index} className="mr-2 mb-2">
              {tag}
            </Chip>
          ))}
        </div>
        <div className="w-full flex items-center space-x-2 mt-2">
          <LikeButton liked={userLiked} postID={props.postID} username={props.username} onChange={refreshLikes} />
          <div>{likes?.length ?? 0} Like{(likes?.length ?? 0) > 1 ? "s" : ""}</div>
        </div>
      </CardBody>
      <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
        <div className="w-full flex items-center space-x-2 mt-2">
          <Input
            clearable
            bordered
            placeholder="Add a comment..."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <Button auto onClick={handleCommentInput}>
            Add Comment
          </Button>
        </div>
      </CardBody>
      <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
        <div className="w-full flex flex-col items-start mt-5 ml-2">
        <ThreadedComment comments={postComments} onChange={() => fetchComments()}/>
        </div>
      </CardBody>
    </Card>
  );
}

export default Post;



// import React, { useState, useEffect } from 'react';
// import { Card, CardHeader, CardBody, Image, Chip, CardFooter, Input, Button } from "@nextui-org/react";
// import LikeButton from './LikeButton';
// import config from "../config.json"



// import axios from 'axios';


// function Post(props) {
//   const rootURL = config.serverRootURL;
//   const username = localStorage.getItem("username");
//   const [likes, setLikes] = useState([]);
//   const postID = props.postID;

//   const [commentInput, setCommentInput] = useState('');

//   const [postComments, setPostComments] = useState([]);

//   const refreshLikes = async () => {
//     const res = await fetch(`${rootURL}/${username}/likes/${postID}`)
//     const data = await res.json();
//     setLikes(data);
//   }

//   const fetchComments = async () => {
//     try {
//       const response = await axios.get(`${rootURL}/${username}/getFeed/${postID}/getComment`, {
//         withCredentials: true
//       });
//       setPostComments([...response.data.results]); 
//     } catch (error) {
//       console.error('Error fetching comment:', error);
//     }
//   }
  
//   useEffect(() => {
//     refreshLikes();
//   }, []);

//   //fetchThreadedComments
//   const fetchThreadedComments = async () => {
//     //todo

//   }

  


//   useEffect(() => {
//     fetchComments();
//   }, [postComments]);

//   const handleCommentInput = async () => {
//     try {
//       const response = await axios.post(
//         `${rootURL}/${username}/getFeed/${postID}/createComment`,
//         { content: commentInput },
//         { withCredentials: true }
//       );
  
//       // Fetch comments again after adding a new comment
//       await fetchComments();
//     } catch (error) {
//       console.error('Error adding comment:', error);
//     }
  
//     // Reset the comment input
//     setCommentInput('');
//   };
  

//   const userLiked = likes?.some(u => u.username === username) ?? false;
//   console.log({ userLiked });


  

//   return (
//     <Card className="py-4 max-w-[700px] mx-auto text-center">

//       <CardHeader className="pb-0 pt-2 px-5 flex-col items-start">

      
//         <h4 className="w-full font-bold text-large">{props.text}</h4>
//       </CardHeader>
//       <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
//         <Image alt="Card background" src={props.url} className="self-center object-cover" />
        
        
//         <div className="mt-4 flex flex-wrap">
        
//           {props.hashtags.map((tag, index) => (

//             <Chip key={index} className="mr-2 mb-2">
//               {tag}
//             </Chip>
//           ))}
//         </div>
//         <div className="w-full flex items-center space-x-2 mt-2">
//           <LikeButton liked={userLiked} postID={props.postID} username={props.username} onChange={() => {
//             refreshLikes();
//           }} />
//           <div>{likes?.length ?? 0} Like{(likes?.length ?? 0) > 1 ? "s" : ""}</div>
//           <Input
//             clearable
//             bordered
//             placeholder="Add a comment..."
//             onChange={(e) => setCommentInput(e.target.value)}
//           />
//           <Button auto onClick={handleCommentInput}>
//             Add
//           </Button>
//         </div>
//         <div className="w-full flex flex-col items-start mt-5 ml-2">
//           {postComments.map((comment, index) => (
//             <div key={index} className="flex flex-row space-x-5">
//               <h3 className="font-bold">{comment.username}</h3>
//               <h3>{comment.text}</h3>
//             </div>
//           ))}
//         </div>
//       </CardBody>
//     </Card>
//   );
// }

// export default Post;
