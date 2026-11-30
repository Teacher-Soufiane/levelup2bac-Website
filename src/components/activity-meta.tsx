import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { OutlineLesson } from "@/lib/courses";
import { formatClock } from "@/lib/activities";

/** Small grey detail after an activity title: video length, number of questions or files. */
export function ActivityMeta({ lesson, ta }: { lesson: OutlineLesson; ta: Dictionary["activities"] }) {
  let text = "";
  if ((lesson.kind === "video" || lesson.kind === "youtube") && lesson.video_duration_seconds) text = formatClock(lesson.video_duration_seconds);
  else if ((lesson.kind === "quiz" || lesson.kind === "exam") && lesson.quizCount) text = `${lesson.quizCount} ${ta.questions}`;
  else if (lesson.fileCount > 1) text = `${lesson.fileCount} 📎`;
  if (!text) return null;
  return (
    <span className="ms-2 text-xs font-normal text-muted" dir="ltr">
      {text}
    </span>
  );
}
