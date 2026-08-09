import { Composition } from "remotion";
import { Timeline } from "./vlog/Timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BadenBadenVlog"
        component={Timeline}
        durationInFrames={1440}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
