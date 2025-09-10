import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure, Checkbox, Input, Link } from "@nextui-org/react";
import axios from 'axios';
import config from '../config.json';

function CreatePost(props) {
  const rootURL = config.serverRootURL;
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

  const [photo, setPhoto] = useState(null);
  const [text, setText] = useState('');
  const [hashtags, setHashtags] = useState([]);


  function handleSubmit(e) {
    //e.preventDefault();
    // make axios POST request for a post

    const formData = new FormData();
    formData.append('image', photo);
    formData.append('content', text);
    formData.append('hashtags', hashtags);

    const username = localStorage.getItem("username");

    axios.post(`${rootURL}/${username}/createPost`, formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      },
      withCredentials: true
    }).then((response) => {
      props.onCreate?.()
      alert("post created succesfully!");
      console.log(response);
      onClose();
    })

  }


  return (
    <div className="py-4 max-w-[700px] mx-auto text-center">
      <Button onPress={onOpen} color="primary" variant="solid">Create Post</Button>
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="top-center"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">Create Post</ModalHeader>
              <ModalBody>
                <Input
                  autoFocus
                  label="Text"
                  placeholder="Enter text"
                  variant="bordered"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <Input
                  autoFocus
                  label="Hashtag"
                  placeholder="Enter Hashtags [separated by a comma]"
                  variant="bordered"
                  onChange={(e) => setHashtags(e.target.value)}
                />
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(e) => setPhoto(e.target.files[0])}
                  className="w-full max-w-md file:btn file:btn-block file:btn-gradient"
                />

              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={onClose}>
                  Close
                </Button>
                <Button color="primary" onPress={handleSubmit}>
                  Create Post
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

    </div>
  );
}

export default CreatePost;