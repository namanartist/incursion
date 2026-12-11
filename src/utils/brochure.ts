import { EventConfig } from '@/types/hackathon';

export function downloadEventBrochure(config: EventConfig) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${config.eventName} — Official Briefing Dossier</title>
<style>
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #050708; color: #f1f5f9; margin: 0; padding: 48px; line-height: 1.6; }
  .shell { max-width: 880px; margin: 0 auto; border: 1px solid rgba(24, 255, 130, 0.25); padding: 40px; background: #09120e; }
  h1 { font-size: 36px; letter-spacing: 0.22em; margin: 0 0 8px; color: #f1f5f9; }
  .tag { color: #18ff82; font-size: 12px; letter-spacing: 0.24em; text-transform: uppercase; }
  h2 { color: #b89b5e; border-bottom: 1px solid rgba(199,208,217,0.2); padding-bottom: 6px; margin-top: 28px; font-size: 16px; letter-spacing: 0.16em; text-transform: uppercase; }
  .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 16px; }
  .meta-box { border: 1px solid rgba(199,208,217,0.16); padding: 12px; background: rgba(5,7,8,0.65); }
  .label { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.15em; }
  .val { font-size: 14px; color: #f1f5f9; margin-top: 4px; }
  .item { margin: 12px 0; padding: 12px; border-left: 2px solid #18ff82; background: rgba(5,7,8,0.5); }
  .foot { margin-top: 32px; font-size: 11px; color: #94a3b8; border-top: 1px solid rgba(199,208,217,0.16); padding-top: 16px; }
</style>
</head>
<body>
  <div class="shell">
    <div class="tag">${config.editionLabel}</div>
    <h1>${config.eventName}</h1>
    <p><strong>${config.tagline}</strong></p>
    <p>${config.aboutNarrative}</p>

    <div class="meta-grid">
      <div class="meta-box"><div class="label">Schedule Window</div><div class="val">${config.datesDisplay}</div></div>
      <div class="meta-box"><div class="label">Arena / Format</div><div class="val">${config.venueDisplay} · ${config.modeDisplay}</div></div>
      <div class="meta-box"><div class="label">Squad Size</div><div class="val">${config.teamSizeMin}–${config.teamSizeMax} Builders</div></div>
      <div class="meta-box"><div class="label">Bounty Pool</div><div class="val">${config.prizePoolDisplay}</div></div>
    </div>

    <h2>Hackathon Tracks</h2>
    ${config.tracks
      .map(
        (t) =>
          `<div class="item"><strong>${t.code} · ${t.title}</strong> (${t.difficulty})<br/>${t.description}</div>`
      )
      .join('')}

    <h2>Timeline</h2>
    ${config.timeline
      .map(
        (tl) =>
          `<div class="item"><strong>${tl.day} · ${tl.timeWindow} — ${tl.title}</strong><br/>${tl.description}</div>`
      )
      .join('')}

    <h2>Directives & Eligibility</h2>
    <p>${config.eligibilitySummary}</p>
    ${config.rules
      .map((r) => `<div class="item"><strong>${r.code} · ${r.title}</strong><br/>${r.summary}</div>`)
      .join('')}

    <div class="foot">
      Contact: ${config.contactEmail} · Fan-inspired original hackathon experience; unaffiliated with Marvel Studios.
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${config.eventName.toLowerCase()}-doomsday-dossier.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
