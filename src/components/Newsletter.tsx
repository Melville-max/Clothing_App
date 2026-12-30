import { useId, useState, type FormEvent } from "react";
import { Button } from "./Button";

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

export function Newsletter() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setState(looksLikeEmail(email.trim()) ? "done" : "error");
  };

  if (state === "done") {
    return (
      <p role="status" className="max-w-[34ch] text-lg">
        Thank you. We will write to {email.trim()} when the next collection arrives.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-lg">
      <label htmlFor={id} className="mb-3 block">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          type="email"
          autoComplete="email"
          value={email}
          aria-invalid={state === "error"}
          aria-describedby={state === "error" ? `${id}-error` : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            setState("idle");
          }}
          className="h-12 min-w-0 flex-1 rounded-control bg-ivory/8 px-4 text-ivory inset-ring inset-ring-ivory/40 outline-none focus:inset-ring-2 focus:inset-ring-beige"
        />
        <Button type="submit" tone="beige">
          Sign up
        </Button>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-3 text-sm text-beige">
        {state === "error" && "Enter a full email address, such as name@example.com."}
      </p>
    </form>
  );
}
