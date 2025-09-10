
import React, { useState, useEffect } from 'react';
import Post from './Post.jsx';
import CreatePost from './CreatePost.jsx';
import { Pagination, PaginationItem, PaginationCursor } from "@nextui-org/react";
import config from '../config.json'


// const POSTS = [
//     {

//     },
//     {

//     },
//     {

//     },
//     {

//     }

// ]

// const loadPosts = async () => new Promise((resolve, reject) => {
//     setTimeout(() => {
//         resolve(POSTS)
//     }, 2000)
// })

function ActivityFeed(props) {

    const rootURL = config.serverRootURL;

    const [posts, setPosts] = useState([]);

    const username = localStorage.getItem("username")

    const fetchPosts = async () => {
        const response = await fetch(`${rootURL}/${username}/getFeed`, {
            credentials: "include"
        });
        const data = await response.json();
        const formattedData = data.results.map(d => ({
            ...d,
            created_at: new Date(d.created_at)
        }))
        const sorted = formattedData.sort((a, b) => b.created_at - a.created_at)
        setPosts(sorted); // Set fetched posts into state
    };

    useEffect(() => {
        fetchPosts();
        const intervalId = setInterval(fetchPosts, 3600000);
        return () => clearInterval(intervalId);
    }, [])


    //TODO: use useEffect with setInterval to update the feeds every 
    // useEffect(() => {

    // }, [])


    return (
        <div>
            <CreatePost onCreate={() => fetchPosts()} />

            {/* Make this into a map of Posts*/}
            {posts.map(post => (
                <Post
                    key={post.post_id}
                    postID={post.post_id}

                    username={post.username}
                    text={post.content}
                    url={post.image_url}
                    hashtags={[]}  // If you have hashtags to pass
                    likes={post}
                />
            ))}

            <Pagination total={10} initialPage={1} className="flex justify-center mt-10" />

        </div>
    );
}

export default ActivityFeed;