// Tailwind classes shared by all forms. A plain file (not a client component), so server pages can use it too.
export const inputClass =
  "w-full rounded-lg border border-line px-3 py-2 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

// The one button style. Use it for <button> and for links that look like buttons.
//   main (navy): main actions        normal (grey outline): everything else
//   remove (red outline): delete or remove only
//   key (solid red): the single most important action on a page
const buttonKinds = {
  main: "border-primary bg-primary text-on-primary hover:bg-primary/90",
  normal: "border-line bg-surface text-ink hover:bg-subtle",
  remove: "border-accent bg-surface text-danger hover:bg-accent/10",
  key: "border-accent bg-accent text-white hover:bg-accent-dark",
};

export function buttonStyle(kind: keyof typeof buttonKinds = "main", small = false) {
  const size = small ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm";
  return `inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold transition disabled:opacity-60 ${size} ${buttonKinds[kind]}`;
}

export const buttonClass = buttonStyle(); // a form's submit button

// The "Choose file" button of a file picker.
export const fileInputClass =
  "block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border file:border-solid file:border-line file:bg-surface file:px-3 file:py-2 file:text-sm file:font-semibold file:text-ink";
export const checkboxClass = "h-4 w-4 rounded border-line accent-[#de2c26]";
