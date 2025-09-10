import React from 'react';
import {Image, Card, CardBody, CardHeader, Chip, Input, Button} from '@nextui-org/react';
import Post from './Post';
import LikeButton from './LikeButton';
import axios from 'axios';

function LandingPage(props) {
    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 w-full  mx-auto">


    <Card className="py-4 max-w-[700px] mx-auto text-center">
      
      <CardHeader className="pb-0 pt-2 px-5 flex-col items-start">
      
        <h4 className="w-full font-bold text-large">Hey Day 2024</h4>
      </CardHeader>
      <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
        <Image alt="Card background" src={`public/research_data/us2.jpg`} className="self-center object-cover" />
        
        <div className="mt-4 flex flex-wrap">
        
          {['#Penn', '#Heyday', '#BFFs'].map((tag, index) => (
            <Chip key={index} className="mr-2 mb-2">
              {tag}
            </Chip>
          ))}
        </div>
        <div className="w-full flex items-center space-x-2 mt-2">
        <LikeButton />
          <Input
            clearable
            bordered
            placeholder="Add a comment..."
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <Button auto>
            Add
          </Button>
        </div>
      </CardBody>
    </Card>

    <div className="flex flex-col justify-center items-center">
      <div className="">
        <h1 className="font-bold text-5xl">
          Make a Chingu
        </h1>
        <p className="mt-8 text-3xl">
          Post, Like, and Comment for your new Chingus!
        </p>
      </div>
    </div>
  </div>
</div>
    );
}

export default LandingPage;