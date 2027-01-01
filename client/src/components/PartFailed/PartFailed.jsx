import { Component } from "react";
import { reloadAt } from "../../lib/reload";
import "./PartFailed.css";

const DIDNT_ARRIVE = "The connection may have dropped, or the site has changed since this page opened.";
export const BROKE = "Loading the page again usually puts it right.";

/**
 * Around a part of a page. If it can't be drawn (its file didn't arrive, or something in it broke), a note takes its
 * place: `what` happened and `why`, and a button that loads the page again at `hash`. The rest of the page stays:
 * without this, React drops the whole page and leaves it blank. `floating` puts the note over the page, at
 * the foot of the screen, for a part with no place in it (the scheduler), and `onClose` gives it a Close.
 * `place` is "part" for a whole section of the home page, and "page" around everything a page draws.
 */
export default class PartFailed extends Component {
  state = { failed: false };
  // Where focus was as the part was asked for: a floating note takes it, and gives it back as it closes
  before = typeof document === "undefined" ? null : document.activeElement;

  static getDerivedStateFromError() {
    return { failed: true };
  }

  close = () => {
    this.before?.focus?.();
    this.props.onClose();
  };

  render() {
    const { what, why = DIDNT_ARRIVE, hash, floating = false, place, onClose, children } = this.props;
    if (!this.state.failed) return children;
    const Box = place === "page" ? "main" : "div";
    return (
      <Box className={`part-failed${floating ? " is-floating" : ""}${place ? ` is-${place}` : ""}`}>
        <p role="alert">
          {what} {why}
        </p>
        <div className="part-failed-actions">
          <button type="button" className="btn btn-primary btn-glass btn-sm" onClick={() => reloadAt(hash)} autoFocus={floating}>
            Load the page again
          </button>
          {place === "page" && (
            <a className="btn btn-sm" href="/">
              Go to the portfolio
            </a>
          )}
          {onClose && (
            <button type="button" className="btn btn-sm" onClick={this.close}>
              Close
            </button>
          )}
        </div>
      </Box>
    );
  }
}
