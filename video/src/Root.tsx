import "./index.css";
import { Composition } from "remotion";
import { TapeMix } from "./tape/TapeMix";
import { FPS, HEIGHT, TOTAL, WIDTH } from "./tape/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      // npx remotion render TapeMix out/tape-mix.mp4
      id="TapeMix"
      component={TapeMix}
      durationInFrames={TOTAL}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
