"use client";

import { useActionState } from "react";
import { Button, Field, FormMessage, inputClass } from "@/components/ui/form";
import { passcodeAction } from "./actions";
import type { FormState } from "./flow";

const fields = [
  { name: "current", label: "Current passcode", autoComplete: "current-password" },
  { name: "next", label: "New passcode", autoComplete: "new-password" },
  { name: "repeat", label: "New passcode again", autoComplete: "new-password" },
];

export function PasscodeForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(passcodeAction, {});

  return (
    <form action={action} className="flex flex-col gap-4">
      {/* Tells password managers which login the new passcode belongs to. */}
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      {fields.map(({ name, label, autoComplete }) => (
        <Field key={name} label={label}>
          <input name={name} type="password" autoComplete={autoComplete} required className={inputClass} />
        </Field>
      ))}
      <FormMessage state={state} />
      <Button type="submit" variant="primary" pending={pending} className="mt-2 w-full rounded-full py-2.5">
        Save passcode
      </Button>
    </form>
  );
}
