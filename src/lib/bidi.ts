const RTL = /[\p{Script=Hebrew}\p{Script=Arabic}]/u;
const LTR = /(?![\p{Script=Hebrew}\p{Script=Arabic}])\p{L}/u;

/**
 * A name for places that only take plain text, like an <option>, where <bdi> can't be used: "תיק גב - 24L" keeps its own
 * order whichever way the page reads. Names that read right anyway stay as they are, so typing still finds them.
 */
export function isolateName(name: string) {
  const mixed = RTL.test(name) && LTR.test(name);
  const endsInLetters = /^\p{L}([\s\S]*\p{L})?$/u.test(name);
  return mixed || !endsInLetters ? `\u2068${name}\u2069` : name;
}
