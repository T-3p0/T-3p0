import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { NewPostForm } from "./NewPostForm";

export default async function NewPost() {
  if (!(await currentUser())) redirect("/login?next=/new");
  return (
    <>
      <h1>Share some good news</h1>
      <NewPostForm />
    </>
  );
}
