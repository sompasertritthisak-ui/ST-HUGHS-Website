/**
 * Photographs of St Hugh's students used on the homepage. All come from the college's own photo library (pCloud,
 * "St Hughs College") and were checked frame by frame: nothing shows BUV branding (the Completion & Progression
 * Celebration 2026 stage banner carried the BUV logo, so no shot of that backdrop is used). Captions name the
 * occasion only — never a student's name or words we do not have.
 * Exported at 1600 px on the long edge, so they are served as they are (Cloudflare has no image optimiser here).
 */
export type StudentPhoto = {
  src: string;
  alt: string;
  /** The occasion, as the photo library files it. */
  caption: string;
  width: number;
  height: number;
  /** object-position for crops. */
  position?: string;
};

const photo = (p: StudentPhoto) => p;

export const STUDENTS = {
  graduate: photo({
    src: "/media/students/progression-graduate.jpg",
    alt: "A smiling St Hugh's graduate in cap and gown",
    caption: "Completion & Progression Celebration 2026",
    width: 1600,
    height: 1600,
    position: "50% 30%",
  }),
  celebrate: photo({
    src: "/media/students/progression-celebrate.jpg",
    alt: "St Hugh's graduates in gowns cheering together",
    caption: "Completion & Progression Celebration 2026",
    width: 1600,
    height: 1600,
    position: "50% 40%",
  }),
  friends: photo({
    src: "/media/students/progression-friends.jpg",
    alt: "A group of St Hugh's students posing together after the ceremony",
    caption: "Completion & Progression Celebration 2026",
    width: 1600,
    height: 1600,
    position: "50% 45%",
  }),
  ceremony: photo({
    src: "/media/students/ceremony-students.jpg",
    alt: "St Hugh's students in blazers waiting for the ceremony to begin",
    caption: "Completion & Progression Celebration 2026",
    width: 1600,
    height: 1600,
    position: "35% 50%",
  }),
  lineUp: photo({
    src: "/media/students/ceremony-line-up.jpg",
    alt: "St Hugh's students lined up in blazers and gowns at the ceremony",
    caption: "Completion & Progression Celebration 2026",
    width: 1600,
    height: 1600,
    position: "30% 50%",
  }),
  classFocus: photo({
    src: "/media/students/first-day-class.jpg",
    alt: "St Hugh's students in uniform listening in class",
    caption: "First day at St Hugh's, September 2026",
    width: 1600,
    height: 1067,
    position: "70% 50%",
  }),
  classRow: photo({
    src: "/media/students/first-day-row.jpg",
    alt: "A row of St Hugh's students with tablets in a classroom",
    caption: "First day at St Hugh's, September 2026",
    width: 1600,
    height: 1067,
    position: "60% 50%",
  }),
  lounge: photo({
    src: "/media/students/student-lounge.jpg",
    alt: "St Hugh's students talking with staff in the student lounge",
    caption: "Student life on campus",
    width: 1600,
    height: 989,
    position: "50% 55%",
  }),
} satisfies Record<string, StudentPhoto>;
