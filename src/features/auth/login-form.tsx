"use client";

import { useActionState } from "react";
import { Button, Field, FormMessage, inputClass } from "@/components/ui/form";
import { loginAction } from "./actions";
import type { FormState } from "./flow";

export function LoginForm({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, { error: notice });

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Username">
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.username}
          required
          className={inputClass}
        />
      </Field>
      <Field label="Passcode">
        <input name="passcode" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" variant="primary" pending={pending} className="mt-2 w-full rounded-full py-2.5">
        Log in
      </Button>
    </form>
  );
}
