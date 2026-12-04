/*
  EDIT THIS FILE FIRST. Everything personal or legally sensitive lives here.

  admittedInUS
    false -> the site calls itself a guide and says it is general education.
    true  -> the site switches to "law firm" wording and shows the "Available" badge.
             Only set this to true once you are actually admitted to a U.S. bar
             (or work under a DOJ-accredited organization), and then fill in
             statusNote below with your real admission details.

  demoBanner
    true -> shows a thin banner at the top: "Course project prototype..."
            Use this if you present the site for class with admittedInUS set to true,
            so nobody can mistake the prototype for an operating practice.

  consultationsOpen
    Buttons say "Book a consultation" instead of "Ask a question". Only use with admittedInUS.

  feedback
    Quotes from real people who agreed to be named. The section appears only when
    this list has at least one entry. Do not paste invented or edited-up quotes.
*/
window.SITE = {
  name: "Gulnara Toregeldi",
  email: "gulnaratoregeldi@gmail.com",
  bioUrl: "https://gulnaraattorney.github.io/bio/",

  admittedInUS: false,
  consultationsOpen: false,
  demoBanner: false,

  demoText:
    "Course project prototype. This is a demonstration site, not an operating law practice.",

  // Shown under every pathway and in the footer. Edit to match your real status.
  statusNote:
    "This site is general education, not legal advice. I am licensed to practice law in Kazakhstan. I am not currently admitted to practice in the United States, so I do not offer U.S. immigration legal representation.",

  // Once you are admitted, replace with your real details, e.g.
  // "Licensed to practice law in Connecticut (Juris No. ____). Attorney advertising."
  statusNotePractice:
    "[Add your U.S. bar admission here, e.g. state and year.] I am also licensed to practice law in Kazakhstan.",

  languages: ["Kazakh", "Russian", "English"],

  communities: [
    "Kazakh", "Kyrgyz", "Uzbek", "Tajik", "Ukrainian", "Turkish",
    "Armenian", "Chechen", "and other Russian-speaking communities"
  ],

  // The four-language welcome. "education" is used while admittedInUS is false.
  welcome: {
    education: {
      en: "Welcome to Gulnara's immigration guide!",
      ru: "Добро пожаловать в иммиграционный путеводитель Гульнары!",
      kk: "Гүлнараның иммиграциялық нұсқаулығына қош келдіңіз!",
      tr: "Gulnara'nın göçmenlik rehberine hoş geldiniz!"
    },
    practice: {
      en: "Welcome to Gulnara's immigration law firm!",
      ru: "Добро пожаловать в иммиграционную юридическую фирму Гульнары!",
      kk: "Гүлнараның иммиграциялық заң фирмасына қош келдіңіз!",
      tr: "Gulnara'nın göçmenlik hukuku bürosuna hoş geldiniz!"
    }
  },

  // Real feedback only: { quote: "...", name: "First name or initials", note: "e.g. EB-2 NIW client" }
  feedback: []
};
