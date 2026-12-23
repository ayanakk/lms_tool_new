// What every form action returns: an error message, a success message, or nothing.
// `values` lets a form show again what the user typed after an error (never the password).
export type ActionState = { error?: string; success?: string; values?: Record<string, string> };
