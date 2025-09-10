import {
  Navbar as NextUINavbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem, Link, Button
} from "@nextui-org/react";
import React from "react";
import {Smile} from 'react-feather';
import { Navigate, useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import config from "../config.json"

const rootURL = config.serverRootURL

export default function Navbar() {

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
        const response = await fetch(`${rootURL}/logout`, {
            method: "POST",
            credentials: "include",
        });
        const data = await response.json();
        localStorage.removeItem('username');
        alert('Logout successful!');
        navigate('/login');
    } catch (error) {
        console.error('Logout failed:', error);
        alert('Logout failed! Please check your credentials.');
    }

};

  const username = localStorage.getItem('username');
  

  return (
    <NextUINavbar>
      <NavbarBrand>
        <Smile />
        <p className="ml-2 font-bold text-inherit"> Chingu</p>
      </NavbarBrand>
      <NavbarItem>
        <Link color="foreground" href="/">
          Home
        </Link>
      </NavbarItem>
     {localStorage.getItem('username') && (<NavbarContent className="hidden sm:flex gap-4" justify="center">
      <NavbarItem>
          <Link color="foreground" href={`/${username}/profile`}>
            Profile
          </Link>
        </NavbarItem>
        <NavbarItem>
          <Link color="foreground" href={`/${username}/feed`}>
            Feed
          </Link>
        </NavbarItem>

        <NavbarItem>
          <Link color="foreground" href={`/${username}/friends`}>
            Friends
          </Link>
        </NavbarItem>
        <NavbarItem>
          <Link color="foreground" href={`/${username}/chat`}>
            Chat
          </Link>
        </NavbarItem>
        <NavbarItem>
          <Link color="foreground" href={`/${username}/searches`}>
            Search
          </Link>
        </NavbarItem>
        
      </NavbarContent> )}
      <NavbarContent justify="end">
      <NavbarItem>
         {!localStorage.getItem('username') && ( <Button as={Link}  href="/login" variant="flat">
            Login
          </Button>)}
        </NavbarItem>
        {!localStorage.getItem('username') && (<NavbarItem>
          <Button as={Link} href="/signup" variant="flat">
            Sign Up
          </Button>
        </NavbarItem>)}
        {localStorage.getItem('username') && (<NavbarItem>
          <Button as={Link}  onClick={() => handleLogout()} variant="flat">
            Logout
          </Button>
        </NavbarItem>)}
      </NavbarContent>
    </NextUINavbar>
  );
}
