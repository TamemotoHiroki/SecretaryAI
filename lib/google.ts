import { google } from "googleapis";

export function getGoogleAuth(accessToken: string) {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  auth.setCredentials({ access_token: accessToken });
  return auth;
}

export async function getCalendarEvents(accessToken: string) {
  const auth = getGoogleAuth(accessToken);
  const calendar = google.calendar({ version: "v3", auth });

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 2);
  tomorrow.setHours(0, 0, 0, 0);

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin: now.toISOString(),
    timeMax: tomorrow.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 20,
  });

  return response.data.items || [];
}

export async function getTaskLists(accessToken: string) {
  const auth = getGoogleAuth(accessToken);
  const tasks = google.tasks({ version: "v1", auth });

  const listsResponse = await tasks.tasklists.list({ maxResults: 10 });
  const lists = listsResponse.data.items || [];

  const allTasks = [];
  for (const list of lists) {
    const tasksResponse = await tasks.tasks.list({
      tasklist: list.id!,
      showCompleted: false,
      maxResults: 20,
    });
    const items = (tasksResponse.data.items || []).map((t) => ({
      ...t,
      listTitle: list.title,
    }));
    allTasks.push(...items);
  }
  return allTasks;
}
