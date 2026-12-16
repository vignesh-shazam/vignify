import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiRingtoneGeneratorScreen(props: AiGeneratorScreenSharedProps) {
  return <AiTypeGeneratorWorkspace {...props} creationType="ringtone" />;
}
