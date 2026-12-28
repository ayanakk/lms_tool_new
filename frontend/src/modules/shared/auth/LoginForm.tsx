"use client";
import { useActionState, useState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <p role="alert" className="border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent-dark">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-navy">
          Email or username
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
          required
          className="w-full border border-gray-300 px-3.5 py-3 text-navy outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            className="w-full border border-gray-300 px-3.5 py-3 pr-20 text-navy outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-gray-500 hover:text-navy focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-navy py-3.5 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-[#1c2a42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-center text-sm text-gray-500">Forgot password? Contact your admin.</p>
    </form>
  );
}
