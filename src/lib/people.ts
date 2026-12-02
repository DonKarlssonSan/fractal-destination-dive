import mandelbrotPortrait from "@/assets/mandelbrot_portrait.jpg.asset.json";
import juliaPortrait from "@/assets/julia_portrait.jpg.asset.json";
import juliaPhoto from "@/assets/julia_herglotz_photo.jpg.asset.json";

export type PersonNoteContent = {
  id: string;
  /** short label shown on the button itself */
  label: string;
  name: string;
  dates: string;
  role: string;
  /** square crop used in the button and the overlay header */
  thumb: string;
  thumbAlt: string;
  /** css object-position, to keep the face inside the square crop */
  thumbPosition: string;
  /** optional wider historical photo shown in the overlay body */
  fullPhoto?: string;
  fullPhotoAlt?: string;
  credit: string;
  paragraphs: string[];
};

export const mandelbrotPerson: PersonNoteContent = {
  id: "mandelbrot",
  label: "The inventor",
  name: "Benoît Mandelbrot",
  dates: "1924 – 2010",
  role: "Mathematician",
  thumb: mandelbrotPortrait.url,
  thumbAlt: "Portrait of Benoît Mandelbrot",
  thumbPosition: "center",
  credit: "Photo: Rama · Wikimedia Commons · CC BY-SA 2.0",
  paragraphs: [
    "Polish-born French mathematician who spent most of his career at IBM, where he had a computer to himself at a time when almost nobody did.",
    "He noticed that coastlines, mountains, clouds and galaxies are all crinkled in the same rough way — and that one simple rule, repeated over and over, can draw them. He called these shapes fractals and named the whole field in 1975.",
    "The set you are zooming into is his namesake: one formula, endless detail. He liked to say it was “old, yet at all moments new”.",
  ],
};

export const juliaPerson: PersonNoteContent = {
  id: "julia",
  label: "The inventor",
  name: "Gaston Julia",
  dates: "1893 – 1978",
  role: "Mathematician",
  thumb: juliaPortrait.url,
  thumbAlt: "Photograph of Gaston Julia seated with a dog",
  thumbPosition: "center",
  fullPhoto: juliaPhoto.url,
  fullPhotoAlt: "Gustav Herglotz and Gaston Julia seated on a bench with two dogs",
  credit:
    "Photo: Konrad Jacobs, Erlangen · Wikimedia Commons · CC BY-SA 2.0 — Julia on the right, with Gustav Herglotz",
  paragraphs: [
    "French mathematician who in 1918 published a 165-page memoir on the iteration of rational functions — much of it written while recovering from a First World War wound that destroyed most of his upper jaw.",
    "Fix a number c and iterate z → z² + c. Points whose orbit never runs off to infinity form the Julia set; everything else escapes. The boundary between the two is where all the structure lives, and it is exactly what you are zooming into here.",
    "With Pierre Fatou he founded the field almost single-handedly. The Mandelbrot set is in effect an index of his work: it sorts the values of c whose Julia set stays connected from those that shatter into dust.",
  ],
};
