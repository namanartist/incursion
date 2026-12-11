import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteRegistration,
  fetchContacts,
  fetchRegistrations,
  saveEventConfig,
  updateRegistrationStatus,
  verifyAdminPasscode,
} from '@/services/api';
import { useIncursionStore } from '@/store/useIncursionStore';
import {
  ContactSubmission,
  EventConfig,
  RegistrationRecord,
} from '@/types/hackathon';

export function AdminDashboard() {
  const adminOpen = useIncursionStore((s) => s.adminOpen);
  const setAdminOpen = useIncursionStore((s) => s.setAdminOpen);
  const eventConfig = useIncursionStore((s) => s.eventConfig);
  const setEventConfig = useIncursionStore((s) => s.setEventConfig);

  const [passcode, setPasscode] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<'registrations' | 'config' | 'contacts'>('registrations');

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [draftConfig, setDraftConfig] = useState<EventConfig>(eventConfig);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAdminData = useCallback(async (code: string) => {
    const [regs, msgs] = await Promise.all([
      fetchRegistrations(code),
      fetchContacts(code),
    ]);
    setRegistrations(regs);
    setContacts(msgs);
  }, []);

  useEffect(() => {
    setDraftConfig(eventConfig);
  }, [eventConfig]);

  if (!adminOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const ok = await verifyAdminPasscode(passcode);
    if (!ok) {
      setAuthError('Invalid command passcode. Local default: DOOMSDAY-ADMIN');
      return;
    }
    setAuthenticated(true);
    await loadAdminData(passcode);
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setSaveMessage('');
    const res = await saveEventConfig(draftConfig, passcode);
    setSaving(false);
    if (res.ok) {
      setEventConfig(draftConfig);
      setSaveMessage('Configuration published live.');
    } else {
      setSaveMessage(res.error || 'Failed to save.');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ConfirmationCode',
      'Type',
      'TeamName',
      'LeadName',
      'LeadEmail',
      'TrackId',
      'Status',
      'Institution',
      'MembersCount',
      'CreatedAt',
    ];
    const rows = registrations.map((r) => [
      r.confirmationCode,
      r.registrationType,
      `"${r.teamName.replace(/"/g, '""')}"`,
      `"${r.leadName.replace(/"/g, '""')}"`,
      r.leadEmail,
      r.trackId,
      r.status,
      `"${r.institution.replace(/"/g, '""')}"`,
      String(1 + r.members.length),
      r.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'incursion-registrations.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filteredRegs = registrations.filter((r) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      r.teamName.toLowerCase().includes(q) ||
      r.leadName.toLowerCase().includes(q) ||
      r.leadEmail.toLowerCase().includes(q) ||
      r.confirmationCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020304]/90 p-4 backdrop-blur-xl">
      <div className="liquid-glass flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c7d0d9]/15 px-6 py-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.28em] text-[#b89b5e]">
              INCURSION // SOVEREIGN ORGANIZER CONSOLE
            </div>
            <h2 className="font-display text-xl font-bold tracking-[0.14em] text-[#f1f5f9]">
              ADMINISTRATION & EVENT CONTROL
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAdminOpen(false)}
            className="flex items-center gap-1.5 border border-[#c7d0d9]/25 px-3 py-1.5 font-mono text-xs text-[#cbd5e1] hover:border-[#18ff82]"
          >
            <X className="h-4 w-4" />
            CLOSE
          </button>
        </div>

        {!authenticated ? (
          <form onSubmit={handleLogin} className="mx-auto my-14 w-full max-w-md space-y-4 px-6">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.22em] text-[#18ff82]">
              <Lock className="h-4 w-4" />
              <span>AUTHORIZATION REQUIRED</span>
            </div>
            <p className="text-xs text-[#94a3b8]">
              Enter the organizer passcode configured via <code className="text-[#e2e8f0]">ADMIN_PASSCODE</code>{' '}
              (local default: <code className="text-[#18ff82]">DOOMSDAY-ADMIN</code>).
            </p>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter command passcode"
              className="w-full border border-[#c7d0d9]/25 bg-[#050708] px-4 py-3 text-sm text-[#f1f5f9] focus:border-[#18ff82] focus:outline-none"
            />
            {authError && (
              <div className="font-mono text-xs text-red-400">{authError}</div>
            )}
            <button
              type="submit"
              className="w-full bg-[#18ff82] py-3 font-hud text-xs font-bold tracking-[0.22em] text-[#050708]"
            >
              UNLOCK CONSOLE
            </button>
          </form>
        ) : (
          <>
            {/* Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c7d0d9]/15 px-6 py-3">
              <div className="flex gap-2">
                {(
                  [
                    ['registrations', `Registrations (${registrations.length})`],
                    ['config', 'Event Content'],
                    ['contacts', `Messages (${contacts.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`border px-4 py-1.5 font-mono text-xs tracking-[0.16em] uppercase ${
                      tab === key
                        ? 'border-[#18ff82] bg-[#18ff82]/15 text-[#18ff82]'
                        : 'border-[#c7d0d9]/15 text-[#94a3b8] hover:text-[#f1f5f9]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => loadAdminData(passcode)}
                className="flex items-center gap-1.5 border border-[#c7d0d9]/20 px-3 py-1.5 font-mono text-[11px] text-[#cbd5e1] hover:border-[#18ff82]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                SYNC
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {tab === 'registrations' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search code, team, lead, or email..."
                      className="w-full sm:w-80 border border-[#c7d0d9]/20 bg-[#050708] px-3.5 py-2 text-xs text-[#f1f5f9]"
                    />
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="flex items-center gap-1.5 border border-[#b89b5e]/50 px-3.5 py-2 font-mono text-[11px] text-[#b89b5e] hover:bg-[#b89b5e]/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      EXPORT CSV
                    </button>
                  </div>

                  {filteredRegs.length === 0 ? (
                    <div className="border border-[#c7d0d9]/15 p-8 text-center font-mono text-xs text-[#94a3b8]">
                      No registrations recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredRegs.map((reg) => (
                        <div
                          key={reg.id}
                          className="flex flex-wrap items-center justify-between gap-4 border border-[#c7d0d9]/15 bg-[#050708]/75 p-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-3 font-mono text-xs">
                              <span className="text-[#18ff82] font-bold">
                                {reg.confirmationCode}
                              </span>
                              <span className="text-[#f1f5f9] font-semibold">
                                {reg.teamName}
                              </span>
                              <span className="text-[#64748b]">
                                ({reg.registrationType.toUpperCase()})
                              </span>
                            </div>
                            <div className="text-xs text-[#cbd5e1]">
                              {reg.leadName} · {reg.leadEmail} · {reg.institution || 'Independent'}
                            </div>
                            <div className="font-mono text-[10px] text-[#94a3b8]">
                              TRACK: {reg.trackId} · MEMBERS: {1 + reg.members.length} ·{' '}
                              {reg.lookingForTeammates ? 'OPEN TO TEAMMATES' : 'CLOSED SQUAD'}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={reg.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value as RegistrationRecord['status'];
                                await updateRegistrationStatus(reg.id, nextStatus, passcode);
                                setRegistrations((prev) =>
                                  prev.map((item) =>
                                    item.id === reg.id ? { ...item, status: nextStatus } : item
                                  )
                                );
                              }}
                              className="border border-[#c7d0d9]/20 bg-[#050708] px-2.5 py-1.5 font-mono text-[11px] text-[#f1f5f9]"
                            >
                              <option value="Confirmed">Confirmed</option>
                              <option value="Pending Review">Pending Review</option>
                              <option value="Waitlisted">Waitlisted</option>
                            </select>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteRegistration(reg.id, passcode);
                                setRegistrations((prev) =>
                                  prev.filter((item) => item.id !== reg.id)
                                );
                              }}
                              aria-label="Delete registration"
                              className="border border-red-500/30 p-2 text-red-400 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'config' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        EVENT NAME
                      </label>
                      <input
                        value={draftConfig.eventName}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, eventName: e.target.value })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        TAGLINE
                      </label>
                      <input
                        value={draftConfig.tagline}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, tagline: e.target.value })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        DATES DISPLAY
                      </label>
                      <input
                        value={draftConfig.datesDisplay}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, datesDisplay: e.target.value })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        VENUE DISPLAY
                      </label>
                      <input
                        value={draftConfig.venueDisplay}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, venueDisplay: e.target.value })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        PRIZE POOL DISPLAY
                      </label>
                      <input
                        value={draftConfig.prizePoolDisplay}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, prizePoolDisplay: e.target.value })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-[#94a3b8]">
                        REGISTRATION STATUS
                      </label>
                      <select
                        value={draftConfig.registrationStatus}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            registrationStatus: e.target.value as EventConfig['registrationStatus'],
                          })
                        }
                        className="w-full border border-[#c7d0d9]/20 bg-[#050708] px-3 py-2 text-sm text-[#f1f5f9]"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="WAITLIST">WAITLIST</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </div>
                  </div>

                  {/* Tracks Editor */}
                  <div className="border-t border-[#c7d0d9]/15 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tracking-[0.2em] text-[#18ff82]">
                        HACKATHON TRACKS ({draftConfig.tracks.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftConfig({
                            ...draftConfig,
                            tracks: [
                              ...draftConfig.tracks,
                              {
                                id: `trk-${Date.now()}`,
                                code: `ARC-0${draftConfig.tracks.length + 1}`,
                                title: 'New Dimensional Track',
                                subtitle: 'Configurable track subtitle',
                                description: 'Describe track challenge and deliverables.',
                                focusAreas: ['Systems', 'AI'],
                                bounty: 'Track Bounty · Configurable',
                                difficulty: 'Vanguard',
                              },
                            ],
                          })
                        }
                        className="flex items-center gap-1 border border-[#c7d0d9]/25 px-3 py-1 font-mono text-[10px] text-[#f1f5f9]"
                      >
                        <Plus className="h-3 w-3" /> ADD TRACK
                      </button>
                    </div>
                    {draftConfig.tracks.map((trk, idx) => (
                      <div
                        key={trk.id}
                        className="grid grid-cols-1 gap-2 border border-[#c7d0d9]/15 bg-[#050708]/70 p-3 sm:grid-cols-4"
                      >
                        <input
                          value={trk.title}
                          onChange={(e) => {
                            const tracks = [...draftConfig.tracks];
                            tracks[idx] = { ...trk, title: e.target.value };
                            setDraftConfig({ ...draftConfig, tracks });
                          }}
                          className="sm:col-span-2 border border-[#c7d0d9]/15 bg-[#050708] px-2.5 py-1.5 text-xs text-[#f1f5f9]"
                        />
                        <input
                          value={trk.bounty}
                          onChange={(e) => {
                            const tracks = [...draftConfig.tracks];
                            tracks[idx] = { ...trk, bounty: e.target.value };
                            setDraftConfig({ ...draftConfig, tracks });
                          }}
                          className="border border-[#c7d0d9]/15 bg-[#050708] px-2.5 py-1.5 text-xs text-[#f1f5f9]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              tracks: draftConfig.tracks.filter((_, i) => i !== idx),
                            })
                          }
                          className="border border-red-500/30 px-2 py-1 font-mono text-[10px] text-red-400"
                        >
                          REMOVE
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Sponsors Quick Editor */}
                  <div className="border-t border-[#c7d0d9]/15 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tracking-[0.2em] text-[#b89b5e]">
                        SPONSORS & PARTNERS ({draftConfig.sponsors.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftConfig({
                            ...draftConfig,
                            sponsors: [
                              ...draftConfig.sponsors,
                              {
                                id: `spn-${Date.now()}`,
                                name: 'New Partner',
                                tier: 'Realm Ally',
                                sector: 'Technology',
                                tagline: 'Partner description',
                                website: '#',
                              },
                            ],
                          })
                        }
                        className="flex items-center gap-1 border border-[#c7d0d9]/25 px-3 py-1 font-mono text-[10px] text-[#f1f5f9]"
                      >
                        <Plus className="h-3 w-3" /> ADD SPONSOR
                      </button>
                    </div>
                    {draftConfig.sponsors.map((sp, idx) => (
                      <div
                        key={sp.id}
                        className="grid grid-cols-1 gap-2 border border-[#c7d0d9]/15 bg-[#050708]/70 p-3 sm:grid-cols-4"
                      >
                        <input
                          value={sp.name}
                          onChange={(e) => {
                            const sponsors = [...draftConfig.sponsors];
                            sponsors[idx] = { ...sp, name: e.target.value };
                            setDraftConfig({ ...draftConfig, sponsors });
                          }}
                          className="border border-[#c7d0d9]/15 bg-[#050708] px-2.5 py-1.5 text-xs text-[#f1f5f9]"
                        />
                        <input
                          value={sp.sector}
                          onChange={(e) => {
                            const sponsors = [...draftConfig.sponsors];
                            sponsors[idx] = { ...sp, sector: e.target.value };
                            setDraftConfig({ ...draftConfig, sponsors });
                          }}
                          className="border border-[#c7d0d9]/15 bg-[#050708] px-2.5 py-1.5 text-xs text-[#f1f5f9]"
                        />
                        <input
                          value={sp.website}
                          onChange={(e) => {
                            const sponsors = [...draftConfig.sponsors];
                            sponsors[idx] = { ...sp, website: e.target.value };
                            setDraftConfig({ ...draftConfig, sponsors });
                          }}
                          placeholder="https://"
                          className="border border-[#c7d0d9]/15 bg-[#050708] px-2.5 py-1.5 text-xs text-[#f1f5f9]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              sponsors: draftConfig.sponsors.filter((_, i) => i !== idx),
                            })
                          }
                          className="border border-red-500/30 px-2 py-1 font-mono text-[10px] text-red-400"
                        >
                          REMOVE
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c7d0d9]/15 pt-4">
                    <span className="font-mono text-xs text-[#18ff82]">{saveMessage}</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveConfig}
                      className="flex items-center gap-2 bg-[#18ff82] px-6 py-2.5 font-hud text-xs font-bold tracking-[0.2em] text-[#050708]"
                    >
                      {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      {saving ? 'SAVING...' : 'PUBLISH CONFIG'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'contacts' && (
                <div className="space-y-3">
                  {contacts.length === 0 ? (
                    <div className="border border-[#c7d0d9]/15 p-8 text-center font-mono text-xs text-[#94a3b8]">
                      No incoming dispatches yet.
                    </div>
                  ) : (
                    contacts.map((c) => (
                      <div
                        key={c.id}
                        className="border border-[#c7d0d9]/15 bg-[#050708]/75 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="text-[#18ff82]">{c.subject}</span>
                          <span className="text-[#64748b]">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs text-[#b89b5e]">
                          From: {c.name} ({c.email})
                        </div>
                        <p className="text-sm text-[#e2e8f0]">{c.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
