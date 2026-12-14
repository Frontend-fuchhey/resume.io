import { blankResume } from './factory'

/** Demo content for template thumbnails. Never loaded into the store. */
const base = blankResume()

export const SHOWCASE_RESUME = {
  ...base,
  // Slightly large type so the short demo content fills a thumbnail.
  formatting: { ...base.formatting, fontSize: 11.5 },
  basic: {
    fullName: 'Shrawan Karki',
    jobTitle: 'Frontend Developer & UI/UX Designer',
    email: '',
    phone: '',
    location: 'Morang, Nepal',
    avatar: '',
    summary:
      'I design it, then I build it. I turn Figma frames into interfaces that are clean, fast and accessible.',
  },
  websites: [
    { id: 'w1', label: 'Website', url: 'shrawankarki.com.np' },
    { id: 'w2', label: 'GitHub', url: 'github.com/Frontend-fuchhey' },
  ],
  experience: [
    {
      id: 'x1',
      role: 'Frontend Developer',
      company: 'Rato Topi IT Team',
      location: '',
      dateStr: 'Aug 2026 — Present',
      current: true,
      bullets: [
        'Built an OS-style portfolio with draggable, resizable windows.',
        'Made layouts work from desktop down to phone.',
      ],
    },
    {
      id: 'x2',
      role: 'Freelance Developer',
      company: 'Self-employed',
      location: '',
      dateStr: '2025 — 2026',
      current: false,
      bullets: ['Turned Figma prototypes into pixel-accurate interfaces.'],
    },
  ],
  projects: [
    { id: 'p1', title: 'NagarYojana', description: 'Shows what Biratnagar’s wards are building.' },
    { id: 'p2', title: 'GarmentFlow', description: 'ERP for garment makers.' },
    { id: 'p3', title: 'Shrawan OS' },
  ],
  education: [
    { id: 'e1', degree: 'BSc (Hons) Computing', school: 'Itahari International College', gradYear: '2024 — Present' },
    { id: 'e2', degree: '+2 Science', school: 'Arniko College', gradYear: '2022 — 2024' },
  ],
  skillGroups: [
    { id: 's1', label: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
    { id: 's2', label: 'Backend & Design', items: ['Node.js', 'Supabase', 'Figma'] },
  ],
}
