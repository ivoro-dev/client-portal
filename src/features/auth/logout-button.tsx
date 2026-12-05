"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/form";
import { logoutAction } from "./actions";

export function LogoutButton() {
  return (
    <form action={logoutAction} className="mt-4 flex justify-center">
      <Submit />
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="ghost" pending={pending}>
      Log out
    </Button>
  );
}
