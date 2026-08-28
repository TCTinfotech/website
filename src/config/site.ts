export const site = {
  name: 'TCT Infotech',
  contactEmail: 'Info@tctinfotech.com',
  // Google Calendar appointment schedule embedded in the "Schedule Discovery Call" popup.
  // Must be the full inline-booking URL from Share → Website embed → Inline booking page:
  //   https://calendar.google.com/calendar/appointments/schedules/<id>?gv=true
  // (short calendar.app.google links refuse to load in an iframe).
  // Leave empty and scheduling triggers open the contact form instead.
  schedulerUrl: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ06P4LXeSQFWI3saiqyD0Ays7lqqXIYdYmRFY87wjkjj60JfyeF80obrOGh7-2JW8tmOQ9wvwyu?gv=true',
};

const SCHEDULER_URL_PREFIX = 'https://calendar.google.com/calendar/appointments/schedules/';

if (site.schedulerUrl && !site.schedulerUrl.startsWith(SCHEDULER_URL_PREFIX)) {
  throw new Error(
    `site.schedulerUrl must start with ${SCHEDULER_URL_PREFIX} (use the "Inline booking page" embed URL, not a calendar.app.google link). Got: ${site.schedulerUrl}`,
  );
}

/** Which popup a "Schedule Discovery Call" trigger opens (build-time decision, see spec D12). */
export function scheduleTrigger(): 'schedule' | 'contact' {
  return site.schedulerUrl ? 'schedule' : 'contact';
}
