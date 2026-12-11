import RoadmapTimeline from '@/components/RoadmapTimeline'
import { SyllabusParts } from '@/components/syllabus/SyllabusLinks'
import { SYLLABUS, chapterTopics, getChapter, topicItemId } from '@/lib/syllabus/data'

export const metadata = { title: 'Roadmap | Unyfide' }

export default function RoadmapPage() {
  const parts = SYLLABUS.parts
    .filter((p) => p.chapters.length > 0)
    .map((p) => ({
      id: p.id,
      label: p.label,
      title: p.title,
      itemIds: p.chapters.flatMap((n) => chapterTopics(getChapter(n)!).map((t) => topicItemId(t.id))),
    }))

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <RoadmapTimeline />
      <SyllabusParts parts={parts} />
    </div>
  )
}
