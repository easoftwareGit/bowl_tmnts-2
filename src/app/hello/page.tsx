import { auth } from "@/auth";
import { User } from "@/components/users/userFromClient";
import { LoginButton, LogoutButton } from "@/components/auth";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Hello"),
};

export default async function Hello() {
  const session = await auth();

  return (
    <div>
      <h1>Hello</h1>
      <LoginButton />
      <LogoutButton />
      <h2>Server</h2>
      <pre>{JSON.stringify(session)}</pre>      
      <h2>Client</h2>
      <User />
    </div>
  );
}
