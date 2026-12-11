/**
 * KaTeX's stylesheet for the syllabus articles, the same way `app/courses`
 * carries it: maths is typeset at build time, so the stylesheet is the only
 * client cost, and only these pages pay it.
 */
import 'katex/dist/katex.min.css'

export default function SyllabusLayout({ children }: { children: React.ReactNode }) {
  return children
}
