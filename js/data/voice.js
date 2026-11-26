// ============================================================
//  CHAKRA CORE – voice.js  (data layer)
//  Voice script.  All lines under 10 words per spec Section 8.
// ============================================================

export const VOICE_LINES = [
  { id: 'nar_intro', char: 'nar', name: 'Naruto',    line: "Hey! Ready to become a shinobi?" },
  { id: 'nar_m1',    char: 'nar', name: 'Naruto',    line: "Clones, assemble! Each one has a job." },
  { id: 'nar_good',  char: 'nar', name: 'Naruto',    line: "Yes! That's the right clone!" },
  { id: 'nar_bad',   char: 'nar', name: 'Naruto',    line: "Oops! Wrong clone, try the next!" },
  { id: 'kak_path',  char: 'kak', name: 'Kakashi',   line: "Observe first, then choose." },
  { id: 'kak_scan',  char: 'kak', name: 'Kakashi',   line: "Look beneath the label." },
  { id: 'kak_m3',    char: 'kak', name: 'Kakashi',   line: "Two of these are worth your time." },
  { id: 'shi_m2',    char: 'shi', name: 'Shikamaru', line: "Keep your private scrolls on your laptop." },
  { id: 'shi_wifi',  char: 'shi', name: 'Shikamaru', line: "No internet? Local features keep running." },
  { id: 'shi_big',   char: 'shi', name: 'Shikamaru', line: "Huge jobs? The cloud still helps." },
  { id: 'shi_end',   char: 'shi', name: 'Shikamaru', line: "A plan beats a shiny box." },
  { id: 'sas_boss',  char: 'sas', name: 'Sasuke',    line: "Don't be dazzled by the flash." },
  { id: 'sas_hit',   char: 'sas', name: 'Sasuke',    line: "Break the illusion. Now." },
  { id: 'sas_win',   char: 'sas', name: 'Sasuke',    line: "Not bad, apprentice." },
  { id: 'nar_win',   char: 'nar', name: 'Naruto',    line: "You did it! Show this scroll in the store!" },
];

/** Look up a voice line by id */
export function getLine (id) {
  return VOICE_LINES.find(v => v.id === id) || null;
}

export default VOICE_LINES;
