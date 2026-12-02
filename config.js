/*
  EDIT THIS FILE FIRST. Everything personal or legally sensitive lives here.

  admittedInUS
    Leave false until you are admitted to a U.S. bar (or work under a DOJ-accredited
    organization). Only then should the site say you can give U.S. immigration legal
    advice or represent people. While false, the site presents itself as general
    education only.

  consultationsOpen
    false -> buttons say "Ask a question" and no consultations or fees are offered.
    true  -> buttons say "Book a consultation". Only set true once admittedInUS is true.

  showFeedback
    false -> the feedback section is removed from the page.
    Only turn on with real feedback from real clients who agreed to be quoted.
*/
window.SITE = {
  name: "Gulnara Toregeldi",
  email: "gulnaratoregeldi@gmail.com",
  bioUrl: "https://gulnaraattorney.github.io/bio/",

  admittedInUS: false,
  consultationsOpen: false,
  showFeedback: false,

  // Shown under every pathway. Edit to match your real status.
  statusNote:
    "This site is general education, not legal advice. I am a Kazakhstan-qualified attorney and I am not currently offering U.S. immigration legal representation.",

  // Languages you work in at a professional level. Add others only if that is true.
  languages: ["Kazakh", "Russian", "English"],

  // Communities you want to reach. Wording is yours to change.
  communities: [
    "Kazakh", "Kyrgyz", "Uzbek", "Tajik", "Ukrainian", "Turkish",
    "Armenian", "Chechen", "and other Russian-speaking communities"
  ],

  // Real feedback only: { quote: "...", name: "First name or initials", note: "e.g. EB-2 NIW client" }
  feedback: []
};
