import { Composition } from "remotion";
import { AmberPour } from "./AmberPour";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="AmberPour" component={AmberPour} durationInFrames={210} fps={30} width={1080} height={1350} />
    </>
  );
};
