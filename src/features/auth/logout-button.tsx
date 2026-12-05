"use client";

import { useState } from "react";
import { Button } from "@/components/ui/form";

export function LogoutButton() {
  const [pending, setPending] = useState(false);

  return (
    <form action="/logout" method="post" onSubmit={() => setPending(true)} className="mt-4 flex justify-center">
      <Button type="submit" variant="ghost" pending={pending}>
        Log out
      </Button>
    </form>
  );
}
