import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody, Image, Chip, CardFooter, Input, Button } from "@nextui-org/react";

function Post(props) {
    const { text = 'Default Text', url = 'https://picsum.photos/id/1/800/500', hashtags = ['#DefaultHashtag'], comments = [] } = props;
    const [commentInput, setCommentInput] = useState('');
    const [postComments, setPostComments] = useState(comments);

    useEffect(() => {
        console.log(postComments); // This will log whenever comments changes, showing the updated state
    }, [postComments]);

    function handleCommentInput() {
        // Push to comments array for now
        console.log(commentInput);
        setPostComments([...postComments, { userId: 404, text: commentInput }]);
        console.log(postComments);
        // Reset the comment input
        setCommentInput('');
    }

    return (
        <Card className="py-4 max-w-[700px] mx-auto text-center">
            <CardHeader className="pb-0 pt-2 px-5 flex-col items-start">
                <h4 className="w-full font-bold text-large">{text}</h4>
            </CardHeader>
            <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
                <Image alt="Card background" src={`public/research_data/${url}`} className="self-center object-cover" />
                <div className="mt-4 flex flex-wrap">
                    {hashtags.map((tag, index) => (
                        <Chip key={index} className="mr-2 mb-2">
                            {tag}
                        </Chip>
                    ))}
                </div>
                <div className="w-full flex items-center space-x-2 mt-2">
                    <Input
                        clearable
                        bordered
                        placeholder="Add a comment..."
                        onChange={(e) => setCommentInput(e.target.value)}
                    />
                    <Button auto onClick={handleCommentInput}>
                        Add
                    </Button>
                </div>
                <div className="w-full flex flex-col items-start mt-5 ml-2">
                    {postComments.map((comment, index) => (
                        <div key={index} className="flex flex-row space-x-5">
                            <h3 className="font-bold">{comment.userID}</h3>
                            <h3>{comment.text}</h3>
                        </div>
                    ))}
                </div>
            </CardBody>
        </Card>
    );
}

export default Post;