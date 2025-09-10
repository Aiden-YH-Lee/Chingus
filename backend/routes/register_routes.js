//register_routes file

const routes = require("./routes.js");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

module.exports = {
  register_routes,
};

function register_routes(app) {
  app.get("/", routes.get_helloworld);
  app.post("/login", routes.post_login);
  app.post("/postSignup", routes.post_register);
  app.get("/:username/friends", routes.get_friends);
  app.delete(
    "/:username/friends/removeFriend/:friendName",
    routes.remove_friend
  );
  app.post("/addFriendNew", routes.add_friend_new);
  app.get("/currentUserFriendss", routes.get_current_user_friends);
  app.post("/:username/friends/addFriend/:friendName", routes.add_friend);
  app.post("/:username/createPost", upload.single("image"), routes.create_post);
  app.get("/:username/getFeed", routes.get_feed);

  app.get("/:username/getFeed/:postId/getComment", routes.get_comment);
  app.get(
    "/:username/getFeed/:postId/:commentId/getThreadedComment",
    routes.get_threaded_comment
  );
  app.post("/:username/getFeed/:postId/createComment", routes.create_comment);
  app.post(
    "/:username/getFeed/:postId/:commentID/createThreadedComment",
    routes.create_threaded_comment
  );
  app.delete(
    "/:username/getFeed/:postId/:commentID/removeComment",
    routes.remove_comment
  );
  app.post("/logout", routes.post_logout);

  app.post("/:username/likePost/:postID", routes.add_like);
  app.post("/:username/unlikePost/:postID", routes.remove_like);
  app.get("/:username/likes/:postID", routes.get_likes);

  app.post("/:username/");

  app.post("/personSearch", routes.post_person_search);
  app.post("/postSearch", routes.post_post_search);
  app.get("/:username/getProfile", routes.get_profile);
  app.get("/:username/getHashtags", routes.get_hashtags);
  app.put("/:username/updatePassword", routes.update_password);
  app.put("/:username/updateEmailID", routes.update_EmailID);
  app.put("/:username/updateHashtags", routes.update_hashtags);
  app.get('/:username/getSimilarActors', routes.get_similar_actors)
  app.post("/:username/setProfilePicture", upload.single('image'), routes.set_profile_picture)
  app.post("/sendChatMessage", routes.send_chat_message);
  app.get("/getChatMessages/:chatSessionId", routes.get_chat_messages);
  app.get("/chatSessions", routes.get_chat_sessions);
  app.get("/chatInvitations", routes.get_chat_invitations);
  app.post("/acceptInvitation", routes.accept_invitation);
  app.post("/inviteToChat", routes.invite_to_chat);
  app.post("/leaveChat", routes.leave_chat);
}
