import { Still, registerRoot } from "remotion";
import { Comparison } from "./Comparison";
const Root = () => (
  <Still
    id="CharacterQuality"
    component={Comparison}
    width={1920}
    height={1740}
  />
);
registerRoot(Root);
