import { Suspense } from "react";
import Nav from "./components/Nav/Nav";
import Marquee from "./components/Marquee/Marquee";
import Footer from "./components/Footer/Footer";
import Hero from "./sections/Hero/Hero";
import About from "./sections/About/About";
import Work from "./sections/Work/Work";
import Journey from "./sections/Journey/Journey";
import Stack from "./sections/Stack/Stack";
import Certificates from "./sections/Certificates/Certificates";
import Ask from "./sections/Ask/Ask";
import Contact from "./sections/Contact/Contact";
import SchedulerHost from "./components/Scheduler/SchedulerHost";
import PartFailed, { BROKE } from "./components/PartFailed/PartFailed";
import { PageAwake } from "./lib/awake";
import "./styles/unfold.css";
import "./styles/print.css";

/** A part of the page, on its own: if something in it breaks, a note takes its place, and the rest of the page stays. */
const Part = ({ at, children }) => (
  <PartFailed place="part" what="This part of the page stopped working." why={BROKE} hash={at}>
    {children}
  </PartFailed>
);

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Part>
        <Nav />
      </Part>
      <main id="main">
        <Part>
          <Hero />
        </Part>
        {/* React takes over the pre-rendered nav and hero first, as the page loads, then what's below the
            first screen, all in short slices between frames rather than in one long task (main.jsx). Each
            part below is inside a boundary of its own (nothing suspends: they only split the work), so the
            first screen never waits for them, and a click on one finishes that part alone, at once.
            It starts those slices again from the first whenever the nav or the hero gives it something new
            to draw. So nothing up there may do that over and over: what moves by itself writes to the page
            instead (CodeCard.jsx, Hero.jsx's RoleRotator, ScrambleText.jsx), and Hero.test.jsx keeps it so. */}
        <Suspense>
          <Part>
            <Marquee />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#about">
            <About />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#work">
            <Work />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#journey">
            <Journey />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#stack">
            <Stack />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#certificates">
            <Certificates />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#ask">
            <Ask />
          </Part>
        </Suspense>
        <Suspense>
          <Part at="#contact">
            <Contact />
          </Part>
        </Suspense>
      </main>
      <Suspense>
        <Part>
          <Footer />
        </Part>
        <PageAwake />
      </Suspense>
      {/* With the hero: its Schedule a call button opens the scheduler through this, from the start */}
      <SchedulerHost />
    </>
  );
}

export default App;
