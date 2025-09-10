const dbsingleton = require("../../models/db_access.js");
const config = require("../../config.json"); // Load configuration
const bcrypt = require("bcrypt");
const helper = require("../routes/route_helper.js");
const AWS = require("aws-sdk");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
//const { ChromaClient } = require("chromadb");
const fs = require('fs');
const util = require('util');
const stream = require('stream');
const finished = util.promisify(stream.finished);


//const {
//  findTopKMatches,
//  initializeFaceModels,
//} = require('../../basic-face-match/app.js'); // Ensure the path is correct

//ssh -i ~/.ssh/tunnel.pem -4 -L 3306:nets-chingus.cyk5y0em3a09.us-east-1.rds.amazonaws.com:3306 ubuntu@ec2-35-153-170-79.compute-1.amazonaws.com
// sudo apt install mysql-client-core-8.0
// mysql --host=nets-chingus.cyk5y0em3a09.us-east-1.rds.amazonaws.com --user=admin --password=netschingus2120!

const upload = multer({ storage: multer.memoryStorage() });

const S3_POST_BUCKET_NAME = "post-images-upenn-nets2120-2024sp-netschingus";
const S3_PROFILE_BUCKET_NAME = "profile-images-upenn-nets2120-2024sp-netschingus";



AWS.config.update({ region: "us-east-1" });

const s3 = new AWS.S3({
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AUTH_TOKEN,
  },
});

// const openai = new OpenAI(process.env.OPENAI_API_KEY);

// // Database connection setup
const db = dbsingleton;

const PORT = config.serverPort;

// var vectorStore = null;

var getHelloWorld = function (req, res) {
  res.status(200).send({ message: "Hello, world!" });
};

var postSignup = async function (req, res) {
  const {
    loginName,
    firstName,
    lastName,
    email,
    password,
    profilePhoto,
    affiliation,
    birthday,
    hashtags,
  } = req.body;

  if (
    !loginName ||
    !email ||
    !password ||
    !firstName ||
    !lastName ||
    !affiliation ||
    !birthday
  ) {
    return res.status(400).json({
      error: "One or more of the required fields were empty, please try again.",
    });
  }

  const email_address = email;
  const username = loginName;

  try {
    const queryResult = await db.send_sql(
      `SELECT username FROM users WHERE username = '${username}'`
    );
    if (queryResult.length != 0) {
      return res.status(409).json({
        error:
          "An account with this username already exists, please try again.",
      });
    }
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }

  try {
    // Insert user data into the database
    helper.encryptPassword(password, async (err, result) => {
      if (err) {
        console.log(err);
      }

      try {
        await db.insert_items(
          `INSERT INTO users (username, lastName, firstName, hashed_password, email_address, birthday, affiliation, hashtags) VALUES ('${username}', '${lastName}', '${firstName}', '${result}', '${email_address}', '${birthday}', '${affiliation}', '${hashtags}')`
        );

        // Get the user ID of the newly inserted user
        const userResult = await db.send_sql(
          `SELECT user_id FROM users WHERE username = '${username}'`
        );
        const user_id = userResult[0].user_id;

        //populate friends table with this user_id <-> user_id
        await db.send_sql(
          `INSERT INTO friends (id1, id2) VALUES ('${user_id}', '${user_id}')`
        );

        // Split the hashtags string into an array and insert each hashtag into the hashtags table
        const hashtagsArray = hashtags.split(",");
        for (const tag of hashtagsArray) {
          //put hashtags into hashtags table
          await db.send_sql(
            `INSERT INTO hashtags (text)
            SELECT '${tag.trim()}'
            WHERE NOT EXISTS (
                SELECT 1 FROM hashtags WHERE text = '${tag.trim()}'
            );
            `
          );
          // put hashtag and user into hashtag_user table
          await db.send_sql(
            `INSERT INTO hashtag_user (hashtag_id, user_id)
            SELECT (SELECT hashtag_id FROM hashtags WHERE text = '${tag.trim()}'), ${user_id}
            WHERE NOT EXISTS (
                SELECT 1 FROM hashtag_user 
                WHERE hashtag_id = (SELECT hashtag_id FROM hashtags WHERE text = '${tag.trim()}')
                AND user_id = ${user_id}
            );
            `
          );
        }

        return res.status(200).json({ username: username });
      } catch (e) {
        console.log(e.message);
        return res.status(500).json({ error: "Error querying database." });
      }
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding user." });
  }
};

// // POST /login
var postLogin = async function (req, res) {
  // TODO: check username and password and login
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      error:
        "One or more of the fields you entered was empty, please try again.",
    });
  }

  if (!helper.isOK(username) || !helper.isOK(password)) {
    return res.status(400).json({ error: "Input is invalid." });
  }

  try {
    const queryResult = await db.send_sql(
      `SELECT * FROM users WHERE username = '${username}'`
    );
    if (queryResult.length == 0) {
      return res
        .status(401)
        .json({ error: "Username and/or password are invalid." });
    }

    bcrypt.compare(password, queryResult[0].hashed_password, async (err, result) => {
      if (err) {
        console.log(err);
      }
      if (result == false) {
        return res.status(401).json({ error: "Username and/or password are invalid." });
      } else {
        req.session.user_id = queryResult[0].user_id;
        req.session.username = queryResult[0].username;
        req.session.save();

        // Update the user's online status to true
        await db.send_sql(`UPDATE users SET online_status = true WHERE user_id = ${queryResult[0].user_id}`);

        res.status(200).json({ username: username });
      }
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// POST /logout
var postLogout = async function (req, res) {
  const userId = req.session.user_id; // Get the user_id from the session

  if (userId) {
    // Update the user's online status to false
    await db.send_sql(`UPDATE users SET online_status = false WHERE user_id = ${userId}`);
  }

  req.session.destroy((err) => {
    if (err) {
      console.log(err);
    }
    res.status(200).json({ message: "You were successfully logged out." });
  });
};

// GET /friends
var getFriends = async function (req, res) {
  const username = req.params.username;

  try {
    const result = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${username}'`
    );

    const curr_user_id = result[0].user_id;

    if (result.length === 0 || result[0].user_id !== req.session.user_id) {
      return res.status(403).json({ error: "Not logged in." });
    }

    const query = `SELECT DISTINCT * FROM friends 
    JOIN users u ON (u.user_id = friends.id1 OR u.user_id = friends.id2)
    WHERE (friends.id1 = ${curr_user_id} OR friends.id2 = ${curr_user_id})
    AND u.user_id != ${curr_user_id}`;

    const queryResult = await db.send_sql(query);

    const response = {
      results: queryResult.map((row) => ({
        key: row.user_id,
        //         name: "Chingu1",
        //         role: "CEO",
        //         status: "Logged in"
        name: row.username,
        role: "E",
        status: "logged in",
      })),
    };

    return res.status(200).json(response);
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// POST /:username/friends/addFriend/:friendName
var addFriend = async function (req, res) {
  const currentUserID = req.params.user_id;
  const friendUsername = req.params.friendName;

  console.log(friendUsername);

  try {
    const friendResult = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${friendUsername}';`
    );

    console.log(friendResult);

    if (friendResult.length === 0) {
      return res.status(404).json({ error: "Friend not found." });
    }

    const friendID = friendResult[0].user_id;

    await db.send_sql(
      `INSERT INTO friends (id1, id2) VALUES (${currentUserID}, ${friendID});`
    );

    return res.status(200).json({ message: "Friend added successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding friend." });
  }
};

// DELETE /:username/friends/removeFriend/:friendName
var removeFriend = async function (req, res) {
  const currentUserID = req.session.user_id;
  const friendName = req.params.friendName; // Use req.params to get friendID from the URL path

  try {
    await db.send_sql(
      `DELETE FROM friends WHERE (id1 = ${currentUserID} AND id2 = (SELECT user_id FROM users WHERE username = "${friendName}")) OR (id1 = (SELECT user_id FROM users WHERE username = "${friendName}") AND id2 = ${currentUserID});`
    );

    return res.status(200).json({ message: "Friend removed successfully." });
  } catch (error) {
    return res.status(500).json({ error: "Error removing friend." });
  }
};

// // GET /recommendations
// var getFriendRecs = async function (req, res) {

//     // TODO: get all friend recommendations of current user
//     if (!req.session.user_id) {
//         return res.status(403).json({ error: 'Not logged in.' });
//     }

//     const username = req.params.username;

//     try {
//         const result = await db.send_sql(`SELECT user_id FROM users WHERE username = '${username}'`);

//         if (result.length === 0 || result[0].user_id !== req.session.user_id) {
//             return res.status(403).json({ error: 'Not logged in.' });
//         }

//         const queryResult = await db.send_sql(`SELECT DISTINCT nconst, primaryName FROM users JOIN recommendations ON users.linked_nconst = recommendations.person JOIN names ON recommendations.recommendation = names.nconst WHERE users.username = '${username}'`);

//         const response = {
//             results: queryResult.map(row => ({
//                 recommendation: row.nconst,
//                 primaryName: row.primaryName
//             }))
//         };

//         return res.status(200).json(response);

//     } catch (e) {
//         console.log(e.message);
//         return res.status(500).json({ error: 'Error querying database.' });
//     }

// }



// // POST /createPost
var createPost = async function (req, res) {
  // TODO: add to posts table

  const file = req.file;
  const text = req.body.content;
  const hashtags = req.body.hashtags;
  const username = req.params.username;


  console.log(hashtags);

  if (!file) {
    return res.status(400).json({ error: "Please upload an image." });
  }

  const fileKey = `${req.session.user_id}/${uuidv4()}_${file.originalname}`;

  const params = {
    Bucket: S3_POST_BUCKET_NAME,
    Key: fileKey,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  try {

    const user_id = await db.send_sql(`SELECT user_id FROM users WHERE username = '${username}';`);

    console.log(user_id);

    await s3.upload(params).promise();
    res.status(200).send("File uploaded to S3 successfully!");

    const imageURL = `https://${S3_POST_BUCKET_NAME}.s3.us-east-1.amazonaws.com/${fileKey}`;

    try {
      const dbres = await db.send_sql(
        `INSERT INTO posts(user_id, content, image_url, hashtags) VALUES ("${user_id[0].user_id}", "${text}", "${imageURL}", "${hashtags}")`
      );
      //const post_id = ?

      const post_id = dbres.insertId;

      const hashtagsArray = hashtags.split(",");
      for (const tag of hashtagsArray) {
        //put hashtags into hashtags table
        await db.send_sql(
          `INSERT INTO hashtags (text)
          SELECT '${tag.trim()}'
          WHERE NOT EXISTS (
              SELECT 1 FROM hashtags WHERE text = '${tag.trim()}'
          );
          `
        );
        // put hashtag and user into hashtag_post table
        await db.send_sql(
          `INSERT INTO hashtag_post (hashtag_id, post_id)
          SELECT (SELECT hashtag_id FROM hashtags WHERE text = '${tag.trim()}'), ${post_id}
          WHERE NOT EXISTS (
              SELECT 1 FROM hashtag_post 
              WHERE hashtag_id = (SELECT hashtag_id FROM hashtags WHERE text = '${tag.trim()}')
              AND post_id = ${post_id}
          );
          `
        );
      }
    } catch (e) {
      console.log(e.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Error uploading file to S3");
  }
};

// GET /:username/feed/{postId}/getComment
var getComment = async function (req, res) {
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const currentUserID = req.session.user_id;
  const postId = req.params.postId;

  try {
    // Check if the post exists
    const postResult = await db.send_sql(
      `SELECT * FROM posts WHERE post_id = ${postId}`
    );

    if (postResult.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    // Insert the comment into the database

    const result = await db.send_sql(
      `SELECT comments.*, users.username 
      FROM comments 
      JOIN users ON users.user_id = comments.author_id 
      WHERE parent_post_id = ${postId};`
    );

    return res.status(200).json({
      results: result.map((row) => ({
        id: row.comment_id,
        userId: row.author_id,
        parentPostId: row.parent_post_ID,
        username: row.username,
        parentId: row.parent_comment_ID,
        text: row.text,
      })),
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error getting comment." });
  }
};

// GET /:username/feed/{postId}/{commentId}/getThreadedComment
var getThreadedComment = async function (req, res) {
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const currentUserID = req.session.user_id;
  const postId = req.params.postId;
  const commentId = req.params.commentId;

  try {
    // Check if the post exists
    const postResult = await db.send_sql(
      `SELECT * FROM posts WHERE post_id = ${postId}`
    );

    if (postResult.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    const commentResult = await db.send_sql(
      `SELECT * FROM comments WHERE comment_id = ${commentId}`
    );

    if (postResult.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    if (commentResult.length === 0) {
      return res.status(200).json({ results: [] });
    }

    // Insert the comment into the database

    const result = await db.send_sql(
      `SELECT comments.*, users.username 
      FROM comments 
      JOIN users ON users.user_id = comments.author_id 
      WHERE parent_comment_id = ${commentId};
      `
    );

    return res.status(200).json({
      results: result.map((row) => ({
        id: row.comment_id,
        userId: row.author_id,
        parentPostId: row.parent_post_ID,
        username: row.username,
        parentId: row.parent_comment_ID,
        text: row.text,
      })),
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error getting comment." });
  }
};
// POST /:username/feed/{postId}/createComment

var createComment = async function (req, res) {
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const currentUserID = req.session.user_id;
  const postId = req.params.postId;
  const content = req.body.content;

  try {
    // Check if the post exists
    const postResult = await db.send_sql(
      `SELECT * FROM posts WHERE post_id = ${postId}`
    );

    if (postResult.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    // Insert the comment into the database
    await db.send_sql(
      `INSERT INTO comments (author_id, parent_post_id, text)
      VALUES (${currentUserID}, ${postId}, '${content}');`
    );

    const result = await db.send_sql(
      `SELECT * FROM comments WHERE parent_post_id = ${postId}`
    );

    return res.status(200).json({
      message: "Comment added successfully.",
      results: result.map((row) => ({
        userId: row.author_id,
        text: row.text,
      })),
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding comment." });
  }
};

// POST /:username/feed/{postId}/{commentID}/createThreadedComment
var createThreadedComment = async function (req, res) {
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const currentUserID = req.session.user_id;
  const postId = req.params.postId;
  const parentCommentId = req.params.commentID;
  const content = req.body.content;

  try {
    // Check if the post exists
    const postResult = await db.send_sql(
      `SELECT * FROM posts WHERE post_id = ${postId}`
    );

    if (postResult.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    // Insert the comment into the database
    await db.send_sql(
      `INSERT INTO comments (author_id, parent_post_id, text, parent_comment_id)
      VALUES (${currentUserID}, ${postId}, '${content}', '${parentCommentId}');`
    );

    return res.status(200).json({ message: "Comment added successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding comment." });
  }
};

// DELETE /:username//feed/{postId}/{commentID}/removeComment
var removeComment = async function (req, res) {
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const currentUserID = req.session.user_id;
  const commentId = req.params.commentId;

  try {
    // Check if the comment exists
    const commentResult = await db.send_sql(
      `SELECT * FROM comments WHERE comment_id = ${commentId}`
    );

    if (commentResult.length === 0) {
      return res.status(404).json({ error: "Comment not found." });
    }

    // Check if the current user is the author of the comment
    if (commentResult[0].user_id !== currentUserID) {
      return res
        .status(403)
        .json({ error: "Unauthorized to delete this comment." });
    }

    // Delete the comment from the database
    await db.send_sql(`DELETE FROM comments WHERE comment_id = ${commentId}`);

    return res.status(200).json({ message: "Comment removed successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error removing comment." });
  }
};

// GET /feed
var getFeed = async function (req, res) {


  // TODO: get the correct posts to show on current user's feed
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const username = req.params.username;

  console.log('feed');
  console.log(username);
  console.log(req.session.user_id);

  try {
    const result = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${username}'`
    );

    if (result.length === 0 || result[0].user_id !== req.session.user_id) {
      return res.status(403).json({ error: "Not logged in." });
    }

    //posts from friend
    const queryResult = await db.send_sql(
      `SELECT DISTINCT * FROM friends JOIN posts ON (posts.user_id = friends.id1 OR posts.user_id = friends.id2) JOIN users ON (posts.user_id = users.user_id) WHERE id1 = (SELECT user_id FROM users WHERE username = "${username}") OR id2 = (SELECT user_id FROM users WHERE username = "${username}")`
    );


    //posts from hashtag interest
    const queryResult2 = await db.send_sql(
      `SELECT DISTINCT *
      FROM posts 
      JOIN hashtag_post ON posts.post_id = hashtag_post.post_id
      Join hashtag_user hu ON hu.hashtag_id = hashtag_post.hashtag_id     
     JOIN hashtags ON hashtag_post.hashtag_id = hashtags.hashtag_id
     WHERE hu.user_id = ${req.session.user_id};`
    );


    let combinedResult = [...queryResult, ...queryResult2];

    combinedResult = Array.from(
      new Set(combinedResult.map((post) => post.post_id))
    ).map((post_id) => {
      return combinedResult.find((post) => post.post_id === post_id);
    });
    const response = {
      results: combinedResult.map((row) => ({
        username: row.username,
        post_id: row.post_id,
        content: row.content,
        image_url: row.image_url,
        created_at: row.created_at,
      })),
    };

    return res.status(200).json(response);
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

//PROFILE ROUTES!! - MICHELLE

/* This includes 4 routes 
ROUTE 1: getTop5Actors (GET)
ROUTE 2: updateActor (PUT)
ROUTE 3: updateEmailID (PUT)
ROUTE 4: updatePassword (PUT)
ROUTE 5: updateHashtags (PUT)
*/

// TODO: use PUT to update the user's actor
var updateActor = async function (req, res) {
  // TODO: get the correct posts to show on current user's feed
  if (!req.session.user_id) {
    return res.status(403).json({ error: "Not logged in." });
  }

  const username = req.params.username;

  try {
    const result = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${username}'`
    );

    if (result.length === 0 || result[0].user_id !== req.session.user_id) {
      return res.status(403).json({ error: "Not logged in." });
    }

    const queryResult = await db.send_sql(
      `SELECT DISTINCT username, parent_post, title, content FROM users JOIN posts ON users.user_id = posts.author_id WHERE users.username = '${username}'`
    );
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

var getProfile = async function (req, res) {
  console.log("GET PROFILE!!");

  const username = req.params.username;
  console.log(username);

  try {
    const rawData = await db.send_sql(
      `SELECT * FROM users WHERE username = '${username}'`
    );
    console.log(rawData);
    const profileData = JSON.parse(JSON.stringify(rawData));
    console.log(profileData);

    return res.status(200).json({ profile: profileData[0] });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// TODO: use PUT to update the user's password
var updatePassword = async function (req, res) {
  const username = req.params.username;
  const { password } = req.body;

  try {
    helper.encryptPassword(password, (err, result) => {
      if (err) {
        console.log(err);
      }

      try {
        // Update the password in the database
        db.send_sql(
          `UPDATE users SET hashed_password = '${result}' WHERE username = '${username}'`
        );
      } catch (e) {
        console.log(e.message);
        return res.status(500).json({ error: "Error querying database." });
      }
    });

    // Respond success
    return res.status(200).json({ success: "Password updated successfully." });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// TODO: use PUT to update the user's email ID
var updateEmailID = async function (req, res) {
  const username = req.params.username;
  const { emailID } = req.body;

  try {
    // Validate the new email format and check uniqueness
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(emailID)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    const emailCheck = await db.send_sql(
      `SELECT user_id FROM users WHERE email_address = '${emailID}'`
    );
    if (emailCheck.length > 0) {
      return res.status(409).json({ error: "Email already in use." });
    }

    // Update the email in the database
    await db.send_sql(
      `UPDATE users SET email_address = '${emailID}' WHERE username = '${username}'`
    );

    // Respond success
    return res.status(200).json({ success: "Email updated successfully." });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// TODO: use PUT to update the user's hashtags
var updateHashtags = async function (req, res) {
  console.log("update hashtag");
  const username = req.params.username;
  const { hashtags } = req.body;

  try {
    // Update the hashtags in the database
    await db.send_sql(
      `UPDATE users SET hashtags = '${hashtags}' WHERE username = '${username}'`
    );

    // Respond success
    return res.status(200).json({ success: "Hashtags updated successfully." });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

// LLM Componenet

const { OpenAI } = require("openai");
const peopleData = require("../../autogenerate_data/processed_social_media_people_unique_ids_profile.json");
const postsData = require("../../autogenerate_data/processed_social_media_posts_unique_ids.json");

// Set up the OpenAI API client
const openai = new OpenAI(process.env.OPENAI_API_KEY);

// Get 5 recommended hashtags based on current hashtags
var getHashtags = async function (req, res) {
  const query = req.query.text;
  console.log("RECOMMENDED HASHTAGS:" + query);

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that generates relevant hashtags separated by a space based on a given query.",
        },
        {
          role: "user",
          content: `Generate 5 hashtags related to the following query separate each hashtag by a space: "${query}"`,
        },
      ],
      max_tokens: 350,
      n: 1,
      stop: null,
      temperature: 0.7,
    });

    const recHashtags = response.choices[0].message.content
      .trim()
      .split(" ")
      .map((tag) => tag.trim());

    return res.status(200).json({ results: recHashtags });
  } catch (e) {
    console.error("No recommended Hashtags Error:", e);
    return res
      .status(500)
      .json({ error: "Failed to find recommended hashtags." });
  }
};

// Person search route
var postPersonSearch = async function (req, res) {
  const query = req.body.text;
  if (!query) {
    return res.status(400).json({ error: "Query parameter is required." });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that generates relevant hashtags separated by a space based on a given query.",
        },
        {
          role: "user",
          content: `Generate 50 hashtags related to the following query separate each hashtag by a space: "${query}"`,
        },
      ],
      max_tokens: 350,
      n: 1,
      stop: null,
      temperature: 0.7,
    });

    const hashtags = response.choices[0].message.content
      .trim()
      .split(" ")
      .map((tag) => tag.trim());
    console.log(hashtags);
    const matchingPeople = peopleData.filter((person) => {
      const personHashtags = person.hashtags.map((tag) => tag.toLowerCase());
      return personHashtags.some((tag) =>
        hashtags.some(
          (generatedTag) =>
            tag.includes(generatedTag) || generatedTag.includes(tag)
        )
      );
    });
    console.log(matchingPeople);
    if (matchingPeople.length > 0) {
      return res
        .status(200)
        .json({ results: matchingPeople, isRecommendation: false });
    } else {
      const defaultPeople = peopleData.slice(0, 3);
      return res
        .status(200)
        .json({ results: defaultPeople, isRecommendation: true });
    }
  } catch (error) {
    console.error("Person Search Error:", error);
    return res.status(500).json({ error: "Failed to perform person search." });
  }
};

// Post search route
var postPostSearch = async function (req, res) {
  const query = req.body.text;
  if (!query) {
    return res.status(400).json({ error: "Query parameter is required." });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that generates relevant hashtags separated by a space based on a given query.",
        },
        {
          role: "user",
          content: `Generate 50 hashtags related to the following query seperate each hashtag by a space: "${query}"`,
        },
      ],
      max_tokens: 350,
      n: 1,
      stop: null,
      temperature: 0.7,
    });

    const hashtags = response.choices[0].message.content
      .trim()
      .split(" ")
      .map((tag) => tag.trim());
    console.log(hashtags);
    const matchingPosts = postsData.filter((post) => {
      const postHashtags = post.hashtags.map((tag) => tag.toLowerCase());
      return postHashtags.some((tag) =>
        hashtags.some(
          (generatedTag) =>
            tag.includes(generatedTag) || generatedTag.includes(tag)
        )
      );
    });
    console.log(matchingPosts);
    if (matchingPosts.length > 0) {
      return res
        .status(200)
        .json({ results: matchingPosts, isRecommendation: false });
    } else {
      const defaultPosts = postsData.slice(0, 3);
      return res
        .status(200)
        .json({ results: defaultPosts, isRecommendation: true });
    }
  } catch (error) {
    console.error("Post Search Error:", error);
    return res.status(500).json({ error: "Failed to perform post search." });
  }
};


// /get_likes
var getLikes = async function (req, res) {
  const post_id = req.params.postID;
  try {
    const result = await db.send_sql(
      `SELECT users.user_id, users.username FROM likes JOIN users ON likes.user_id = users.user_id WHERE post_id = ${post_id} `
    );
    return res.status(200).json(result);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error querying database." });
  }
}

// /add_likes
var addLike = async function (req, res) {
  const post_id = req.params.postID;
  const username = req.params.username;

  console.log('add like triggered');
  console.log(username);

  try {
    const result = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${username}'`
    );

    const user_id = result[0].user_id;

    console.log(user_id);


    await db.send_sql(
      `INSERT INTO likes (user_id, post_id) VALUES ("${user_id}", "${post_id}")`
    );

    console.log(post_id, user_id);

    return res.status(200).json({ message: "Like added successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding like." });
  }
};


// /remove_likes
var removeLike = async function (req, res) {
  const post_id = req.params.postID;
  const username = req.params.username;

  try {
    const result = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${username}'`
    );

    const user_id = result[0].user_id;

    console.log('user_id:', user_id);
    console.log('post_id:', post_id);

    await db.send_sql(
      `DELETE FROM likes WHERE user_id = "${user_id}" AND post_id = "${post_id}"`
    );
    return res.status(200).json({ message: "Like removed successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error removing like." });
  }
};

// GET :username/get_similar_actors/
var getSimilarActors = async function (req, res) {
  const username = req.params.username;

  try {
    const imageLink = await db.send_sql(`SELECT profile_pic FROM users WHERE username = '${username}'`);

    console.log(imageLink[0]);

    if (imageLink[0].profile_pic) {
      console.log('Image link fetched successfully:', imageLink[0].profile_pic);

      const client = new ChromaClient();
      console.log('Chroma client created successfully');

      initializeFaceModels().then(async () => {
        console.log('Face models initialized successfully');

        const collection = await client.getOrCreateCollection({
          name: "face-api",
          embeddingFunction: null,
          metadata: { "hnsw:space": "l2" }, // L2 here is squared L2, not Euclidean distance
        });
        console.log('Collection created successfully');

        const search = imageLink[0].profile_pic;
        const urlParts = new URL(search);
        const hostname = urlParts.hostname;
        const pathname = urlParts.pathname.substring(1);
        const bucketName = hostname.split('.')[0];
        const key = pathname;
        const params = { Bucket: bucketName, Key: key };
        const downloadPath = '/nets2120/final-project/basic-face-match/image.jpeg';

        // Setup S3 service object
        //const s3 = new AWS.S3({ apiVersion: '2006-03-01' });

        // Create a file stream to write the file to
        const fileStream = fs.createWriteStream(downloadPath);
        const s3Stream = s3.getObject(params).createReadStream();

        s3Stream.on('error', function (err) {
          console.log('Error in S3 stream:', err);
        }).pipe(fileStream);

        await finished(fileStream); // Wait for the file stream to finish
        console.log('Download complete. File saved to', downloadPath);

        const imdbActorBucketLink = 'https://imdb-images-upenn-nets2120-2024sp-netschingus.s3.amazonaws.com/images/'


        var results = await findTopKMatches(collection, downloadPath, 5);
        console.log('Results fetched successfully');

        var actorResults = [];

        for (const s of results[0].documents[0]) {
          const nconst = s.slice(0, -4);
          try {
            const actorsResult = await db.send_sql(`SELECT primaryName FROM actors WHERE nconst = '${nconst}'`);


            actorResults.push({
              nconst: nconst,
              primaryName: actorsResult[0].primaryName,
              actorImage: imdbActorBucketLink + s
            })

          } catch {
            console.log('Error fetching actor name for nconst:', nconst);
          }
        }

        return res.status(200).json(actorResults);



      }).catch((error) => {
        console.error('Error initializing models or creating collection:', error);
        return res.status(500).json({ error: 'Error processing request.' });
      });

    }

    else return res.status(200).json([]);

  } catch (error) {
    console.error('Failed to fetch image link:', error);
    return res.status(500).json({ error: 'Failed to fetch image link.' });
  }
}

// set_profile_picture
var setProfilePicture = async function (req, res) {
  const file = req.file;
  const username = req.params.username;

  const fileKey = `${username}/${uuidv4()}_${file.originalname}`;

  const params = {
    Bucket: S3_PROFILE_BUCKET_NAME,
    Key: fileKey,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  try {
    await s3.upload(params).promise();
    console.log('image uploaded to S3 successfully!')

    const imageURL = `https://${S3_PROFILE_BUCKET_NAME}.s3.us-east-1.amazonaws.com/${fileKey}`;

    try {
      const result = await db.send_sql(
        `UPDATE users SET profile_pic = '${imageURL}' WHERE username = '${username}'`
      );

      return res.status(200).json({ message: "Profile picture updated successfully." });


    } catch (e) {
      console.log(e.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Error uploading file to S3");
  }


}

var addFriendNew = async function (req, res) {
  const currentUserID = req.session.user_id;
  const friendUsername = req.body.friendUsername;

  try {
    const friendResult = await db.send_sql(
      `SELECT user_id FROM users WHERE username = '${friendUsername}';`
    );

    if (friendResult.length === 0) {
      return res.status(404).json({ error: "Friend not found." });
    }

    const friendID = friendResult[0].user_id;

    await db.send_sql(
      `INSERT INTO friends (id1, id2) VALUES (${currentUserID}, ${friendID});`
    );

    return res.status(200).json({ message: "Friend added successfully." });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: "Error adding friend." });
  }
};

var removeFriendNew = async function (req, res) {
  const currentUserID = req.session.user_id;
  const friendName = req.params.friendName; // Use req.params to get friendID from the URL path

  try {
    await db.send_sql(
      `DELETE FROM friends WHERE (id1 = ${currentUserID} AND id2 = (SELECT user_id FROM users WHERE username = "${friendName}")) OR (id1 = (SELECT user_id FROM users WHERE username = "${friendName}") AND id2 = ${currentUserID});`
    );

    return res.status(200).json({ message: "Friend removed successfully." });
  } catch (error) {
    return res.status(500).json({ error: "Error removing friend." });
  }
};

var getCurrentUserFriends = async function (req, res) {
  const currentUserID = req.session.user_id;

  try {
    const query = `SELECT DISTINCT * FROM friends 
        JOIN users u ON (u.user_id = friends.id1 OR u.user_id = friends.id2)
        WHERE (friends.id1 = ${currentUserID} OR friends.id2 = ${currentUserID})
        AND u.user_id != ${currentUserID}`;

    const queryResult = await db.send_sql(query);

    const response = {
      results: queryResult.map((row) => ({
        key: row.user_id,
        name: row.username,
        role: "E",
        status: row.online_status ? "online" : "offline",
      })),
    };

    return res.status(200).json(response);
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ error: "Error querying database." });
  }
};

var inviteToChat = async function (req, res) {
  const senderId = req.session.user_id;
  const recipientId = req.body.friendId;

  try {
    // Create a new chat session
    const result = await db.send_sql(
      `INSERT INTO chat_sessions (user1_id, user2_id) VALUES (${senderId}, ${recipientId})`
    );
    const chatSessionId = result.insertId;

    // Create a chat invitation
    await db.send_sql(
      `INSERT INTO chat_invitations (chat_session_id, sender_id, recipient_id) VALUES (${chatSessionId}, ${senderId}, ${recipientId})`
    );

    res.status(200).json({ message: "Invite sent successfully" });
  } catch (error) {
    console.error("Error sending invite:", error);
    res.status(500).json({ error: "Failed to send invite" });
  }
};

var getChatSessions = async function (req, res) {
  const userId = req.session.user_id;

  try {
    const chatSessions = await db.send_sql(
      `SELECT cs.*, u1.username AS user1_username, u2.username AS user2_username
         FROM chat_sessions cs
         JOIN users u1 ON cs.user1_id = u1.user_id
         JOIN users u2 ON cs.user2_id = u2.user_id
         WHERE cs.user1_id = ${userId} OR cs.user2_id = ${userId}`
    );

    const chatSessionsWithMessages = await Promise.all(
      chatSessions.map(async (session) => {
        const messages = await db.send_sql(
          `SELECT cm.*, u.username AS sender_username
             FROM chat_messages cm
             JOIN users u ON cm.sender_id = u.user_id
             WHERE cm.chat_session_id = ${session.chat_session_id}
             ORDER BY cm.timestamp`
        );

        return {
          ...session,
          messages: messages.map((message) => ({
            ...message,
            sender: message.sender_id === userId ? "me" : message.sender_username,
          })),
        };
      })
    );

    res.status(200).json({ results: chatSessionsWithMessages });
  } catch (error) {
    console.error("Error retrieving chat sessions:", error);
    res.status(500).json({ error: "Failed to retrieve chat sessions" });
  }
};
var leaveChat = async function (req, res) {
  const userId = req.session.user_id;
  const chatSessionId = req.body.chatSessionId;

  try {
    // Remove the user from the chat session
    await db.send_sql(
      `UPDATE chat_sessions SET user2_id = NULL WHERE chat_session_id = ${chatSessionId} AND user2_id = ${userId}`
    );

    // Check if there are any remaining participants in the chat session
    const remainingParticipants = await db.send_sql(
      `SELECT * FROM chat_sessions WHERE chat_session_id = ${chatSessionId} AND (user1_id IS NOT NULL OR user2_id IS NOT NULL)`
    );

    if (remainingParticipants.length === 0) {
      // Delete the chat session if no participants remain
      await db.send_sql(
        `DELETE FROM chat_sessions WHERE chat_session_id = ${chatSessionId}`
      );
    }

    res.status(200).json({ message: "Left the chat successfully" });
  } catch (error) {
    console.error("Error leaving chat:", error);
    res.status(500).json({ error: "Failed to leave chat" });
  }
};
var getChatInvitations = async function (req, res) {
  const userId = req.session.user_id;

  try {
    const invitations = await db.send_sql(
      `SELECT ci.*, u.username AS sender_username
   FROM chat_invitations ci
   JOIN users u ON ci.sender_id = u.user_id
   WHERE ci.recipient_id = ${userId}`
    );

    res.status(200).json({ results: invitations });
  } catch (error) {
    console.error("Error retrieving chat invitations:", error);
    res.status(500).json({ error: "Failed to retrieve chat invitations" });
  }
};

var acceptInvitation = async function (req, res) {
  const userId = req.session.user_id;
  const invitationId = req.body.invitationId;

  try {
    // Check if the invitation exists and belongs to the current user
    const invitation = await db.send_sql(
      `SELECT * FROM chat_invitations WHERE chat_invitation_id = ${invitationId} AND recipient_id = ${userId}`
    );

    if (invitation.length === 0) {
      return res.status(404).json({ error: "Invitation not found" });
    }

    const chatSessionId = invitation[0].chat_session_id;

    // Delete the invitation
    await db.send_sql(
      `DELETE FROM chat_invitations WHERE chat_invitation_id = ${invitationId}`
    );

    // Add the current user to the chat session
    await db.send_sql(
      `UPDATE chat_sessions SET user2_id = ${userId} WHERE chat_session_id = ${chatSessionId}`
    );

    res.status(200).json({ message: "Invitation accepted successfully" });
  } catch (error) {
    console.error("Error accepting invitation:", error);
    res.status(500).json({ error: "Failed to accept invitation" });
  }
};

var sendChatMessage = async function (req, res) {
    const senderId = req.session.user_id;
    const chatSessionId = req.body.chatSessionId;
    const messageText = req.body.messageText;
  
    if (!chatSessionId || !messageText) {
      return res.status(400).json({ error: "Missing required fields" });
    }
  
    try {
      await db.send_sql(
        `INSERT INTO chat_messages (sender_id, message_text, chat_session_id) VALUES (${senderId}, "${messageText}", ${chatSessionId})`
      );
      res.status(200).json({ message: "Message sent successfully" });
    } catch (error) {
      console.error("Error sending chat message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  };

var getChatMessages = async function (req, res) {
    const chatSessionId = req.params.chatSessionId;
  
    try {
      const messages = await db.send_sql(
        `SELECT cm.*, u.username AS sender_username
         FROM chat_messages cm
         JOIN users u ON cm.sender_id = u.user_id
         WHERE cm.chat_session_id = ${chatSessionId}
         ORDER BY cm.timestamp`,
      );
  
      const formattedMessages = messages.map((message) => ({
        ...message,
        sender: message.sender_id === req.session.user_id ? "me" : message.sender_username,
      }));
  
      res.status(200).json(formattedMessages);
    } catch (error) {
      console.error("Error retrieving chat messages:", error);
      res.status(500).json({ error: "Failed to retrieve messages" });
    }
  };





/*
curl https://api.openai.com/v1/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer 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" \
-d '{
  "model": "gpt-3.5-turbo",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant that generates relevant hashtags separated by a space based on a given query."
    },
    {
      "role": "user",
      "content": "Generate 50 hashtags related to the following query seperate each hashtag by a space: Astronomer"
    }
  ],
  "max_tokens": 50,
  "n": 1,
  "stop": null,
  "temperature": 0.7
}'
*/
// /* Here we construct an object that contains a field for each route
//    we've defined, so we can call the routes from app.js. */

// /* Here we construct an object that contains a field for each route
//    we've defined, so we can call the routes from app.js. */

var routes = {
  get_helloworld: getHelloWorld,
  post_login: postLogin,
  post_register: postSignup,
  post_logout: postLogout,
  get_friends: getFriends,
  add_friend: addFriend,
  add_friend_new: addFriendNew,
  remove_friend: removeFriendNew,
  create_post: createPost,
  get_comment: getComment,
  create_comment: createComment,
  create_threaded_comment: createThreadedComment,
  get_threaded_comment: getThreadedComment,
  remove_comment: removeComment,
  get_feed: getFeed,
  update_hashtags: updateHashtags,
  update_password: updatePassword,
  update_EmailID: updateEmailID,
  get_profile: getProfile,
  get_hashtags: getHashtags,
  post_person_search: postPersonSearch,
  post_post_search: postPostSearch,
  add_like: addLike,
  remove_like: removeLike,
  get_likes: getLikes,
  get_similar_actors: getSimilarActors,
  set_profile_picture: setProfilePicture,
  get_current_user_friends: getCurrentUserFriends,
  send_chat_message: sendChatMessage,
  get_chat_messages: getChatMessages,
  accept_invitation: acceptInvitation,
  get_chat_invitations: getChatInvitations,
  get_chat_sessions: getChatSessions,
  invite_to_chat: inviteToChat,
  leave_chat: leaveChat
};

module.exports = routes;
