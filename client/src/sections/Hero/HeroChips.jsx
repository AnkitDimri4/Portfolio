import { SiGooglecloud, SiNextdotjs, SiNodedotjs, SiReact } from "react-icons/si";
import { TbSparkles } from "react-icons/tb";
import FloatChips from "../../components/FloatChips/FloatChips";

// Skills as glass chips floating round the code card (components/FloatChips): the far one behind the card.
// The same skills are in the Stack section.
const CHIPS = [
  { label: "React Native", Icon: SiReact, at: { top: "-6%", left: "-6%" }, depth: 0.9 },
  { label: "Google Cloud", Icon: SiGooglecloud, at: { top: "-12%", right: "26%" }, depth: 0.3, far: true },
  { label: "Next.js", Icon: SiNextdotjs, at: { top: "44%", right: "-5%" }, depth: 0.6 },
  { label: "AI agents", Icon: TbSparkles, at: { bottom: "-6%", left: "1%" }, depth: 1 },
  { label: "Node.js", Icon: SiNodedotjs, at: { bottom: "-7%", right: "16%" }, depth: 0.7 },
];

const HeroChips = () => <FloatChips chips={CHIPS} />;

export default HeroChips;
