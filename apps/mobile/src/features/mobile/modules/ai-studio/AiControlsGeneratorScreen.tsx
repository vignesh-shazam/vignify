import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiControlsGeneratorScreen(props: AiGeneratorScreenSharedProps) {
  return <AiTypeGeneratorWorkspace {...props} creationType="controls" />;
}
