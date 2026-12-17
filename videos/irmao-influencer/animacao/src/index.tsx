import React from "react";
import { Composition, registerRoot } from "remotion";
import { Video } from "./Video";
const Root: React.FC = () => (
  <Composition id="Video" component={Video} durationInFrames={625} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
