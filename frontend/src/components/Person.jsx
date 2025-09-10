import React from 'react';
import { Card, CardHeader, CardBody, Image, Chip, CardFooter, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from "@nextui-org/react";

function Person(props) {
  const { firstName, lastName, email, affiliation, birthday, profilePhoto, hashtags = ['#TechNet', '#TechieX', '#Innovate', '#TechieAI', '#TechieT'] } = props;

  const defaultProfilePhoto = 'https://hips.hearstapps.com/hmg-prod/images/jennie-ruby-jane-attends-the-idol-photocall-at-the-76th-news-photo-1689348956.jpg?crop=0.88813xw:1xh;center,top&resize=1200:*';

  const photo = profilePhoto ? `/public/output_images/${profilePhoto}` : defaultProfilePhoto;

  return (
    <Card className="py-4 max-w-[700px] mx-auto">
      <CardHeader className="pb-0 pt-2 px-5 flex-col items-start">
        <h4 className="w-full font-bold text-large text-center">{firstName} {lastName}</h4>
      </CardHeader>
      <CardBody className="overflow-visible px-10 py-2 flex justify-center items-center">
        <Image
          alt="Person Photo"
          src={photo}
          className="self-center object-cover"
        />
      </CardBody>
      <Table aria-label="Example static collection table">
        <TableHeader>
          <TableColumn>First Name</TableColumn>
          <TableColumn>Last Name</TableColumn>
          <TableColumn>Email</TableColumn>
          <TableColumn>Affiliation</TableColumn>
          <TableColumn>Birthday</TableColumn>
        </TableHeader>
        <TableBody>
          <TableRow key="1">
            <TableCell>{firstName}</TableCell>
            <TableCell>{lastName}</TableCell>
            <TableCell>{email}</TableCell>
            <TableCell>{affiliation}</TableCell>
            <TableCell>{birthday}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <CardFooter>
        <div className="mt-4 flex flex-wrap">
          {hashtags.map((tag, index) => (
            <Chip key={index} className="mr-2 mb-2">
              {tag}
            </Chip>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}

export default Person;