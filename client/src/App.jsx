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
import { PageAwake } from "./lib/awake";
import "./styles/unfold.css";

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        {/* React takes over the pre-rendered nav and hero first, as the page loads, then what's below the
            first screen, all in short slices between frames rather than in one long task (main.jsx). Each
            part below is inside a boundary of its own (nothing suspends: they only split the work), so the
            first screen never waits for them, and a click on one finishes that part alone, at once.
            It starts those slices again from the first whenever the nav or the hero gives it something new
            to draw. So nothing up there may do that over and over: what moves by itself writes to the page
            instead (CodeCard.jsx, Hero.jsx's RoleRotator, ScrambleText.jsx), and Hero.test.jsx keeps it so. */}
        <Suspense>
          <Marquee />
        </Suspense>
        <Suspense>
          <About />
        </Suspense>
        <Suspense>
          <Work />
        </Suspense>
        <Suspense>
          <Journey />
        </Suspense>
        <Suspense>
          <Stack />
        </Suspense>
        <Suspense>
          <Certificates />
        </Suspense>
        <Suspense>
          <Ask />
        </Suspense>
        <Suspense>
          <Contact />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
        <PageAwake />
      </Suspense>
      {/* With the hero: its Schedule a call button opens the scheduler through this, from the start */}
      <SchedulerHost />
    </>
  );
}

export default App;
