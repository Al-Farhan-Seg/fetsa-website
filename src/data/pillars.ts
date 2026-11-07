import type { Pillar } from '@/types/content'

/**
 * DRAFT. Taken from PILLARS.md, which describes them as proposed objectives, not verified activities.
 * The chairman will verify the whole build at once; keep them marked as a draft until he does. No
 * `accent` or `icon` yet: Phase 7 sets the accent set and picks icons.
 */
export const pillars: readonly Pillar[] = [
  {
    id: 'student-representation',
    title: 'Student Representation',
    summary: 'A platform for students to raise concerns and take part in decisions that affect their faculty life.',
    body:
      'FETSA provides a platform through which students can express their views, raise concerns and take part in discussions affecting their faculty experience. It aims to strengthen communication between students, their representatives and faculty leadership.',
  },
  {
    id: 'academic-excellence',
    title: 'Academic Excellence',
    summary: 'Peer learning and knowledge-sharing that help students understand their courses and build practical skills.',
    body:
      'FETSA promotes a culture of learning, academic collaboration and continuous improvement. Through peer learning, knowledge-sharing and academic initiatives, the association seeks to help students strengthen their understanding and practical capabilities.',
  },
  {
    id: 'innovation-and-technology',
    title: 'Innovation and Technology',
    summary: 'Turn what you learn in class into practical solutions, projects and experiments with other students.',
    body:
      'FETSA encourages students to transform classroom knowledge into practical solutions. This pillar focuses on creativity, research, technological experimentation, collaborative projects and solving real-world problems.',
  },
  {
    id: 'welfare-and-community',
    title: 'Welfare and Community',
    summary: 'A supportive faculty community where students connect, collaborate and feel they belong.',
    body:
      'FETSA seeks to build an inclusive and supportive faculty community where students can connect, collaborate and grow. It promotes student wellbeing, positive relationships, belonging and participation in faculty life.',
  },
  {
    id: 'career-and-mentorship',
    title: 'Career and Mentorship',
    summary: 'Connecting students with experienced peers, alumni and professionals to prepare for working life.',
    body:
      'FETSA aims to bridge the gap between university education and professional life. It seeks to connect students with experienced peers, alumni, industry professionals and opportunities that help them prepare for their careers.',
  },
  {
    id: 'events-and-engagement',
    title: 'Events and Engagement',
    summary: 'Educational, professional, cultural and social activities where students share ideas and meet.',
    body:
      'FETSA encourages active participation in faculty life through educational, professional, cultural and social activities. Events give students a place to exchange ideas, show their talents, celebrate achievements and build lasting connections.',
  },
]
