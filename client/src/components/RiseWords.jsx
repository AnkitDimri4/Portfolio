import { Children, Fragment, isValidElement } from "react";

/**
 * A title's words, each in a span of its own so they can rise one after another (the "rise" styles in
 * global.css): its text split at the spaces, an element (an accent word in serif) kept whole as one word,
 * a line break left as it is. Only spans are added, so it still reads as one sentence to a screen reader.
 * Put it in a Reveal with the class "rise" (rises as it scrolls in) or in a title with "rise-now" (rises
 * as the page opens).
 */
const RiseWords = ({ children }) => {
  let n = 0;
  const word = (content, key) => (
    <span key={key} className="rise-word" style={{ "--w": n++ }}>
      {content}
    </span>
  );
  const walk = (nodes) =>
    Children.map(nodes, (node) => {
      if (typeof node === "string" || typeof node === "number") {
        return String(node)
          .split(/(\s+)/)
          .filter(Boolean)
          .map((part) => (/^\s+$/.test(part) ? part : word(part, `w${n}`)));
      }
      if (!isValidElement(node)) return node;
      if (node.type === Fragment) return walk(node.props.children);
      if (node.type === "br") return node;
      return word(node);
    });
  return walk(children);
};

export default RiseWords;
