import mandelbrotPortrait from "@/assets/mandelbrot_portrait.jpg.asset.json";
import juliaPortrait from "@/assets/julia_portrait.jpg.asset.json";
import juliaPhoto from "@/assets/julia_herglotz_photo.jpg.asset.json";
import mandelbulbThumb from "@/assets/mandelbulb_thumb.jpg.asset.json";
import mandelbulbValley from "@/assets/mandelbulb_valley.jpg.asset.json";
import newtonPortrait from "@/assets/newton-portrait.jpg.asset.json";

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

export const mandelbulbPerson: PersonNoteContent = {
  id: "mandelbulb",
  label: "The inventors",
  name: "The Mandelbulb",
  dates: "2009",
  role: "Daniel White & Paul Nylander",
  thumb: mandelbulbThumb.url,
  thumbAlt: "Render of the Mandelbulb, a bulbous 3D fractal sphere",
  thumbPosition: "center",
  fullPhoto: mandelbulbValley.url,
  fullPhotoAlt: "Interior view deep inside a Mandelbulb render, with ribbed cliffs and a glowing cyan gorge",
  credit:
    "Renders: PantheraLeo1359531 · Wikimedia Commons — bulb CC0, interior CC BY 4.0",
  paragraphs: [
    "In 2009 the British mathematician Daniel White worked out how to carry the Mandelbrot rule into three dimensions: the same habit of squaring and adding, applied to a point in space instead of a point on a page.",
    "That year Paul Nylander, an American software engineer, gave the shape its name and posted the first renders of it online. It spread in days — a sphere studded with smaller spheres, each of those studded with smaller ones still. The classic version bends each step's angle eight times over, which is why the bulb has eight lobes.",
    "Whether it is a true fractal is still an open question: the trick that makes the flat one endlessly detailed does not carry over cleanly into space, so the surface may smooth out if you could only zoom far enough. Nobody has zoomed deep enough to settle it — which is what the click-to-dive view here is for.",
  ],
};

export const newtonPerson: PersonNoteContent = {
  id: "newton",
  label: "The method",
  name: "Isaac Newton",
  dates: "1643 – 1727",
  role: "Mathematician & physicist",
  thumb: newtonPortrait.url,
  thumbAlt: "Isaac Newton in a 1689 portrait by Godfrey Kneller",
  thumbPosition: "center 28%",
  credit: "Portrait: Godfrey Kneller, 1689 · Wikimedia Commons · Public domain",
  paragraphs: [
    "Newton is remembered for gravity and the laws of motion. He also developed a way to solve equations by making a guess, improving it, and repeating. Joseph Raphson later published a related version; today it is called the Newton–Raphson method.",
    "Apply that method to complex numbers and color each starting point by the root it reaches. The colors form basins of attraction. Between them lie fractal boundaries: two almost identical guesses can end up at different roots.",
    "Newton never saw these pictures. Arthur Cayley investigated the complex-number problem in 1879, and computers later revealed its intricate patterns. These six classic examples use z³ − 1 through z⁸ − 1, zooming into verified, repeating points on their boundaries.",
  ],
};
