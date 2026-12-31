import { useEffect, useRef, useState } from "react";
import SectionHead from "../../components/SectionHead";
import { useInView } from "../../lib/reveal";
import StackKeyboard from "./StackKeyboard";
import Ambient from "../../components/Ambient/Ambient";
import { TOOLS } from "./stackData";
import "./Stack.css";

// The keyboard is in the page from the start, at its full size; only its logos and the lines on its screen
// (one file, ~39 kB compressed) come later, as the section approaches. When the whole of it came then, the
// section grew by ~2,200 px on a phone, and a long scroll past it (the nav's links to Certificates and
// Contact) ended short.
const Stack = () => {
  const ref = useRef(null);
  const near = useInView(ref, "1200px 0px");
  const [extras, setExtras] = useState({});

  useEffect(() => {
    if (!near) return;
    // In a tab opened before a deploy their file is gone: the keyboard stays as it is, without them
    import("./stackIcons").then(({ ICONS, NOTES }) => setExtras({ icons: ICONS, notes: NOTES }), () => {});
  }, [near]);

  return (
    <section className="section stack" id="stack" data-far aria-labelledby="stack-title">
      <Ambient side="right" tone="cool" />
      <div className="wrap">
        <SectionHead
          index={4}
          label="Stack"
          id="stack-title"
          title={
            <>
              The stack I <span className="serif">build</span> with.
            </>
          }
        >
          {TOOLS.length} tools, from mobile to the cloud. Press a key to see what I did with it, or pick a project and its keys light up.
        </SectionHead>

        <div ref={ref}>
          <StackKeyboard {...extras} />
        </div>
      </div>
    </section>
  );
};

export default Stack;
