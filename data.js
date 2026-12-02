/*
  Pathway content. General information only. Immigration rules, fees and waiting times
  change often, so keep wording general and send readers to official sources for numbers.
  To add a pathway: copy a block, give it a new id, and (if it is a temporary visa)
  list the ids it leads to in leadsTo.
*/
window.GROUPS = {
  core:    { label: "The destination" },
  work:    { label: "Through work or talent" },
  family:  { label: "Through family" },
  protect: { label: "Through protection" },
  lottery: { label: "Through the lottery" },
  temp:    { label: "Temporary visa" }
};

window.NODES = [
  {
    id: "citizen", group: "core", emoji: "🗽", anim: "pop",
    name: "U.S. citizenship", tag: "The top of the tree.",
    forWho: "Green card holders who have lived in the U.S. long enough and meet the requirements.",
    how: [
      "Hold a green card for 5 years (3 years if you are married to a U.S. citizen and living with them).",
      "Show continuous residence and that you were physically in the U.S. for about half that time.",
      "File Form N-400.",
      "Fingerprints, an interview, and an English and civics test.",
      "Take the oath. After that you can apply for a U.S. passport."
    ],
    example: "Someone who came as a student, got a green card through work, and has now lived here for five years.",
    watch: [
      "Long trips abroad can break continuous residence.",
      "Past arrests or old problems can affect \"good moral character\". Get them reviewed before you file, not after."
    ],
    forms: "N-400"
  },
  {
    id: "greencard", group: "core", emoji: "🪪", anim: "bob",
    name: "Green card", tag: "The trunk. Almost every path passes through here.",
    forWho: "People who are allowed to live and work in the U.S. permanently.",
    how: [
      "Someone files a petition for you (an employer or a family member), or you self-petition in categories that allow it.",
      "If your category has a waiting list, wait for a visa number. The monthly Visa Bulletin shows where the line stands.",
      "Apply for the green card from inside the U.S. (Form I-485) or through a U.S. consulate abroad.",
      "Interview if required, then a decision."
    ],
    example: "A person approved through any branch below. The branch decides how long the wait is and what you must prove.",
    watch: [
      "Spending long periods outside the U.S. can be treated as giving up your residence.",
      "A green card based on a marriage of less than two years is first conditional. You must file again to remove the conditions."
    ],
    forms: "I-485 (inside the U.S.), DS-260 (consular processing)"
  },

  /* ---------- WORK ---------- */
  {
    id: "eb1", group: "work", emoji: "🏆", anim: "pop",
    name: "EB-1", tag: "Top of your field, or a multinational manager.",
    forWho: "People with extraordinary ability, outstanding professors and researchers, and managers or executives transferred by a multinational company.",
    how: [
      "EB-1A (extraordinary ability) can be a self-petition. No employer and no labor certification.",
      "EB-1B (professors and researchers) and EB-1C (multinational managers) need an employer.",
      "File Form I-140 with evidence that shows sustained acclaim or a qualifying managerial role.",
      "Then apply for the green card."
    ],
    example: "A researcher with major publications and citations, or a manager moved from a foreign office to its U.S. branch.",
    watch: [
      "It is about documented evidence. A strong CV alone is not enough.",
      "Weak or padded evidence is the most common reason these are denied."
    ],
    forms: "I-140, I-485"
  },
  {
    id: "eb2", group: "work", emoji: "🧑‍💻", anim: "bob",
    name: "EB-2", tag: "Advanced degree or exceptional ability, with an employer.",
    forWho: "Professionals with a master's degree or higher (or a bachelor's plus five years of progressive experience), or people with exceptional ability.",
    how: [
      "An employer sponsors you.",
      "The employer usually gets a PERM labor certification first, to show no qualified U.S. worker is available.",
      "The employer files Form I-140.",
      "When your priority date is current, you apply for the green card."
    ],
    example: "A software engineer with a master's degree whose company decides to sponsor.",
    watch: [
      "Waiting times depend on your country of birth and the Visa Bulletin.",
      "You generally need to keep a valid status while you wait. Plan the sequence early."
    ],
    forms: "PERM (ETA-9089), I-140, I-485"
  },
  {
    id: "niw", group: "work", emoji: "🔬", anim: "wiggle",
    name: "EB-2 NIW", tag: "National interest waiver. No employer needed.",
    forWho: "Professionals whose work has substantial merit and national importance to the U.S., and who are well positioned to advance it.",
    how: [
      "You self-petition. No job offer and no labor certification.",
      "File Form I-140 showing the three Dhanasar factors: substantial merit and national importance, well positioned to advance the work, and that waiving the job offer benefits the U.S.",
      "Then apply for the green card."
    ],
    example: "A scientist, engineer, doctor or policy expert whose specific work serves a U.S. interest.",
    watch: [
      "It is a judgment call by the officer, so the petition must tell a clear, specific story.",
      "Being in the U.S. in valid status while you wait matters. Do not leave this to the end."
    ],
    forms: "I-140, I-485"
  },
  {
    id: "eb3", group: "work", emoji: "🛠️", anim: "wiggle",
    name: "EB-3", tag: "Skilled workers, professionals and other workers.",
    forWho: "Skilled workers (at least two years of training or experience), professionals with a bachelor's degree, and other workers.",
    how: [
      "An employer sponsors you.",
      "The employer completes PERM labor certification.",
      "The employer files Form I-140.",
      "When your priority date is current, you apply for the green card."
    ],
    example: "A software engineer with a bachelor's degree, a nurse, or a skilled tradesperson with an employer ready to sponsor.",
    watch: [
      "Some people qualify for EB-2 and EB-3 at the same time. Which is better depends on the Visa Bulletin for your country.",
      "Your job offer is the foundation. If the employer changes plans, the case can stall."
    ],
    forms: "PERM (ETA-9089), I-140, I-485"
  },
  {
    id: "eb5", group: "work", emoji: "💼", anim: "float",
    name: "EB-5", tag: "Invest and create U.S. jobs.",
    forWho: "Investors who put capital into a U.S. business that creates jobs.",
    how: [
      "Invest in a new commercial enterprise, directly or through a regional center project.",
      "The investment must create at least 10 full-time U.S. jobs.",
      "File Form I-526 or I-526E, then apply for a conditional green card.",
      "Later, file to remove the conditions."
    ],
    example: "An entrepreneur investing in a project in an area designated for a lower investment amount.",
    watch: [
      "Investors must show the money came from a lawful source. This is examined closely.",
      "The investment is at risk. Never decide on a promotional pitch alone."
    ],
    forms: "I-526 / I-526E, I-485, I-829"
  },

  /* ---------- FAMILY ---------- */
  {
    id: "family-ir", group: "family", emoji: "💍", anim: "pop",
    name: "Immediate relative", tag: "Spouse, child or parent of a U.S. citizen.",
    forWho: "Spouses of U.S. citizens, unmarried children under 21, and parents of citizens who are 21 or older.",
    how: [
      "The U.S. citizen files Form I-130 for you.",
      "There is no annual cap and no waiting list for this category.",
      "If you are in the U.S. and eligible, you file for the green card at the same time or after. Otherwise you process through a consulate.",
      "Interview and decision."
    ],
    example: "A person who marries a U.S. citizen and builds a real life together.",
    watch: [
      "The relationship must be genuine. Officers look hard at evidence of a shared life.",
      "How you entered the U.S. and your status history can change what is possible. Check before filing anything."
    ],
    forms: "I-130, I-485, I-864"
  },
  {
    id: "family-pref", group: "family", emoji: "👨‍👩‍👧", anim: "bob",
    name: "Family preference", tag: "Other relatives. Expect a wait.",
    forWho: "Adult children of citizens, spouses and children of green card holders, married children of citizens, and siblings of adult citizens.",
    how: [
      "The U.S. citizen or green card holder files Form I-130.",
      "You get a priority date and wait for it to become current in the Visa Bulletin.",
      "Then you apply for the green card or process through a consulate."
    ],
    example: "A citizen sponsoring a sibling. These waits can be many years.",
    watch: [
      "Waits vary a lot by category and country.",
      "Your own status while you wait is separate from the petition. A pending petition does not by itself let you stay or work."
    ],
    forms: "I-130, I-485 or DS-260"
  },

  /* ---------- PROTECTION ---------- */
  {
    id: "asylum", group: "protect", emoji: "🕊️", anim: "float",
    name: "Asylum", tag: "Protection if you fear harm at home.",
    forWho: "People in the U.S. who were persecuted, or fear persecution, because of race, religion, nationality, political opinion, or membership in a particular social group.",
    how: [
      "Apply on Form I-589, generally within one year of your last arrival (there are exceptions).",
      "Applying with USCIS is \"affirmative\". If you are in removal proceedings you ask the immigration judge instead.",
      "Interview or hearing, where your testimony and evidence matter most.",
      "If granted, you may apply for a green card after one year as an asylee."
    ],
    example: "Someone who was threatened for their political activity and cannot safely return.",
    watch: [
      "The one-year deadline is easy to miss and hard to repair.",
      "Your account must be accurate and consistent. Wrong or exaggerated claims can seriously harm you. Get qualified help."
    ],
    forms: "I-589, I-485"
  },
  {
    id: "vawa", group: "protect", emoji: "🛡️", anim: "wiggle",
    name: "VAWA", tag: "For people abused by a U.S. citizen or green card holder family member.",
    forWho: "Abused spouses, children and parents of U.S. citizens, and abused spouses and children of green card holders.",
    how: [
      "You file a self-petition on Form I-360. The abuser is not asked to help and is not notified.",
      "You show the relationship, the abuse, and good moral character.",
      "If approved, you can apply for a green card."
    ],
    example: "A spouse who is controlled and abused by a U.S. citizen partner and has no way to fix their status.",
    watch: [
      "If you are in danger, call 911. The National Domestic Violence Hotline is 1-800-799-7233.",
      "Your evidence and safety plan matter. Talk to a qualified advocate or lawyer."
    ],
    forms: "I-360, I-485"
  },
  {
    id: "utvisa", group: "protect", emoji: "🤝", anim: "bob",
    name: "U and T visas", tag: "For victims of certain crimes and of trafficking.",
    forWho: "U visa: victims of certain crimes who suffered substantial harm and help law enforcement. T visa: victims of human trafficking.",
    how: [
      "U visa: law enforcement signs a certification (Form I-918 Supplement B), then you file Form I-918.",
      "T visa: you file Form I-914 and show you were trafficked and are cooperating, unless an exception applies.",
      "Both can lead to a green card later."
    ],
    example: "A worker whose employer held their passport and forced them to work.",
    watch: [
      "The U visa has a yearly cap and a long backlog.",
      "Reporting a crime can feel scary. Talk to a lawyer or victim advocate about your options first."
    ],
    forms: "I-918, I-914, I-485"
  },

  /* ---------- LOTTERY ---------- */
  {
    id: "lottery", group: "lottery", emoji: "🎟️", anim: "spin",
    name: "Diversity lottery", tag: "A free yearly draw for people from eligible countries.",
    forWho: "People born in countries that are eligible that year, with a high school education or two years of qualifying work experience.",
    how: [
      "Enter during the official registration window. The entry is free.",
      "If selected, you do not have a visa yet. You get the right to apply, and visa numbers are limited.",
      "Complete the application and interview before the fiscal year ends."
    ],
    example: "Someone who enters every year and finally sees their confirmation number selected.",
    watch: [
      "Enter only at the official U.S. State Department website. Anyone who charges you to enter, or promises to improve your odds, is a scam.",
      "The list of eligible countries changes. Check each year."
    ],
    forms: "DS-5501, DS-260"
  },

  /* ---------- TEMPORARY VISAS (the roots) ---------- */
  {
    id: "f1", group: "temp", emoji: "📚", anim: "bob",
    name: "F-1 student", tag: "Study first, plan the next step.",
    forWho: "Full-time students at U.S. schools approved to enroll international students.",
    how: [
      "The school issues an I-20 after you are admitted.",
      "Apply for the visa and enter the U.S.",
      "After your degree you can usually work on OPT. STEM degrees may qualify for an extension."
    ],
    example: "A graduate student who works on OPT and looks for an employer who will sponsor an H-1B.",
    watch: [
      "F-1 status has strict rules about enrollment and work. Small mistakes can end your status.",
      "Talk to the school's international office, and a lawyer before changing your plans."
    ],
    forms: "I-20, I-765 (OPT)",
    leadsTo: ["h1b", "o1", "niw"]
  },
  {
    id: "h1b", group: "temp", emoji: "💻", anim: "bob",
    name: "H-1B", tag: "Specialty work with an employer sponsor.",
    forWho: "Workers in jobs that require at least a bachelor's degree in a specific field.",
    how: [
      "An employer registers you in the annual selection. Not everyone is chosen.",
      "If selected, the employer files the petition.",
      "Status is granted for a limited number of years, with extensions."
    ],
    example: "A software engineer sponsored by a tech company.",
    watch: [
      "Rules and fees for H-1B have been changing. Check the current rules before you rely on a plan.",
      "H-1B allows you to pursue a green card at the same time."
    ],
    forms: "Registration, I-129",
    leadsTo: ["eb2", "eb3"]
  },
  {
    id: "o1", group: "temp", emoji: "🎤", anim: "wiggle",
    name: "O-1", tag: "For people with extraordinary ability.",
    forWho: "People at the top of their field in sciences, business, athletics, education, or the arts, including film and television.",
    how: [
      "A U.S. employer or agent files the petition.",
      "You show sustained national or international acclaim with evidence.",
      "There is no annual lottery."
    ],
    example: "A singer, an actor, or a scientist with strong recognition and a U.S. engagement lined up.",
    watch: [
      "Evidence and a clear itinerary or work plan matter.",
      "O-1 is a good bridge toward EB-1 or an NIW, but it is not a green card."
    ],
    forms: "I-129",
    leadsTo: ["eb1", "niw"]
  },
  {
    id: "l1", group: "temp", emoji: "🏢", anim: "float",
    name: "L-1", tag: "Transfer within a multinational company.",
    forWho: "Managers, executives and specialized-knowledge employees moved from a foreign office to a related U.S. office.",
    how: [
      "You must have worked for the foreign company for at least one continuous year in the last three.",
      "The company files the petition.",
      "L-1A (managers and executives) and L-1B (specialized knowledge) have different maximum stays."
    ],
    example: "A manager of a company's Almaty office transferred to its U.S. branch.",
    watch: [
      "The U.S. and foreign companies must be genuinely related.",
      "L-1A managers may be able to move to an EB-1C green card."
    ],
    forms: "I-129",
    leadsTo: ["eb1"]
  }
];
