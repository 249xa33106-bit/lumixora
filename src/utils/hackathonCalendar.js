/**
 * Generates and downloads an .ics calendar reminder for a hackathon deadline.
 */
export function downloadHackathonICS(hackathon) {
  if (!hackathon) return;
  const dt = new Date(hackathon.deadline || Date.now() + 7 * 86400000);
  const validDate = isNaN(dt.getTime()) ? new Date(Date.now() + 7 * 86400000) : dt;
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = `${validDate.getUTCFullYear()}${pad(validDate.getUTCMonth() + 1)}${pad(validDate.getUTCDate())}T180000Z`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lumixora//Hackathon Portal//EN',
    'BEGIN:VEVENT',
    `UID:lumixora-${hackathon.id || Date.now()}@lumixora.in`,
    `DTSTAMP:${fmt}`,
    `DTSTART:${fmt}`,
    `DTEND:${fmt}`,
    `SUMMARY:${(hackathon.title || 'Hackathon Deadline').replace(/[,;]/g, ' ')}`,
    `DESCRIPTION:Organizer: ${hackathon.organizer || 'Official'} | Prize: ${hackathon.prizePool || 'TBA'} | Apply: ${hackathon.applyUrl || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(hackathon.title || 'hackathon').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
