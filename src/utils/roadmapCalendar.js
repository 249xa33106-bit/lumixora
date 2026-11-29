/**
 * Generates and downloads a 30-Day .ics study calendar for the chosen roadmap.
 */
export function downloadRoadmapICS(roadmap, scholarName = 'Scholar') {
  if (!roadmap || !roadmap.steps) return;

  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const events = [];

  let dayCounter = 1;
  roadmap.steps.forEach((step, sIdx) => {
    step.actionItems?.forEach((item, iIdx) => {
      const eventDate = new Date(now.getTime() + (dayCounter - 1) * 86400000);
      const y = eventDate.getUTCFullYear();
      const m = pad(eventDate.getUTCMonth() + 1);
      const d = pad(eventDate.getUTCDate());
      const dtStart = `${y}${m}${d}T140000Z`; // 7:30 PM IST / 2:00 PM UTC
      const dtEnd = `${y}${m}${d}T153000Z`;   // 1.5 hour study block

      const title = `Day ${dayCounter}: ${item.text.replace(/^Day \d+:\s*/, '')} (${roadmap.title})`;
      const cleanTitle = title.replace(/[,;]/g, ' ');
      const desc = `Phase ${sIdx + 1}: ${step.title}\\nTopic: ${item.text}\\nLumixora Career Nexus\\nReference: ${item.url || 'https://lumixora.in'}`;

      events.push([
        'BEGIN:VEVENT',
        `UID:lumixora-roadmap-${roadmap.id}-day${dayCounter}-${y}${m}${d}@lumixora.in`,
        `DTSTAMP:${dtStart}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${cleanTitle}`,
        `DESCRIPTION:${desc}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      ].join('\r\n'));

      dayCounter++;
    });
  });

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lumixora//Career Nexus 30-Day Study Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${roadmap.title} (30-Day Sprint)`,
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lumixora-30day-${roadmap.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
