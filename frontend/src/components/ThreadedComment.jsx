import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardBody, Input, Button, DateInputField } from "@nextui-org/react";
import config from "../config.json";
import axios from 'axios';
const rootURL = config.serverRootURL;
const username = localStorage.getItem("username");


const buildCommentTree = (comments) => {
  // no comment has parent
  const rootComments = comments.filter(comment => !comments.some(k => k.id === comment.parentId))
  if(rootComments.length === comments.length){
    return comments
  }
  const notRootComments = comments.filter(comment => !rootComments.some(k => k.id === comment.id))
  const processed = buildCommentTree(notRootComments)
  return rootComments.map(comment => ({
    ...comment,
    thread: processed.filter(c => c.parentId === comment.id)
  }))
}

function Comment(props) {
  const comment = props.comment
  const thread = props.comment.thread
  const postID = props.comment.parentPostId
  const [commentInput, setCommentInput] = useState('');
  const handleCommentInput = async () => {
    try {
      const response = await axios.post(
        `${rootURL}/${username}/getFeed/${postID}/${props.comment.id}/createThreadedComment`,
        { content: commentInput },
        { withCredentials: true }
      );

      props.onChange?.()
      // Fetch comments again after adding a new comment
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  
    // Reset the comment input
    setCommentInput('');
  };

  return <div className="border-l-2 border-grey pl-2">
        <p><strong>{comment.username}</strong> : {comment.text}</p>
        <Input
          clearable
          bordered
          placeholder="Add a comment..."
          value={commentInput}
          onChange={(e) => setCommentInput(e.target.value)}
        />
        <button onClick={handleCommentInput} style={{ color: 'grey', textDecoration: 'underline' }}>
          <strong>Add reply</strong> to {comment.username}
        </button>

        <div className="pl-4">
        {thread?.map(c => <Comment key={c.id} comment={c} onChange={props.onChange} />)}
      </div>
  </div>
}

function ThreadedComment(props) {
  
    const rootURL = config.serverRootURL;
    const username = localStorage.getItem("username");
    const comments = props.comments

    const commentTree = useMemo(() => {
      return buildCommentTree(comments)
    }, [comments])

    console.log({commentTree})

    // const [commentInput, setCommentInput] = useState('');

    // const handleThreadedCommentInput = async () => {
    //     try {
    //         const response = await axios.post(
    //             `${rootURL}/${username}/getFeed/${postID}/${commentID}/createThreadedComment`,
    //             { content: commentInput },
    //             { withCredentials: true }
    //         );
    //         // Fetch threaded comments again after adding a new comment
    //         await fetchThreadedComments();
    //     } catch (error) {
    //         console.error('Error adding threaded comment:', error);
    //     }
    //     // Reset the comment input
    //     setCommentInput('');
    // };
    return (
        <div>
            {commentTree.map((comment) => (
                <Comment comment={comment} key={comment.id} onChange={props.onChange} />
            ))}
            {/* <div className="mt-4">
                <Input
                    bordered
                    placeholder="Add a threaded comment..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                />
                <Button auto onClick={handleThreadedCommentInput}>
                    Add Threaded Comment
                </Button>
            </div> */}
        </div>
    );
}

export default ThreadedComment;
