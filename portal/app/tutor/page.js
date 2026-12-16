import course from "@/data/course.js";
import { requireSession, getUsers, allProgress } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import TutorConsole from "@/components/TutorConsole.js";

export default async function TutorPage() {
  const user = await requireSession("tutor");
  const all = allProgress();
  const rows = getUsers()
    .filter((u) => u.role === "student")
    .map((u) => {
      const p = all[u.username] || {};
      return { username: u.username, name: u.name, avatar: u.avatar, setup: !!p.setupDone, completed: p.completed || [], quiz: p.quiz || {}, xp: p.xp || 0, jar: p.jar ? p.jar.id : null };
    });
  return (
    <>
      <TopBar user={user} />
      <TutorConsole rows={rows} user={user} />
    </>
  );
}
