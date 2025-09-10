import React, { useState, useEffect } from 'react';
import {Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Pagination, Button, Input} from "@nextui-org/react";
import { Trash2, Plus } from 'react-feather';
import config from '../config.json';
import axios from 'axios';

function Friends(props) {
  const rootURL = config.serverRootURL;

  const [users, setUsers] = useState([]); // Initialize users state with empty array
  const [text, setText] = useState('');
  const username = localStorage.getItem("username");
  const fetchUsers = async () => {
      try {
          const response = await axios.get(`${rootURL}/currentUserFriendss`, {
              withCredentials: true
          });
          setUsers(response.data.results); // Set fetched friend data into state
      } catch (error) {
          console.error('Error fetching friends:', error);
      }
  };

  useEffect(() => {
      fetchUsers(); // Fetch friends when component mounts
  }, []);

  const removeFriend = async (friendName) => {

    try {
          

      // Send request to backend to remove the friend
      const response = await fetch(`${rootURL}/${username}/friends/removeFriend/${friendName}`, {
        method: 'DELETE',
        credentials: "include"
      });

      if (response.ok) {
        // If removal is successful, fetch updated list of friends
        fetchUsers();
      } else {
        
        console.error('Failed to remove friend:', response.statusText);
      }
    } catch (error) {
      console.error('Error removing friend:', error);
    }
  };

  const addFriend = async (friendName) => {
    try {
      // Send request to backend to add the friend
      const response = await axios.post(`${rootURL}/addFriendNew`, {
        friendUsername: friendName
      }, {
        withCredentials: true
      });
  
      if (response.status === 200) {
        // If addition is successful, fetch updated list of friends
        fetchUsers();
      } else {
        console.error('Failed to add friend:', response.statusText);
      }
    } catch (error) {
      console.error('Error adding friend:', error);
    }
  };

  const [page, setPage] = useState(1);
  const rowsPerPage = 4;

  const pages = Math.ceil(users.length / rowsPerPage);

  const items = React.useMemo(() => {
      const start = (page - 1) * rowsPerPage;
      const end = start + rowsPerPage;

      return users.slice(start, end);
  }, [page, users]);

    return (
      <div className="mx-10 mt-10">
        <div className="flex items-center space-x-2 mb-5">
          <Input
            type="username"
            label="Add Friend"
            placeholder="Enter friend's userID"
            size="sm"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            isIconOnly
            aria-label="Like"
            onClick={() => addFriend(text)}
          >
            <Plus />
          </Button>
        </div>
        <Table
          aria-label="Example table with client side pagination"
          bottomContent={
            <div className="flex w-full justify-center">
              <Pagination
                isCompact
                showControls
                showShadow
                color="primary"
                page={page}
                total={pages}
                onChange={(page) => setPage(page)}
              />
            </div>
          }
          classNames={{
            wrapper: "min-h-[222px]",
          }}
        >
          <TableHeader>
            <TableColumn key="name">CURRENT FRIEND</TableColumn>
            <TableColumn key="status">STATUS</TableColumn>
            <TableColumn key="action">REMOVE</TableColumn>
          </TableHeader>

          <TableBody items={items} emptyContent={"No rows to display."}>
            {(item) => (
              <TableRow key={item.name}>
                <TableCell>
                  <div className="flex items-center">
                    <span
                      className={`inline-block w-2 h-2 rounded-full mr-2 ${
                        item.status === 'online' ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    ></span>
                    {item.name}
                  </div>
                </TableCell>
                <TableCell>{item.status === 'online' ? 'Online' : 'Offline'}</TableCell>

                <TableCell>
                  <Button
                    isIconOnly
                    color="primary"
                    aria-label="Like"
                    onClick={() => removeFriend(item.name)}
                  >
                    <Trash2 />
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    );
}

export default Friends;