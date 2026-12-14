// Starter Grammar questions for Grammar Battle, taken from Moroccan 2BAC national
// English exams (2022 and 2026, normal and resit sessions) and their answer keys.
// They are saved as DRAFTS marked "sample": the teacher reviews them in Game Admin
// and publishes the ones to keep. Students never see a draft.
//
// Each entry is the same form the question editor sends (see gz_admin_build).
// build-grammar-seed.mjs turns this list into the SQL seed through the real
// gz_admin_build, so the saved rows are exactly what the editor would save.
//
// "src" names the exam paper; it is added to the explanation.

const EXAMS = {
  A22N: "2022 national exam, Arts, normal session",
  A22R: "2022 national exam, Arts, resit session",
  H22N: "2022 national exam, Human Sciences, normal session",
  H22R: "2022 national exam, Human Sciences, resit session",
  S22N: "2022 national exam, Sciences, normal session",
  S22R: "2022 national exam, Sciences, resit session",
  H26R: "2026 national exam, Human Sciences, resit session",
  A26R: "2026 national exam, Arts, resit session",
  S26N: "2026 national exam, Sciences, normal session",
};

const mc = (prompt, options, explanation) => ({ qtype: "multiple_choice", prompt, options, correct: 0, explanation });
const pick = (prompt, options, explanation) => ({ qtype: "fill_blank", prompt, options, correct: 0, explanation });
const typed = (prompt, answers, explanation) => ({ qtype: "fill_blank", prompt, answers, explanation });
const tf = (prompt, truth, explanation) => ({ qtype: "true_false", prompt, truth: truth ? "true" : "false", explanation });
const order = (tokens, explanation) => ({ qtype: "sentence_order", prompt: "Put the words in the right order.", tokens, explanation });

// [unit, difficulty, source, question]. The correct option is always written first:
// the game shuffles the options for students.
const LIST = [
  // Unit 1 · Gifts of Youth
  [1, "easy", "A26R", pick("Young volunteers are excited ___ to their community service.", ["to contribute", "contributing", "contribute"],
    "After the adjective \"excited\" we use the to-infinitive: excited to contribute.")],
  [1, "easy", "A22R", pick("Bill is thinking of ___ the police after graduating from college.", ["joining", "to join", "join"],
    "After a preposition (of) the verb takes -ing: thinking of joining.")],
  [1, "medium", "S22R", typed("Many students are interested in ___ (join) our yoga club.", ["joining"],
    "\"Interested in\" ends with a preposition, so the verb takes -ing: interested in joining.")],
  [1, "medium", "S26N", mc("Choose the correct sentence.", [
      "The player who scored the first goal in today's match won the Ballon d'Or last year.",
      "The player which scored the first goal in today's match won the Ballon d'Or last year.",
      "The player whose scored the first goal in today's match won the Ballon d'Or last year."],
    "\"The player\" is a person, so the relative pronoun is \"who\" (not \"which\", used for things).")],
  [1, "hard", "S26N", mc("The athlete had a leg injury. Still, he won the championship. → Although …", [
      "Although the athlete had a leg injury, he won the championship.",
      "Although the athlete's leg injury, he won the championship.",
      "Although the athlete had a leg injury, but he won the championship."],
    "\"Although\" is followed by a full clause (subject + verb) and we do not add \"but\" in the other part of the sentence.")],
  [1, "hard", "H22R", typed("Jamal didn't come to the meeting yesterday. He ___ (might / forget) about it.", ["might have forgotten"],
    "To guess about the past we use modal + have + past participle: might have forgotten.")],

  // Unit 2 · Humour
  [2, "easy", "A22N", pick("Albert: How ___ your visit to the zoo yesterday? Betty: Great!", ["was", "is", "has been"],
    "\"Yesterday\" is a finished time in the past, so we use the past simple: was.")],
  [2, "easy", "A22N", order(["The pickpocket", "admitted", "stealing", "the old lady's", "mobile phone."],
    "\"Admit\" is followed by -ing: admitted stealing.")],
  [2, "medium", "S22N", pick("Avatar is a science fiction movie that ___ by James Cameron.", ["was directed", "was directing", "directed"],
    "The movie did not direct anything: it is passive, be + past participle: was directed.")],
  [2, "medium", "A22R", pick("Last night, Suzie ___ a movie when she heard a terrible noise coming from the kitchen.", ["was watching", "watched", "has watched"],
    "A longer action in progress (past continuous: was watching) is interrupted by a short one (past simple: heard).")],
  [2, "hard", "A22N", typed("Unfortunately they ___ (already / feed) the animals when we got to the zoo.", ["had already fed"],
    "The feeding happened before another past action (we got there), so we use the past perfect: had already fed.")],
  [2, "hard", "A22N", mc("They didn't go to the party because they didn't know about it. → If …", [
      "If they had known about the party, they would have gone to it.",
      "If they knew about the party, they would go to it.",
      "If they had known about the party, they would go to it."],
    "An imaginary past (third conditional): If + past perfect, would have + past participle.")],

  // Unit 3 · Education
  [3, "easy", "A26R", pick("___ Anir missed the last training, he finds it challenging to use the new company's platform.", ["Because", "Despite", "Due to"],
    "A full clause (Anir missed…) follows, so we need the conjunction \"because\". \"Due to\" and \"despite\" are followed by a noun.")],
  [3, "easy", "H22N", mc("The participants will take the oral exams individually. → The oral exams …", [
      "The oral exams will be taken individually by the participants.",
      "The oral exams will take individually by the participants.",
      "The oral exams will be take individually by the participants."],
    "Future passive: will + be + past participle (taken).")],
  [3, "medium", "A22R", mc("Hassan stayed at home because he was sick. → Due to …", [
      "Due to his sickness, Hassan stayed at home.",
      "Due to he was sick, Hassan stayed at home.",
      "Due to sick, Hassan stayed at home."],
    "\"Due to\" is followed by a noun or noun phrase (his sickness), not by a clause.")],
  [3, "medium", "H22N", mc("\"Call me as soon as possible,\" said my friend. → My friend …", [
      "My friend asked me to call him as soon as possible.",
      "My friend asked me call him as soon as possible.",
      "My friend asked me that I call me as soon as possible."],
    "A reported request: ask + person + to-infinitive.")],
  [3, "hard", "S22N", mc("I wasn't hired for the job because I didn't do well in the interview. → I wish …", [
      "I wish I had done well in the interview.",
      "I wish I did well in the interview.",
      "I wish I have done well in the interview."],
    "A regret about the past: wish + past perfect (had done).")],
  [3, "hard", "A26R", order(["If Idder", "had checked", "the conference schedule early,", "he", "wouldn't have missed", "the first presentation."],
    "Third conditional: If + past perfect (had checked), would/wouldn't have + past participle.")],

  // Unit 4 · Sustainable Development
  [4, "easy", "H22R", mc("The fire destroyed the whole forest. → The whole forest …", [
      "The whole forest was destroyed by the fire.",
      "The whole forest destroyed by the fire.",
      "The whole forest was destroying by the fire."],
    "Past passive: was/were + past participle (destroyed).")],
  [4, "easy", "A26R", tf("\"Due to\" can be followed directly by a full clause, as in \"Due to the environment is degraded, animals lose their habitats.\"", false,
    "\"Due to\" is followed by a noun: \"Due to environmental degradation, some animals have lost their natural habitats.\"")],
  [4, "medium", "H26R", typed("By 2050, renewable energy ___ (replace) most fossil fuels.", ["will have replaced"],
    "\"By + a future time\" shows an action finished before then: future perfect, will have + past participle.")],
  [4, "medium", "A22R", pick("They have been working on this road for a long time. They ___ it by the time we come back next summer.", ["will have repaired", "have repaired", "had repaired"],
    "Finished before a future moment (by the time we come back): future perfect, will have repaired.")],
  [4, "medium", "A26R", order(["Due to", "environmental degradation,", "some animals", "have lost", "their natural habitats."],
    "\"Due to\" + noun phrase, then the main clause in the present perfect (have lost).")],
  [4, "hard", "S26N", mc("The hotel closed down because there weren't many tourists visiting the city. → If …", [
      "If there had been many tourists visiting the city, the hotel wouldn't have closed down.",
      "If there were many tourists visiting the city, the hotel wouldn't have closed down.",
      "If there had been many tourists visiting the city, the hotel won't close down."],
    "The past cannot change: third conditional, If + had been…, wouldn't have + past participle.")],

  // Unit 5 · Women & Power
  [5, "easy", "H22R", pick("Our school has decided to include more females in the school councils ___ promote gender equity.", ["in order to", "so that", "because of"],
    "Purpose before a verb: in order to + base verb. \"So that\" needs a clause; \"because of\" gives a reason.")],
  [5, "medium", "H22N", pick("The person with ___ I am working on the project is very serious.", ["whom", "who", "which"],
    "After a preposition (with) we use \"whom\" for people.")],
  [5, "medium", "A22R", mc("\"Don't eat the food on the table!\" the mother told her son. → The mother ordered …", [
      "The mother ordered her son not to eat the food on the table.",
      "The mother ordered her son don't eat the food on the table.",
      "The mother ordered her son to not eating the food on the table."],
    "A reported negative order: order + person + not to + base verb.")],
  [5, "medium", "A22N", tf("\"I'm going to visit Janelle in hospital,\" Nancy said. → Nancy said that she is going to visit Janelle in hospital.", false,
    "In reported speech the tense moves back: \"am going to\" becomes \"was going to\": Nancy said that she was going to visit Janelle in hospital.")],
  [5, "hard", "S22N", mc("Rachid takes care of the baby because he wants his wife to focus on her studies. → Rachid takes care of the baby so that …", [
      "Rachid takes care of the baby so that his wife can focus on her studies.",
      "Rachid takes care of the baby so that his wife to focus on her studies.",
      "Rachid takes care of the baby so that focusing his wife on her studies."],
    "Purpose with a new subject: so that + subject + can/could + base verb.")],
  [5, "hard", "S22R", mc("The journal rejected Amal's article because she used impolite language. → The journal wouldn't have …", [
      "The journal wouldn't have rejected Amal's article if she hadn't used impolite language.",
      "The journal wouldn't have rejected Amal's article if she didn't use impolite language.",
      "The journal wouldn't have rejected Amal's article if she hasn't used impolite language."],
    "Third conditional: would(n't) have + past participle, if + past perfect (hadn't used).")],

  // Unit 6 · Cultural Values
  [6, "easy", "H26R", pick("The family can't afford ___ a new house.", ["to buy", "buying", "buy"],
    "\"Afford\" is followed by the to-infinitive: can't afford to buy.")],
  [6, "easy", "A22R", pick("The Glass Room, ___ the party was held, is usually used for wedding ceremonies.", ["where", "which", "who"],
    "For a place followed by a full clause (the party was held), we use \"where\".")],
  [6, "medium", "S22R", mc("They will clean the room after the party. → The room …", [
      "The room will be cleaned after the party.",
      "The room will clean after the party.",
      "The room will be clean after the party."],
    "Future passive: will be + past participle (cleaned).")],
  [6, "medium", "S22N", typed("I ___ (live) in this area since I was a boy.", ["have lived", "have been living"],
    "\"Since\" + a starting point in the past, and the action continues now: present perfect (have lived / have been living).")],
  [6, "hard", "S22R", typed("The book was cheap, yet it did not sell well. → The book did not sell well in spite of ___ cheap.", ["being"],
    "\"In spite of\" is followed by a noun or an -ing form: in spite of being cheap.")],
  [6, "hard", "S22R", order(["The neighbor", "wanted to know", "if", "Amina", "had called", "the doctor."],
    "A reported yes/no question: if/whether + subject + verb (no question order), and the past simple moves back to the past perfect.")],

  // Unit 7 · Citizenship
  [7, "easy", "H26R", pick("A campaign against online bullying ___ by the school.", ["was launched", "launched", "was launching"],
    "The campaign did not launch anything: past passive, was + past participle.")],
  [7, "easy", "A22R", tf("\"The police are looking for the man which broke into the museum.\" This sentence is correct.", false,
    "\"The man\" is a person, so we use \"who\": the man who broke into the museum.")],
  [7, "medium", "A26R", mc("The association has raised millions of dollars for needy children. → Millions of dollars …", [
      "Millions of dollars have been raised for needy children by the association.",
      "Millions of dollars has raised for needy children by the association.",
      "Millions of dollars have been raising for needy children by the association."],
    "Present perfect passive: have/has been + past participle (raised).")],
  [7, "medium", "H26R", mc("\"I will not participate in the competition,\" said Jamal. → Jamal refused …", [
      "Jamal refused to participate in the competition.",
      "Jamal refused participating in the competition.",
      "Jamal refused that he will not participate in the competition."],
    "\"Refuse\" is followed by the to-infinitive: refused to participate.")],
  [7, "medium", "S22N", mc("\"If I were you, I would contribute to charity work,\" Ahmed said to his friend. → Ahmed advised …", [
      "Ahmed advised his friend to contribute to charity work.",
      "Ahmed advised his friend contributing to charity work.",
      "Ahmed advised to his friend that contribute to charity work."],
    "\"If I were you, I would…\" is advice: advise + person + to-infinitive.")],
  [7, "hard", "H22R", typed("___ working hard yesterday, we didn't finish the preparations for the party.", ["Despite", "In spite of"],
    "Contrast before an -ing form: despite / in spite of + -ing.")],

  // Unit 8 · International Organisations
  [8, "easy", "H22R", pick("The team dismissed the coach ___ his poor performance during the last African Cup.", ["because of", "although", "therefore"],
    "A reason followed by a noun phrase (his poor performance): because of.")],
  [8, "easy", "A26R", pick("The training center ___ the event will take place is fully booked.", ["where", "who", "which"],
    "A place followed by a full clause (the event will take place): where.")],
  [8, "medium", "A22N", mc("They don't make these products in our country. → These products …", [
      "These products are not made in our country.",
      "These products don't made in our country.",
      "These products are not make in our country."],
    "Present passive: am/is/are (not) + past participle (made).")],
  [8, "medium", "H22N", typed("Third world countries are looking forward to ___ (have) all their populations vaccinated.", ["having"],
    "In \"look forward to\", \"to\" is a preposition, so the verb takes -ing: looking forward to having.")],
  [8, "medium", "H22R", typed("If Alex ___ (ask) about the documents, I would have sent them earlier.", ["had asked"],
    "Third conditional: If + past perfect (had asked), would have + past participle.")],
  [8, "hard", "H26R", typed("The company ___ (face) financial difficulties for months before it announced its closure last week.", ["had been facing", "had faced", "faced"],
    "An action that lasted up to another past event: past perfect continuous (had been facing). The answer key also accepts \"had faced\" and \"faced\".")],

  // Unit 9 · Advances in Science & Technology
  [9, "easy", "H22R", pick("Scientists are experimenting with a new medicine ___ may cure many types of influenza.", ["which", "who", "whose"],
    "A medicine is a thing: which.")],
  [9, "medium", "S22N", pick("The vaccine ___ our laboratory has developed is effective.", ["which", "whose", "who"],
    "\"Whose\" shows possession and \"who\" is for people. For a thing that is the object of the verb, use \"which\".")],
  [9, "medium", "S26N", typed("In 20 years' time, artificial intelligence ___ (grow) significantly, reshaping every area of society.", ["will have grown"],
    "Finished before a future moment (in 20 years' time): future perfect, will have + past participle (grown, not grew).")],
  [9, "medium", "A26R", mc("\"You'd better update your password to prevent hacking,\" said my friend. → My friend advised …", [
      "My friend advised me to update my password to prevent hacking.",
      "My friend advised me updating my password to prevent hacking.",
      "My friend advised me to updated my password to prevent hacking."],
    "\"You'd better…\" is advice: advise + person + to-infinitive.")],
  [9, "hard", "S26N", mc("\"The GPS navigation app saved me a lot of time,\" said Brahim. → Brahim said …", [
      "Brahim said that the GPS navigation app had saved him a lot of time.",
      "Brahim said that the GPS navigation app saved me a lot of time.",
      "Brahim said that the GPS navigation app has saved him a lot of time."],
    "In reported speech the past simple moves back to the past perfect (had saved), and \"me\" becomes \"him\".")],
  [9, "hard", "H26R", mc("Unfortunately, I didn't protect my files with a password. → I wish …", [
      "I wish I had protected my files with a password.",
      "I wish I protected my files with a password.",
      "I wish I would protect my files with a password."],
    "A regret about the past: wish + past perfect (had protected).")],

  // Unit 10 · Brain Drain
  [10, "easy", "S26N", pick("I wish I ___ a visa. There are discounts on flight prices to London this week.", ["had", "have", "will have"],
    "A wish about the present: wish + past simple (had).")],
  [10, "easy", "S22R", pick("My car ___ down three times last week.", ["broke", "has broken", "breaks"],
    "\"Last week\" is a finished past time: past simple, broke.")],
  [10, "medium", "A22N", typed("James is a professional pilot. He ___ (fly) more than 3000 hours by the end of this month.", ["will have flown"],
    "\"By the end of this month\": finished before a future moment, future perfect (will have flown).")],
  [10, "medium", "A22N", mc("Reda is studying English. He wants to continue his studies in the USA. → Reda is studying English so as …", [
      "Reda is studying English so as to continue his studies in the USA.",
      "Reda is studying English so as continue his studies in the USA.",
      "Reda is studying English so as that he continues his studies in the USA."],
    "Purpose: so as to + base verb.")],
  [10, "medium", "A26R", typed("By the end of next year, the company ___ (launch) a new software.", ["will have launched"],
    "\"By the end of next year\": future perfect, will have + past participle.")],
  [10, "hard", "A22R", typed("When Adil went to his boss's office, he discovered that she ___ (already / leave) for a meeting.", ["had already left"],
    "She left before he arrived (two past actions): past perfect, had already left.")],
];

// Each unit's 6 questions, from easiest to hardest, go in rounds 1, 2, 3, 4, 4, 5,
// so every round of a single-unit battle has a question.
const RANK = { easy: 0, medium: 1, hard: 2 };
const ROUNDS = [1, 2, 3, 4, 4, 5];

/** The forms, with their ids and their round in Grammar Battle. */
export function grammarBattleForms() {
  const seen = {};
  const forms = LIST.map(([unit, difficulty, src, q]) => {
    const n = (seen[unit] = (seen[unit] ?? 0) + 1);
    return {
      ...q,
      id: `gb-u${String(unit).padStart(2, "0")}-${String(n).padStart(2, "0")}`,
      unit,
      difficulty,
      area: "grammar",
      status: "draft",
      is_sample: true,
      explanation: `${q.explanation} (Based on the ${EXAMS[src]}.)`,
    };
  });
  for (let u = 1; u <= 10; u++) {
    forms.filter((f) => f.unit === u)
      .sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty] || a.id.localeCompare(b.id))
      .forEach((f, i) => { f.stage = ROUNDS[Math.min(i, ROUNDS.length - 1)]; });
  }
  return forms;
}
