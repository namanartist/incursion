import { useState } from 'react';
import { CheckCircle2, Copy, Plus, Send, Trash2, Users } from 'lucide-react';
import { HoloPanel } from '@/components/ui/HoloPanel';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { submitContact, submitRegistration } from '@/services/api';
import { useIncursionStore } from '@/store/useIncursionStore';
import { RegistrationRecord, TeamMemberInput } from '@/types/hackathon';

export function RegistrationConsole({ accent }: { accent: string }) {
  const config = useIncursionStore((s) => s.eventConfig);

  const [regType, setRegType] = useState<'individual' | 'team'>('team');
  const [teamName, setTeamName] = useState('');
  const [trackId, setTrackId] = useState(config.tracks[0]?.id || 'trk-ai');
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<
    'Beginner' | 'Intermediate' | 'Advanced'
  >('Intermediate');
  const [cityOrTimezone, setCityOrTimezone] = useState('');
  const [githubOrPortfolio, setGithubOrPortfolio] = useState('');
  const [projectConcept, setProjectConcept] = useState('');
  const [lookingForTeammates, setLookingForTeammates] = useState(false);
  const [members, setMembers] = useState<TeamMemberInput[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<RegistrationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const addMember = () => {
    if (members.length >= Math.max(0, config.teamSizeMax - 1)) return;
    setMembers([
      ...members,
      { name: '', email: '', role: 'Systems / Frontend', institution: '' },
    ]);
  };

  const updateMember = (idx: number, patch: Partial<TeamMemberInput>) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMember = (idx: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await submitRegistration({
      registrationType: regType,
      teamName: regType === 'team' ? teamName : `${leadName} (Solo)`,
      trackId,
      leadName,
      leadEmail,
      leadPhone,
      institution,
      experienceLevel,
      cityOrTimezone,
      githubOrPortfolio,
      projectConcept,
      lookingForTeammates,
      members: regType === 'team' ? members.filter((m) => m.name.trim()) : [],
    });
    setSubmitting(false);

    if (!res.ok || !res.registration) {
      setError(res.error || 'Could not complete registration.');
      return;
    }
    setConfirmed(res.registration);
  };

  if (confirmed) {
    return (
      <HoloPanel accent={accent} className="p-8 sm:p-10">
        <div className="flex flex-col items-start gap-4">
          <div className="flex items-center gap-3 font-mono text-xs tracking-[0.28em]" style={{ color: accent }}>
            <CheckCircle2 className="h-5 w-5" />
            <span>PORTAL EXTRACTION CONFIRMED</span>
          </div>
          <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-[0.14em] text-[#f1f5f9]">
            SQUAD LOCKED IN THE MULTIVERSE
          </h3>
          <p className="text-sm text-[#cbd5e1] max-w-2xl">
            Your registration dossier for <strong className="text-[#f1f5f9]">{confirmed.teamName}</strong> has been
            recorded. Retain your dimensional pass code for check-in and team verification.
          </p>

          <div className="my-2 flex flex-wrap items-center gap-4 border border-[#c7d0d9]/25 bg-[#050708]/85 px-6 py-4">
            <div>
              <div className="font-mono text-[10px] tracking-[0.24em] text-[#94a3b8]">
                CONFIRMATION CODE
              </div>
              <div className="font-mono text-2xl font-bold tracking-[0.2em]" style={{ color: accent }}>
                {confirmed.confirmationCode}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(confirmed.confirmationCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="flex items-center gap-1.5 border border-[#c7d0d9]/20 px-3 py-1.5 font-mono text-[11px] text-[#cbd5e1] hover:text-[#f1f5f9]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? 'COPIED' : 'COPY PASS'}
            </button>
          </div>

          <div className="grid w-full grid-cols-1 gap-3 border-t border-[#c7d0d9]/15 pt-5 text-xs sm:grid-cols-3">
            <div>
              <span className="font-mono text-[10px] text-[#94a3b8] block">CAPTAIN</span>
              <span className="text-[#f1f5f9]">{confirmed.leadName}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] text-[#94a3b8] block">TARGET TRACK</span>
              <span className="text-[#f1f5f9]">
                {config.tracks.find((t) => t.id === confirmed.trackId)?.title || confirmed.trackId}
              </span>
            </div>
            <div>
              <span className="font-mono text-[10px] text-[#94a3b8] block">STATUS</span>
              <span style={{ color: accent }}>{confirmed.status.toUpperCase()}</span>
            </div>
          </div>

          <div className="pt-4">
            <MagneticButton
              variant="secondary"
              onClick={() => {
                setConfirmed(null);
                setLeadName('');
                setLeadEmail('');
                setTeamName('');
                setProjectConcept('');
                setMembers([]);
              }}
            >
              REGISTER ANOTHER UNIT
            </MagneticButton>
          </div>
        </div>
      </HoloPanel>
    );
  }

  return (
    <HoloPanel accent={accent} disableTilt className="p-6 sm:p-10">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#c7d0d9]/15 pb-5">
          <div className="min-w-0">
            <div className="font-mono text-[10px] tracking-[0.28em]" style={{ color: accent }}>
              BINARY HORIZON // REGISTRATION STATUS: {config.registrationStatus}
            </div>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-[0.14em] text-[#f1f5f9]">
              DEPLOY YOUR SQUAD
            </h3>
          </div>

          <div className="inline-flex shrink-0 self-start sm:self-auto border border-[#c7d0d9]/25 bg-[#050708]/80 p-1">
            {(['team', 'individual'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setRegType(mode)}
                className={`px-4 py-1.5 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  regType === mode ? 'text-[#050708] font-bold' : 'text-[#94a3b8] hover:text-[#f1f5f9]'
                }`}
                style={regType === mode ? { backgroundColor: accent } : undefined}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
          {regType === 'team' && (
            <div className="min-w-0">
              <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
                SQUAD / TEAM NAME *
              </label>
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Latverian Vanguard"
                className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
              />
            </div>
          )}

          <div className={`min-w-0 ${regType === 'individual' ? 'sm:col-span-2' : ''}`}>
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              PRIMARY TRACK *
            </label>
            <select
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/95 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            >
              {config.tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} — {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              {regType === 'team' ? 'TEAM LEAD NAME *' : 'FULL NAME *'}
            </label>
            <input
              required
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="Your full name"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              EMAIL ADDRESS *
            </label>
            <input
              required
              type="email"
              value={leadEmail}
              onChange={(e) => setLeadEmail(e.target.value)}
              placeholder="builder@domain.com"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              PHONE / DISCORD HANDLE
            </label>
            <input
              value={leadPhone}
              onChange={(e) => setLeadPhone(e.target.value)}
              placeholder="+1... or @handle"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              UNIVERSITY / ORGANIZATION
            </label>
            <input
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Institution or Independent"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              EXPERIENCE TIER
            </label>
            <select
              value={experienceLevel}
              onChange={(e) =>
                setExperienceLevel(
                  e.target.value as 'Beginner' | 'Intermediate' | 'Advanced'
                )
              }
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/95 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              GITHUB / PORTFOLIO URL
            </label>
            <input
              value={githubOrPortfolio}
              onChange={(e) => setGithubOrPortfolio(e.target.value)}
              placeholder="https://github.com/username"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              CITY / TIMEZONE
            </label>
            <input
              value={cityOrTimezone}
              onChange={(e) => setCityOrTimezone(e.target.value)}
              placeholder="City / UTC+5:30"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              INITIAL PROJECT CONCEPT
            </label>
            <input
              value={projectConcept}
              onChange={(e) => setProjectConcept(e.target.value)}
              placeholder="Brief prototype idea (optional)"
              className="h-[42px] w-full min-w-0 border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
          </div>
        </div>

        {/* Squad Members */}
        {regType === 'team' && (
          <div className="border-t border-[#c7d0d9]/15 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#cbd5e1]">
                <Users className="h-4 w-4 shrink-0" style={{ color: accent }} />
                <span>ADDITIONAL SQUAD MEMBERS (MAX {config.teamSizeMax - 1})</span>
              </div>
              {members.length < Math.max(0, config.teamSizeMax - 1) && (
                <button
                  type="button"
                  onClick={addMember}
                  className="inline-flex shrink-0 items-center gap-1.5 border border-[#c7d0d9]/25 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#f1f5f9] hover:border-[#18ff82]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  ADD MEMBER
                </button>
              )}
            </div>

            <div className="space-y-3">
              {members.map((m, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2.5 border border-[#c7d0d9]/15 bg-[#050708]/60 p-3 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    value={m.name}
                    onChange={(e) => updateMember(idx, { name: e.target.value })}
                    placeholder="Member name"
                    className="h-[36px] w-full min-w-0 border border-[#c7d0d9]/15 bg-[#050708]/80 px-2.5 text-xs text-[#f1f5f9] sm:col-span-3"
                  />
                  <input
                    type="email"
                    value={m.email}
                    onChange={(e) => updateMember(idx, { email: e.target.value })}
                    placeholder="Email"
                    className="h-[36px] w-full min-w-0 border border-[#c7d0d9]/15 bg-[#050708]/80 px-2.5 text-xs text-[#f1f5f9] sm:col-span-3"
                  />
                  <input
                    value={m.role}
                    onChange={(e) => updateMember(idx, { role: e.target.value })}
                    placeholder="Role (e.g. ML / Graphics)"
                    className="h-[36px] w-full min-w-0 border border-[#c7d0d9]/15 bg-[#050708]/80 px-2.5 text-xs text-[#f1f5f9] sm:col-span-3"
                  />
                  <div className="flex min-w-0 items-center gap-2 sm:col-span-3">
                    <input
                      value={m.institution}
                      onChange={(e) => updateMember(idx, { institution: e.target.value })}
                      placeholder="Org"
                      className="h-[36px] min-w-0 flex-1 border border-[#c7d0d9]/15 bg-[#050708]/80 px-2.5 text-xs text-[#f1f5f9]"
                    />
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      aria-label="Remove team member"
                      className="flex h-[36px] w-[36px] shrink-0 items-center justify-center border border-red-500/30 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <label className="flex items-center gap-2.5 text-xs text-[#cbd5e1] cursor-pointer">
          <input
            type="checkbox"
            checked={lookingForTeammates}
            onChange={(e) => setLookingForTeammates(e.target.checked)}
            style={{ accentColor: accent }}
          />
          <span>Flag my profile in the Black Widow Team Formation pool (open to extra teammates)</span>
        </label>

        {error && (
          <div className="border border-red-500/40 bg-red-950/40 px-4 py-2.5 font-mono text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#c7d0d9]/10 pt-4">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#64748b]">
            SQUAD SIZE: {config.teamSizeMin}–{config.teamSizeMax} BUILDERS · INSTANT PASS GENERATION
          </span>
          <MagneticButton type="submit" accentColor={accent} disabled={submitting} className="shrink-0 self-start sm:self-auto">
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'TRANSMITTING...' : 'TRANSMIT REGISTRATION'}
          </MagneticButton>
        </div>
      </form>
    </HoloPanel>
  );
}

export function ContactRelay({ accent }: { accent: string }) {
  const config = useIncursionStore((s) => s.eventConfig);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Track & Eligibility Query');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setSendError('');
    const res = await submitContact({ name, email, subject, message });
    setSending(false);
    if (res.ok) {
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } else setSendError(res.error || 'Could not deliver your message.');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="font-mono text-[11px] tracking-[0.28em]" style={{ color: accent }}>
          ENCRYPTED COMMAND RELAY
        </div>
        <h3 className="font-display text-3xl font-bold tracking-[0.12em] text-[#f1f5f9]">
          CONTACT THE ARCHITECTS
        </h3>
        <p className="text-sm text-[#cbd5e1]">
          Reach out for sponsorship alliances, university delegation passes, hardware needs, or
          technical inquiries.
        </p>
        <div className="border-t border-[#c7d0d9]/15 pt-4 space-y-2 font-mono text-xs text-[#94a3b8]">
          <div>
            DIRECT CHANNEL:{' '}
            <a href={`mailto:${config.contactEmail}`} className="text-[#f1f5f9] hover:text-[#18ff82]">
              {config.contactEmail}
            </a>
          </div>
          <div className="flex flex-wrap gap-4 pt-2">
            <a href={config.discordUrl} target="_blank" rel="noreferrer" className="hover:text-[#18ff82]">
              DISCORD
            </a>
            <a href={config.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[#18ff82]">
              GITHUB
            </a>
            <a href={config.xUrl} target="_blank" rel="noreferrer" className="hover:text-[#18ff82]">
              X / TWITTER
            </a>
            <a href={config.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-[#18ff82]">
              INSTAGRAM
            </a>
          </div>
        </div>
      </div>

      <HoloPanel accent={accent} disableTilt className="lg:col-span-7 p-6 sm:p-8">
        {sent ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-8 w-8" style={{ color: accent }} />
            <div className="font-hud text-lg tracking-[0.2em] text-[#f1f5f9]">
              TRANSMISSION RECEIVED
            </div>
            <p className="text-xs text-[#94a3b8]">
              Your dispatch is logged in the Admin Command Console.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="font-mono text-xs underline text-[#cbd5e1]"
            >
              Send another transmission
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 py-2.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email"
                className="border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 py-2.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
              />
            </div>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 py-2.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your message or partnership inquiry..."
              className="w-full border border-[#c7d0d9]/20 bg-[#050708]/80 px-3.5 py-2.5 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
            {sendError && <p role="alert" className="text-sm text-red-300">{sendError}</p>}
            <MagneticButton type="submit" accentColor={accent} disabled={sending}>
              {sending?'SENDING...':'SEND DISPATCH'}
            </MagneticButton>
          </form>
        )}
      </HoloPanel>
    </div>
  );
}
