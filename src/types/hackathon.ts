export type ThemeMode = 'doomsday' | 'multiverse';

export type AppPhase =
  | 'initializing'
  | 'game'
  | 'transition'
  | 'experience';

export type ChapterId =
  | 'home'
  | 'about'
  | 'tracks'
  | 'timeline'
  | 'teams'
  | 'rules'
  | 'mentors'
  | 'prizes'
  | 'sponsors'
  | 'faq'
  | 'contact'
  | 'register'
  | 'admin';

export type GraphicsQuality = 'auto' | 'high' | 'balanced' | 'low';

export interface CharacterChapterMeta {
  id: ChapterId;
  label: string;
  character: string;
  realm: string;
  subtitle: string;
  doomsdayAccent: string;
  multiverseAccent: string;
  multiverseSecondary: string;
  environmentTag: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface TrackItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
  bounty: string;
  difficulty: 'Initiate' | 'Vanguard' | 'Omega';
}

export interface TimelineItem {
  id: string;
  branch: string;
  day: string;
  timeWindow: string;
  title: string;
  description: string;
  status: 'Scheduled' | 'Checkpoint' | 'Finale';
}

export interface RuleItem {
  id: string;
  code: string;
  title: string;
  summary: string;
  category: 'Eligibility' | 'Submission' | 'Conduct' | 'Judging';
}

export interface MentorItem {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  specialty: string;
  bio: string;
  tier: 'Grand Judge' | 'Principal Mentor' | 'Technical Advisor';
}

export interface PrizeTier {
  id: string;
  rank: string;
  title: string;
  reward: string;
  perks: string[];
}

export interface SponsorItem {
  id: string;
  name: string;
  tier: 'Bifrost Prime' | 'Asgardian Vanguard' | 'Realm Ally';
  sector: string;
  tagline: string;
  website: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  topic: string;
}

export interface EventConfig {
  eventName: string;
  editionLabel: string;
  tagline: string;
  datesDisplay: string;
  venueDisplay: string;
  modeDisplay: string;
  eligibilitySummary: string;
  teamSizeMin: number;
  teamSizeMax: number;
  prizePoolDisplay: string;
  registrationStatus: 'OPEN' | 'WAITLIST' | 'CLOSED';
  contactEmail: string;
  discordUrl: string;
  githubUrl: string;
  xUrl: string;
  instagramUrl: string;
  aboutHeadline: string;
  aboutNarrative: string;
  tracks: TrackItem[];
  timeline: TimelineItem[];
  rules: RuleItem[];
  mentors: MentorItem[];
  prizes: PrizeTier[];
  sponsors: SponsorItem[];
  faqs: FaqItem[];
}

export interface TeamMemberInput {
  name: string;
  email: string;
  role: string;
  institution: string;
}

export interface RegistrationRecord {
  id: string;
  confirmationCode: string;
  createdAt: string;
  registrationType: 'individual' | 'team';
  teamName: string;
  trackId: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  institution: string;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  cityOrTimezone: string;
  githubOrPortfolio: string;
  projectConcept: string;
  lookingForTeammates: boolean;
  members: TeamMemberInput[];
  status: 'Confirmed' | 'Pending Review' | 'Waitlisted';
}

export interface ContactSubmission {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}
