import { notFound } from "next/navigation";
import course from "@/data/course.js";
import { requireSession, getProgress, getTabToggles } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import TopicView from "@/components/TopicView.js";
import lessons from "@/data/learn/index.js";

export default async function TopicPage({ params }) {
  const { id } = await params;
  const user = await requireSession();
  const topic = course.topics.find((t) => t.id === Number(id));
  if (!topic) notFound();
  const p = getProgress(user.username);
  return (
    <>
      <TopBar user={user} />
      <TopicView topicId={topic.id} completed={p.completed.includes(topic.id)} tutor={user.role === "tutor"} tabsOn={getTabToggles(topic.id)} lessons={lessons[topic.id] || []} />
    </>
  );
}
