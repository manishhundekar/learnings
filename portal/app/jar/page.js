import course from "@/data/course.js";
import { requireSession, getProgress, allTopicsDone } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import JarGame from "@/components/JarGame.js";

export default async function JarPage() {
  const user = await requireSession();
  const p = getProgress(user.username);
  const tutor = user.role === "tutor";
  const remaining = course.topics.filter((t) => !p.completed.includes(t.id)).map((t) => ({ id: t.id, title: t.title, icon: t.icon }));
  return (
    <>
      <TopBar user={user} />
      <JarGame tutor={tutor} locked={!tutor && !allTopicsDone(p)} remaining={remaining} initial={p.jar?.id || null} />
    </>
  );
}
