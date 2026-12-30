import { existsSync } from "node:fs";
import path from "node:path";
import BirthdayExperience from "./components/BirthdayExperience";

export default function Home() {
  const publicDir = path.join(process.cwd(), "public");
  const hasLocalMusic = existsSync(path.join(publicDir, "birthday-music.mp3"));
  const hasLocalVoice = existsSync(path.join(publicDir, "voice-letter.mp3"));

  return (
    <BirthdayExperience
      hasLocalMusic={hasLocalMusic}
      hasLocalVoice={hasLocalVoice}
    />
  );
}
