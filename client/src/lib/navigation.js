import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Layers,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Timer,
  Upload,
} from 'lucide-react';

export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/chat', label: 'Ask LearnMate', icon: MessageSquare },
  { to: '/quiz', label: 'Quiz', icon: ListChecks },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/planner', label: 'Study planner', icon: CalendarDays },
  { to: '/exam-mode', label: 'Exam mode', icon: Timer },
  { to: '/mock-test', label: 'Mock test', icon: ClipboardCheck },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
];
