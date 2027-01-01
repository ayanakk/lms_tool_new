// A small coloured label. Always give it words, so colour is never the only clue.
const tones = {
  grey: "bg-subtle text-ink",
  blue: "bg-blue-100 text-blue-800",
  green: "bg-green-100 text-green-800",
  orange: "bg-orange/20 text-orange-900",
  red: "bg-accent/15 text-danger",
  solid: "bg-primary text-on-primary",
};

export type Tone = keyof typeof tones;

export default function Badge({ tone = "grey", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
