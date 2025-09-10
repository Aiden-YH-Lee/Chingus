import React, { useState, useEffect } from 'react';
import { Input, Button, Card, CardBody, Tabs, Tab, CardHeader, Textarea } from '@nextui-org/react';
import axios from 'axios';
import config from '../config.json';

function Chat(props) {
  const [tabIndex, setTabIndex] = useState(0);
  const [friends, setFriends] = useState([]);
  const [chatSessions, setChatSessions] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [invitations, setInvitations] = useState([]);
  const rootURL = config.serverRootURL;

  const handleTabChange = (index) => {
    setTabIndex(index);
  };

  useEffect(() => {
    fetchFriends();
    fetchChatSessions();
    fetchChatInvitations();
  }, []);

  const fetchFriends = async () => {
    try {
      const response = await axios.get(`${rootURL}/currentUserFriendss`, {
        withCredentials: true,
      });
      setFriends(response.data.results || []);
    } catch (error) {
      console.log('Error fetching friends:', error);
    }
  };

  const fetchChatSessions = async () => {
    try {
      const response = await axios.get(`${rootURL}/chatSessions`, {
        withCredentials: true,
      });
      const sessions = response.data.results || [];
      const sessionsWithMessages = await Promise.all(
        sessions.map(async (session) => ({
          ...session,
          messages: await fetchChatMessages(session),
        }))
      );
      setChatSessions(sessionsWithMessages);
    } catch (error) {
      console.log('Error fetching chat sessions:', error);
    }
  };

  const fetchChatMessages = async (chatSession) => {
    try {
      const response = await axios.get(`${rootURL}/getChatMessages/${chatSession.chat_session_id}`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      console.log('Error fetching chat messages:', error);
      return [];
    }
  };

  const fetchChatInvitations = async () => {
    try {
      const response = await axios.get(`${rootURL}/chatInvitations`, {
        withCredentials: true,
      });
      setInvitations(response.data.results || []);
    } catch (error) {
      console.log('Error fetching chat invitations:', error);
    }
  };

  const handleInvite = (friendId) => {
    axios.post(`${rootURL}/inviteToChat`, {
      friendId: friendId,
    }, {
      withCredentials: true,
    })
      .then(response => {
        console.log('Invite sent successfully');
      })
      .catch(error => {
        console.log('Error sending invite:', error);
      });
  };

  const handleSendMessage = () => {
    if (currentMessage.trim() !== '') {
      const chatSessionId = chatSessions[tabIndex].chat_session_id;
      axios.post(`${rootURL}/sendChatMessage`, {
        chatSessionId: chatSessionId,
        messageText: currentMessage,
      }, {
        withCredentials: true,
      })
        .then(response => {
          setCurrentMessage('');
          fetchChatSessions();
          console.log('Sent message successfully');
        })
        .catch(error => {
          console.log('Error sending message:', error);
        });
    }
  };

  const handleLeaveChat = (chatSessionId) => {
    axios.post(`${rootURL}/leaveChat`, {
      chatSessionId: chatSessionId,
    }, {
      withCredentials: true,
    })
      .then(response => {
        console.log('Left the chat successfully');
        fetchChatSessions();
      })
      .catch(error => {
        console.log('Error leaving chat:', error);
      });
  };

  const handleAcceptInvitation = (invitationId) => {
    axios.post(`${rootURL}/acceptInvitation`, {
      invitationId: invitationId,
    }, {
      withCredentials: true,
    })
      .then(response => {
        console.log('Invitation accepted successfully');
        fetchChatSessions();
        fetchChatInvitations();
      })
      .catch(error => {
        console.log('Error accepting invitation:', error);
      });
  };

  return (
    <div className="flex justify-center items-center space-x-4 m-4">
      <Card css={{ mw: "330px" }}>
        <CardBody>
          <h4 className="font-bold">Friends</h4>
          {friends.map((friend) => (
            <div key={friend.key} className="flex justify-center items-center space-x-4 mt-2">
              <div className="flex items-center">
                <span
                  className={`inline-block w-2 h-2 rounded-full mr-2 ${
                    friend.status === 'online' ? 'bg-green-500' : 'bg-red-500'
                  }`}
                ></span>
                <h4>{friend.name}</h4>
              </div>
              {friend.status === 'online' && (
                <Button onClick={() => handleInvite(friend.key)}>Invite</Button>
              )}
            </div>
          ))}
        </CardBody>
      </Card>

      <Card css={{ mw: "330px" }}>
        <CardBody>
          <h4 className="font-bold">Notifications</h4>
          {invitations.map((invitation) => (
            <div key={invitation.chat_invitation_id} className="flex justify-center items-center space-x-4 mt-2">
              <h4>{invitation.sender_username} added you to chat</h4>
              <Button onClick={() => handleAcceptInvitation(invitation.chat_invitation_id)}>Confirm</Button>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card className="w-1/2">
        <CardBody>
          <h4 className="font-bold mb-5">Chat Session</h4>
          <Tabs
            aria-label="Chat options"
            placement="start"
            value={tabIndex}
            onChange={handleTabChange}
          >
            {chatSessions.map((chatSession, index) => (
  <Tab key={chatSession.chat_session_id} title={`Chat with ${chatSession.user1_username} and ${chatSession.user2_username}`}>
    {chatSession.messages.map((message, messageIndex) => (
      <Card key={messageIndex} className={`mb-5 ${message.sender === 'me' ? 'text-right' : 'text-left'}`}>
        <CardHeader>{message.sender === 'me' ? 'Me' : message.sender}</CardHeader>
        <CardBody>{message.message_text}</CardBody>
      </Card>
    ))}
                <div className="flex mt-5">
                  <Textarea
                    placeholder="Type your message..."
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    css={{ flexGrow: 1 }}
                  />
                  <Button onClick={handleSendMessage} className="ml-2">Send</Button>
                </div>
                <Button onClick={() => handleLeaveChat(chatSession.chat_session_id)}>Leave Chat</Button>
              </Tab>
              
            ))}
          </Tabs>
        </CardBody>
      </Card>
    </div>
  );
}

export default Chat;