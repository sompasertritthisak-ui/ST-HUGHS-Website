/**
 * The school's films. Encoded by scripts/videos/encode.py, stored in R2 under video/ and streamed by the Worker at
 * /video/<slug>-<height>p.mp4 (src/workers/video.ts). Posters are in public/media/video. Durations are the encoded
 * lengths. Locally, copy the encodes into public/video/ (gitignored) to preview them.
 */
export type Film = {
  slug: string;
  title: string;
  /** Short label above the title, e.g. "Campus" or "Meet the teacher". */
  kicker: string;
  summary: string;
  seconds: number;
  poster: string;
  /** Heights that exist for this film; the player picks 1080p only on large screens without data saver. */
  heights: readonly (720 | 1080)[];
  /** Language of the subtitles burned into the picture. */
  subtitles?: "Lao" | "English";
  uploaded: string;
};

const film = (f: Omit<Film, "poster" | "heights" | "uploaded"> & { heights?: Film["heights"] }): Film => ({
  heights: [720],
  ...f,
  poster: `/media/video/${f.slug}.jpg`,
  uploaded: "2026-11-19",
});

export const FILMS = {
  aDay: film({
    slug: "a-day-at-st-hughs",
    kicker: "The film",
    title: "A day at St Hugh's",
    summary: "Familiar faces, a question in class, the library, the café and the football pitch: a day on campus in Vientiane.",
    seconds: 121,
    heights: [720, 1080],
    subtitles: "English",
  }),
  campusTour: film({
    slug: "campus-tour",
    kicker: "Campus",
    title: "A tour of the campus",
    summary: "The library, common room, gardens, computer room, dining room, hospitality simulation rooms and the café.",
    seconds: 53,
    heights: [720, 1080],
  }),
  orientation: film({
    slug: "orientation-day-highlights",
    kicker: "Student life",
    title: "Orientation day",
    summary: "The first morning: welcomes from the academic team, introductions, counselling and lunch together.",
    seconds: 32,
  }),
  donMckay: film({
    slug: "meet-the-teacher-don-mckay",
    kicker: "Meet the teacher · Episode 1",
    title: "Professor Donald Mckay",
    summary: "Our English for Academic Purposes teacher on the NCUK programme, critical thinking and how his classes work.",
    seconds: 75,
    subtitles: "Lao",
  }),
  toulany: film({
    slug: "meet-the-teacher-global-studies",
    kicker: "Meet the teacher · Episode 2",
    title: "Professor Toulany Thavisay",
    summary: "Our Global Studies teacher on how he teaches, why it matters and what students take from it.",
    seconds: 146,
    subtitles: "Lao",
  }),
  newZealandDay: film({
    slug: "ncuk-new-zealand-application-day",
    kicker: "NCUK · New Zealand",
    title: "New Zealand application day",
    summary: "New Zealand universities on campus: talks, a haka, and students applying face to face with admissions staff.",
    seconds: 54,
  }),
  ncukLao: film({
    slug: "ncuk-foundation-year-lao",
    kicker: "NCUK explained",
    title: "The International Foundation Year",
    summary: "What the NCUK Foundation Year is, what you study and how it leads to university.",
    seconds: 137,
    subtitles: "Lao",
  }),
  ncukEnglish: film({
    slug: "ncuk-foundation-year-english",
    kicker: "NCUK explained",
    title: "The International Foundation Year",
    summary: "What the NCUK Foundation Year is, what you study and how it leads to university.",
    seconds: 163,
    subtitles: "English",
  }),
  tradeEnvoy: film({
    slug: "uk-trade-envoy-visit",
    kicker: "News",
    title: "A visit from the UK Prime Minister's Trade Envoy",
    summary: "St Hugh's welcomed H.E. Matt Western MP, the UK Prime Minister's Trade Envoy, to meet students and staff.",
    seconds: 83,
  }),
} satisfies Record<string, Film>;

export type FilmKey = keyof typeof FILMS;

/** Every film, in the order the films page shows them. */
export const ALL_FILMS: Film[] = [
  FILMS.aDay,
  FILMS.campusTour,
  FILMS.orientation,
  FILMS.donMckay,
  FILMS.toulany,
  FILMS.ncukLao,
  FILMS.newZealandDay,
  FILMS.tradeEnvoy,
];

/** What a page shows: a lead film (optionally in several subtitle versions) and any others beside it. */
export type FilmSet = { lead: Film; versions?: Film[]; more?: Film[] };

/** Films on programme and destination pages, by slug. */
export const FILMS_FOR_PROGRAMME: Record<string, FilmSet> = {
  "ncuk-international-foundation-year": { lead: FILMS.ncukLao, versions: [FILMS.ncukLao, FILMS.ncukEnglish], more: [FILMS.donMckay] },
};
export const FILMS_FOR_DESTINATION: Record<string, FilmSet> = {
  "new-zealand": { lead: FILMS.newZealandDay },
};

export function filmSrc(film: Film, height: 720 | 1080 = 720): string {
  return `/video/${film.slug}-${film.heights.includes(height) ? height : 720}p.mp4`;
}

/** "2:01" */
export function filmLength(seconds: number): string {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
