import {
  BookOpen,
  Boxes,
  Code2,
  Compass,
  Database,
  Globe,
  Network,
  Plug,
  Terminal,
} from 'lucide-react'
import type { LearningSubject } from '../../types/learning.ts'

interface SubjectIconProps {
  readonly iconKey: LearningSubject['iconKey']
  readonly className?: string
}

export function SubjectIcon({
  iconKey,
  className = 'h-5 w-5',
}: SubjectIconProps) {
  switch (iconKey) {
    case 'code':
      return <Code2 className={className} aria-hidden="true" />
    case 'network':
      return <Network className={className} aria-hidden="true" />
    case 'database':
      return <Database className={className} aria-hidden="true" />
    case 'plug':
      return <Plug className={className} aria-hidden="true" />
    case 'boxes':
      return <Boxes className={className} aria-hidden="true" />
    case 'globe':
      return <Globe className={className} aria-hidden="true" />
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />
    case 'compass':
      return <Compass className={className} aria-hidden="true" />
  }
}
