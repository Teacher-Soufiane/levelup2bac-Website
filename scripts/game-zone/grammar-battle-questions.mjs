// Grammar questions for Grammar Battle, taken from Moroccan 2BAC national English
// exams (2008-2015, 2022 and 2026, normal and resit sessions) and their answer keys.
// Batch 1 (LIST, ids 01-06 of each unit) is seeded by 20261228000100; batch 2
// (MORE, ids 07-24) by 20261229000000.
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

// Batch 2 names its paper with a short code: year, N(ormal)/R(esit), A(rts)/H(uman sciences)/S(ciences).
const STREAM = { A: "Arts", H: "Human Sciences", S: "Sciences" };
const examName = (src) => EXAMS[src] ?? src.replace(/^(\d\d)([NR])([AHS])$/, (_, y, n, k) =>
  `20${y} national exam, ${STREAM[k]}, ${n === "N" ? "normal" : "resit"} session`);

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

// Batch 2: 18 more per unit (6 easy, 6 medium, 6 hard), so a one-unit battle has 24
// questions. [source, question], correct option first.
const MORE = {
  1: { // Gifts of Youth
    easy: [
      ["12NA", pick("Hassan is looking forward to ___ the new car he has just ordered.", ["driving", "drive", "have driven"],
        "In \"look forward to\", \"to\" is a preposition, so the verb takes -ing: looking forward to driving.")],
      ["11RA", pick("Eddy Murphy, ___ was born in New York in 1961, is a famous comedian.", ["who", "whose", "which"],
        "Eddy Murphy is a person and the subject of \"was born\": who.")],
      ["11RA", pick("My aunt promised ___ me when she gets to Amsterdam.", ["to call", "calling", "call"],
        "\"Promise\" is followed by the to-infinitive: promised to call.")],
      ["14RS", pick("Oliver enjoys ___ to exotic places.", ["travelling", "to travel", "travel"],
        "\"Enjoy\" is followed by -ing: enjoys travelling.")],
      ["10RA", tf("\"Whenever I see this film, I can't stop laugh.\" This sentence is correct.", false,
        "\"Stop\" (meaning to end an action) is followed by -ing: I can't stop laughing.")],
      ["14NH", pick("Students ___ work hard often do well in their exams.", ["who", "whom", "which"],
        "Students are people and the subject of \"work\": who. \"Whom\" is used for an object.")],
    ],
    medium: [
      ["15NH", typed("Two weeks ago, the government decided ___ (start) a campaign in many schools.", ["to start"],
        "\"Decide\" is followed by the to-infinitive: decided to start.")],
      ["15NH", typed("This campaign aims at ___ (raise) students' awareness about the dangers of drugs.", ["raising"],
        "After a preposition (at) the verb takes -ing: aims at raising.")],
      ["11RS", mc("\"Let's go to the cyber café this afternoon.\" → My friend Fouad suggested …", [
          "My friend Fouad suggested going to the cyber café that afternoon.",
          "My friend Fouad suggested to go to the cyber café that afternoon.",
          "My friend Fouad suggested us going to the cyber café this afternoon."],
        "\"Suggest\" is followed by -ing (or \"that we (should) go\"), and \"this afternoon\" becomes \"that afternoon\".")],
      ["10RA", pick("The boy has been working on the computer ___ three hours.", ["for", "since", "during"],
        "With a length of time (three hours) we use \"for\"; \"since\" is followed by a starting point.")],
      ["12NA", order(["Ali", "decided", "to give up", "smoking", "when he became a father."],
        "\"Decide\" takes the to-infinitive (to give up) and \"give up\" takes -ing (smoking).")],
      ["14NS", pick("Would you mind ___ the boss tomorrow?", ["calling", "call", "to call"],
        "\"Would you mind\" is followed by -ing: would you mind calling.")],
    ],
    hard: [
      ["11RA", mc("\"Don't leave the window open at night,\" the mother reminded her son. → The mother reminded …", [
          "The mother reminded her son not to leave the window open at night.",
          "The mother reminded her son don't leave the window open at night.",
          "The mother reminded her son to not leaving the window open at night."],
        "A reported negative request: remind + person + not to + base verb.")],
      ["11RS", typed("Mr Taylor came to Glasgow in 2000. Since then, he ___ (work) in the same car factory.", ["has been working", "has worked"],
        "An action that started in the past and continues now (since then): present perfect (continuous).")],
      ["11RA", mc("Kamal doesn't have a driving licence, so he can't drive his father's car. → If Kamal …", [
          "If Kamal had a driving licence, he could drive his father's car.",
          "If Kamal has a driving licence, he could drive his father's car.",
          "If Kamal had had a driving licence, he can drive his father's car."],
        "An imaginary present (second conditional): If + past simple, could/would + base verb.")],
      ["11RA", typed("Najib and his friends collected money in order ___ (plant) trees in their school.", ["to plant"],
        "Purpose: in order to + base verb.")],
      ["11RH", pick("I can't find my car keys. I must ___ them at home.", ["have left", "leave", "be leaving"],
        "A logical guess about the past: must + have + past participle (must have left).")],
      ["11RA", typed("My parents moved to this city before I was born. By the end of this year, we ___ (live) here for 20 years.", ["will have lived", "will have been living"],
        "\"By the end of this year\": a duration completed at a future moment, future perfect (will have lived).")],
    ],
  },
  2: { // Humour
    easy: [
      ["13NA", pick("I ___ answer the phone when you called last night because I was having a shower.", ["couldn't", "can't", "won't"],
        "The past ability (last night) is expressed with \"could\": couldn't answer.")],
      ["13NA", pick("I couldn't answer the phone when you called last night because I ___ a shower.", ["was having", "had", "have had"],
        "An action in progress when another happened (you called): past continuous, was having.")],
      ["13RA", pick("Jane: Look! Is that Tim crossing the street? Rich: No, it ___ Tim. He is on holiday in Turkey.", ["can't be", "shouldn't be", "needn't be"],
        "We are sure something is impossible: can't be.")],
      ["14RH", pick("Do you know the film ___ won the Oscar last year?", ["which", "who", "when"],
        "A film is a thing: which.")],
      ["14NA", tf("\"Do you still remember the teachers which taught you in primary school?\" This sentence is correct.", false,
        "Teachers are people, so we use \"who\": the teachers who taught you.")],
      ["14RS", pick("Look! The kids ___ a lot of fun in the zoo.", ["are having", "have", "had"],
        "\"Look!\" shows an action happening now: present continuous, are having.")],
    ],
    medium: [
      ["13RS", typed("Yesterday, Laura went to the English club after she ___ (finish) her homework.", ["had finished", "finished"],
        "The homework was finished before she went: past perfect (had finished). With \"after\" the answer key also accepts \"finished\".")],
      ["13RA", mc("\"Can you pick up the kids at twelve?\" the husband asked. → The husband asked his wife …", [
          "The husband asked his wife if she could pick up the kids at twelve.",
          "The husband asked his wife if could she pick up the kids at twelve.",
          "The husband asked his wife if she can picked up the kids at twelve."],
        "A reported yes/no question: if + subject + verb (no question order), and \"can\" becomes \"could\".")],
      ["14RH", pick("Sami ___ have cheated in the exam; he is honest and hardworking.", ["can't", "won't", "doesn't"],
        "We are sure something did not happen in the past: can't have + past participle.")],
      ["14NA", typed("Last summer, I travelled by plane for the first time. I felt nervous because I ___ (never / take) the plane before.", ["had never taken"],
        "Before that past journey: past perfect, had never taken.")],
      ["14RH", order(["Mr Philips", "is talkative,", "whereas", "his wife", "is shy and reserved."],
        "\"Whereas\" joins two contrasting facts about two people.")],
      ["14RH", pick("Stephanie stopped ___ when she realised that she had breathing problems.", ["smoking", "smoke", "smoked"],
        "\"Stop\" (end a habit) is followed by -ing: stopped smoking.")],
    ],
    hard: [
      ["14RA", mc("Kawthar was late for school yesterday; that's why she missed her math test. → If Kawthar …", [
          "If Kawthar hadn't been late for school yesterday, she wouldn't have missed her math test.",
          "If Kawthar wasn't late for school yesterday, she wouldn't miss her math test.",
          "If Kawthar hadn't been late for school yesterday, she won't have missed her math test."],
        "An imaginary past (third conditional): If + past perfect, wouldn't have + past participle.")],
      ["14RA", mc("\"Have you ever been to the south of Morocco?\" Jawad asked his guests. → Jawad wanted to know …", [
          "Jawad wanted to know if his guests had ever been to the south of Morocco.",
          "Jawad wanted to know if had his guests ever been to the south of Morocco.",
          "Jawad wanted to know if his guests have ever been to the south of Morocco?"],
        "A reported question: if + subject + verb, the present perfect moves back to the past perfect, and no question mark.")],
      ["13RA", typed("I wish I ___ (attend) Leila's wedding last week. All my friends were there.", ["had attended"],
        "A regret about the past (last week): wish + past perfect.")],
      ["14NH", typed("If Jane had been more serious, she ___ (not lose) her job.", ["wouldn't have lost", "would not have lost"],
        "Third conditional: If + past perfect, would(n't) have + past participle.")],
      ["14NH", typed("When Farid got to school, the exam ___ (already / start).", ["had already started"],
        "The exam started before he arrived: past perfect, had already started.")],
      ["15NA", mc("Leila didn't get a front seat at the theatre because she didn't buy a ticket early. → If …", [
          "If Leila had bought a ticket early, she would have got a front seat at the theatre.",
          "If Leila bought a ticket early, she would get a front seat at the theatre.",
          "If Leila had bought a ticket early, she will get a front seat at the theatre."],
        "The past cannot change: third conditional, If + had bought, would have + past participle.")],
    ],
  },
  3: { // Education
    easy: [
      ["13NA", pick("The doctor ___ you met yesterday was my classmate.", ["whom", "which", "whose"],
        "The doctor is a person and the object of \"met\": whom (or who).")],
      ["13NA", pick("You ___ buy a ticket for the match; I've got two invitations.", ["needn't", "can't", "wouldn't"],
        "Something is not necessary: needn't + base verb.")],
      ["12RS", pick("Your results weren't satisfactory last semester; you'd better ___ harder.", ["work", "to work", "working"],
        "\"Had better\" ('d better) is followed by the base verb: you'd better work.")],
      ["12RH", pick("Maggie Knight is the only student ___ application has been accepted.", ["whose", "who", "whom"],
        "Possession (her application): whose.")],
      ["12NS", pick("Many people learn computer skills ___ get better jobs.", ["so as to", "because", "despite"],
        "Purpose before a base verb: so as to get.")],
      ["14NA", tf("\"The doctor advised my mother not eating sugar anymore.\" This sentence is correct.", false,
        "\"Advise\" + person + (not) to + base verb: advised my mother not to eat sugar.")],
    ],
    medium: [
      ["13RS", typed("Students must hand in the project work after the vacation. → The project work must ___ in after the vacation.", ["be handed"],
        "Passive with a modal: must + be + past participle (be handed in).")],
      ["13RS", mc("\"I'll come in the evening,\" Susan said. → Susan told me …", [
          "Susan told me that she would come in the evening.",
          "Susan told me that she will come in the evening.",
          "Susan told me that I would come in the evening."],
        "In reported speech \"will\" becomes \"would\", and \"I\" becomes \"she\".")],
      ["12RH", pick("I suggest ___ our website to make it more attractive.", ["updating", "to update", "update"],
        "\"Suggest\" is followed by -ing: suggest updating.")],
      ["15NS", typed("\"Where can I find a French dictionary?\" Tim asked. → Tim asked the librarian where he ___ find a French dictionary.", ["could"],
        "In a reported question \"can\" becomes \"could\" and the word order is subject + verb.")],
      ["12RH", order(["Workers", "needn't", "bring", "their old uniforms;", "the company", "will give them new ones."],
        "\"Needn't\" + base verb: it is not necessary to bring them.")],
      ["15NS", pick("By the end of July, we ___ all our exams.", ["will have finished", "have finished", "are finishing"],
        "\"By the end of July\": finished before a future moment, future perfect.")],
    ],
    hard: [
      ["11RH", mc("I had a bad mark in the test because I didn't prepare well. → If I …", [
          "If I had prepared well, I wouldn't have had a bad mark in the test.",
          "If I prepared well, I wouldn't have had a bad mark in the test.",
          "If I have prepared well, I wouldn't have had a bad mark in the test."],
        "Third conditional: If + past perfect (had prepared), wouldn't have + past participle.")],
      ["14NS", mc("\"When did you see the victim?\" the detective asked the witness. → The detective wanted to know …", [
          "The detective wanted to know when the witness had seen the victim.",
          "The detective wanted to know when did the witness see the victim.",
          "The detective wanted to know when the witness has seen the victim."],
        "A reported question keeps subject + verb order, and the past simple moves back to the past perfect.")],
      ["12NS", typed("Ahmed has some financial problems because of the economic crisis. He wishes he ___ (can) solve them.", ["could", "were able to", "was able to", "would be able to"],
        "A wish about the present: wish + past form, so \"can\" becomes \"could\".")],
      ["15NS", mc("Taha Hussein was blind. Yet, he wrote a lot of books. → Although …", [
          "Although Taha Hussein was blind, he wrote a lot of books.",
          "Although Taha Hussein's blindness, he wrote a lot of books.",
          "Although Taha Hussein was blind, but he wrote a lot of books."],
        "\"Although\" is followed by a clause, and we do not add \"but\".")],
      ["12NS", typed("Ahmed ___ (work) as a waiter in Spain for 15 years before he started his own business.", ["had worked", "had been working", "worked"],
        "An action that lasted until another past action: past perfect (continuous). The answer key also accepts \"worked\".")],
      ["12NS", mc("Taoufik had family problems. He couldn't concentrate on his work. → Because of …", [
          "Because of his family problems, Taoufik couldn't concentrate on his work.",
          "Because of Taoufik had family problems, he couldn't concentrate on his work.",
          "Because of his family problems, so Taoufik couldn't concentrate on his work."],
        "\"Because of\" is followed by a noun phrase (his family problems), not by a clause.")],
    ],
  },
  4: { // Sustainable Development
    easy: [
      ["10RA", pick("The heavy rainfalls ___ a lot of roads last December.", ["damaged", "have damaged", "damage"],
        "\"Last December\" is a finished past time: past simple, damaged.")],
      ["12RH", pick("Air pollution is mainly ___ smoke from cars and factories.", ["due to", "so as to", "however"],
        "A cause followed by a noun (smoke): due to.")],
      ["09RA", pick("Smoking is very bad; ___, it should be forbidden in public places.", ["therefore", "because", "despite"],
        "A result: therefore (after a semicolon, followed by a comma).")],
      ["08NS", tf("\"The local authorities opened new schools so as to serve their community better.\" This sentence is correct.", true,
        "Purpose: so as to + base verb (serve).")],
      ["12RS", pick("Thanks ___ the great efforts made by the municipality, our city has become cleaner.", ["to", "of", "for"],
        "The linking word is \"thanks to\" + noun.")],
      ["08NS", pick("The city council ___ a new stadium two years ago.", ["built", "has built", "had built"],
        "\"Two years ago\" is a finished past time: past simple, built.")],
    ],
    medium: [
      ["14NS", pick("Great efforts ___ to save our planet.", ["are being made", "are making", "were making"],
        "Efforts do not make anything: present continuous passive, are being made.")],
      ["15NA", mc("Heavy rain has destroyed many roads in the south of Morocco. → Many roads …", [
          "Many roads have been destroyed by heavy rain in the south of Morocco.",
          "Many roads have destroyed by heavy rain in the south of Morocco.",
          "Many roads has been destroyed by heavy rain in the south of Morocco."],
        "Present perfect passive: have been + past participle (plural subject: have).")],
      ["08NS", typed("At the moment, a foreign NGO ___ (prepare) a huge project for human development in rural areas.", ["is preparing"],
        "\"At the moment\": present continuous, is preparing.")],
      ["10NS", typed("\"Last October, we started a project to fight illiteracy. We ___ (work) on it since then,\" the president said.", ["have been working", "have worked"],
        "\"Since then\": an action that started in the past and continues now, present perfect (continuous).")],
      ["08NS", mc("The government invests a lot of money in tourism. Not many tourists visit our town. → …; however, …", [
          "The government invests a lot of money in tourism; however, not many tourists visit our town.",
          "However the government invests a lot of money in tourism, not many tourists visit our town.",
          "The government invests a lot of money in tourism; however, not many tourists visits our town."],
        "\"However\" links two contrasting sentences: ; however, + a full clause.")],
      ["12RS", order(["Great efforts", "were made", "by the municipality;", "as a result,", "our city", "has become cleaner."],
        "\"As a result\" introduces the consequence of the first sentence.")],
    ],
    hard: [
      ["10NS", typed("\"By the year 2030, we ___ (achieve) our goals,\" the president of the association said.", ["will have achieved"],
        "\"By + a future time\": future perfect, will have achieved.")],
      ["10NS", mc("The local council will build a new school in our area. → A new school …", [
          "A new school will be built in our area by the local council.",
          "A new school will build in our area by the local council.",
          "A new school will been built in our area by the local council."],
        "Future passive: will be + past participle.")],
      ["09RA", mc("The heavy rains flooded most of the fields in the Gharb region last winter. → Most of the fields …", [
          "Most of the fields in the Gharb region were flooded by the heavy rains last winter.",
          "Most of the fields in the Gharb region was flooded by the heavy rains last winter.",
          "Most of the fields in the Gharb region have flooded by the heavy rains last winter."],
        "Past passive with a plural subject: were + past participle.")],
      ["10NS", typed("Mr Parker was poor; however, he managed to educate his kids well. → Despite ___, Mr Parker managed to educate his kids well.", ["his poverty", "being poor", "his being poor", "the fact that he was poor"],
        "\"Despite\" is followed by a noun (his poverty) or an -ing form (being poor), not by a clause.")],
      ["14NA", mc("Our school has used Massar to process students' marks. → Massar …", [
          "Massar has been used by our school to process students' marks.",
          "Massar has used by our school to process students' marks.",
          "Massar was been used by our school to process students' marks."],
        "Present perfect passive: has been + past participle.")],
      ["08NA", typed("Moroccan authorities ___ (be) interested in developing the tourist industry for many years.", ["have been"],
        "\"For many years\" up to now: present perfect, have been.")],
    ],
  },
  5: { // Women & Power
    easy: [
      ["15NH", pick("Rachida, ___ sense of responsibility is exceptional, always gets to work on time.", ["whose", "who", "which"],
        "Possession (her sense of responsibility): whose.")],
      ["11RA", pick("Amine is a fan of Real Madrid ___ his two brothers like FC Barcelona.", ["whereas", "despite", "so as to"],
        "Two contrasting facts joined by two clauses: whereas.")],
      ["13RH", pick("___ Kenza works hard at the office, she always finds time to help her son with his homework.", ["Although", "Despite", "Because of"],
        "A contrast followed by a full clause: although. \"Despite\" needs a noun or -ing.")],
      ["10RH", pick("Sonia went to work yesterday ___ she was not feeling well.", ["although", "because", "so that"],
        "A contrast (she went even so): although.")],
      ["12NH", tf("\"Randa went to work despite the doctor advised her to stay in bed.\" This sentence is correct.", false,
        "\"Despite\" cannot be followed by a clause: although the doctor advised her…, or despite the doctor's advice.")],
      ["08RH", pick("Aziza learnt how to read and write ___ how to do business.", ["as well as", "whereas", "despite"],
        "Addition: as well as.")],
    ],
    medium: [
      ["15NH", mc("\"You should change the PIN code from time to time,\" said Siham. → Siham advised me …", [
          "Siham advised me to change the PIN code from time to time.",
          "Siham advised me changing the PIN code from time to time.",
          "Siham advised me that change the PIN code from time to time."],
        "Advice: advise + person + to-infinitive.")],
      ["13NA", typed("A multinational company offered Leila a good job. → Leila ___ a good job by a multinational company.", ["was offered"],
        "Past passive with the person as subject: was offered.")],
      ["13NS", pick("\"I will move to another town,\" Narjiss said. → Narjiss told her neighbour that she ___ to another town.", ["would move", "will move", "moves"],
        "In reported speech \"will\" becomes \"would\".")],
      ["09RH", mc("Aziza did a nice project. The teacher rewarded her. → The teacher rewarded Aziza …", [
          "The teacher rewarded Aziza because she did a nice project.",
          "The teacher rewarded Aziza because of she did a nice project.",
          "The teacher rewarded Aziza because her nice project."],
        "\"Because\" + clause, or \"because of\" + noun (because of her nice project).")],
      ["13RA", order(["Thanks to", "literacy classes,", "my grandmother", "can now", "read and write."],
        "\"Thanks to\" + noun gives a positive cause.")],
      ["08RH", typed("Kamal managed ___ (pass) the test yesterday.", ["to pass"],
        "\"Manage\" is followed by the to-infinitive: managed to pass.")],
    ],
    hard: [
      ["15NH", mc("Malika dropped out of school because her father lost his job. → If Malika's father …", [
          "If Malika's father hadn't lost his job, she wouldn't have dropped out of school.",
          "If Malika's father didn't lose his job, she wouldn't drop out of school.",
          "If Malika's father hadn't lost his job, she won't have dropped out of school."],
        "Third conditional: If + past perfect, wouldn't have + past participle.")],
      ["12NH", mc("Randa went to work this morning. The doctor advised her to stay in bed. → Although …", [
          "Although the doctor advised her to stay in bed, Randa went to work this morning.",
          "Although the doctor's advice to stay in bed, Randa went to work this morning.",
          "Although the doctor advised her to stay in bed, but Randa went to work this morning."],
        "\"Although\" + clause, and no \"but\" in the main clause.")],
      ["08NS", typed("Before she became a doctor, Salma ___ (already / work) as a biology teacher for two years.", ["had already worked", "had already been working"],
        "Before another past action: past perfect, had already worked.")],
      ["13NH", mc("The students planted many trees. They also painted the classrooms. → Not only …", [
          "Not only did the students plant many trees, but they also painted the classrooms.",
          "Not only the students did plant many trees, but they also painted the classrooms.",
          "Not only did the students planted many trees, but they also painted the classrooms."],
        "At the start of a sentence \"not only\" takes question order: did + subject + base verb.")],
      ["13RS", typed("\"I ___ (work) in this medical centre for more than ten years now,\" Doctor Wilson said.", ["have been working", "have worked"],
        "\"For more than ten years now\": present perfect (continuous).")],
      ["09RS", mc("\"I will join the university in September,\" Soumia said. → Soumia told her friend …", [
          "Soumia told her friend that she would join the university in September.",
          "Soumia told her friend that she will join the university in September.",
          "Soumia told her friend that I would join the university in September."],
        "Reported speech: \"will\" becomes \"would\", \"I\" becomes \"she\".")],
    ],
  },
  6: { // Cultural Values
    easy: [
      ["15NS", pick("The Gnawa Festival ___ place in Essaouira every year.", ["takes", "is taking", "has taken"],
        "\"Every year\" is a habit: present simple, takes.")],
      ["13RS", pick("The Wilsons celebrated their wedding anniversary in the restaurant ___ they first met.", ["where", "which", "whose"],
        "A place followed by a full clause: where.")],
      ["10RH", pick("This is the house ___ we used to live ten years ago.", ["where", "whose", "who"],
        "A place followed by a full clause: where.")],
      ["12NS", pick("Jamal ___ do part-time jobs when he was a student.", ["used to", "was used to", "used"],
        "A past habit: used to + base verb.")],
      ["13RA", pick("Hicham: Have you ever been to Zagora? John: No, never. I ___ Ouarzazate last summer.", ["visited", "have visited", "had visited"],
        "\"Last summer\" is a finished past time: past simple.")],
      ["13RA", tf("\"Latifa will join us for dinner when she finishes to feed the baby.\" This sentence is correct.", false,
        "\"Finish\" is followed by -ing: when she finishes feeding the baby.")],
    ],
    medium: [
      ["12RS", mc("Muslims celebrate Aïd Al-Fitr on the 1st of Shawwal. → Aïd Al-Fitr …", [
          "Aïd Al-Fitr is celebrated by Muslims on the 1st of Shawwal.",
          "Aïd Al-Fitr celebrates by Muslims on the 1st of Shawwal.",
          "Aïd Al-Fitr is celebrating by Muslims on the 1st of Shawwal."],
        "Present passive: is + past participle.")],
      ["13RA", pick("I visited Ouarzazate last summer, and I think I ___ to Zagora next holiday.", ["will go", "went", "have gone"],
        "A future plan or prediction (next holiday): will go.")],
      ["12NH", typed("The authorities ___ (work) hard for many years to promote the tourist industry.", ["have worked", "have been working"],
        "\"For many years\" up to now: present perfect (continuous).")],
      ["11NA", mc("\"Did you enjoy the party?\" Youssef asked Driss. → Youssef wanted to know …", [
          "Youssef wanted to know if Driss had enjoyed the party.",
          "Youssef wanted to know if did Driss enjoy the party.",
          "Youssef wanted to know if Driss has enjoyed the party."],
        "A reported yes/no question: if + subject + verb, past simple → past perfect.")],
      ["15NA", order(["Mahjoub's mother", "is looking forward to", "visiting", "her grandchildren", "in Spain."],
        "\"Look forward to\" + -ing.")],
      ["14NS", pick("The small house ___ I used to live has become a clothes shop.", ["where", "which", "whose"],
        "A place followed by a full clause (I used to live): where.")],
    ],
    hard: [
      ["11NA", typed("I'm in Ouarzazate now. I came here four days ago after I ___ (visit) Marrakesh.", ["had visited", "visited"],
        "Marrakesh came first: past perfect (had visited). With \"after\" the answer key also accepts \"visited\".")],
      ["11NA", typed("I hope that by the end of next week, I ___ (discover) most of the wonderful places in the South.", ["will have discovered"],
        "\"By the end of next week\": future perfect.")],
      ["13NS", mc("It's a pity I didn't watch the match yesterday. → If only …", [
          "If only I had watched the match yesterday.",
          "If only I watched the match yesterday.",
          "If only I would watch the match yesterday."],
        "A regret about the past: if only + past perfect.")],
      ["12NA", mc("Dounia Batma qualified for the Arab Idol finals. She will release her first album soon. → Dounia Batma, …", [
          "Dounia Batma, who qualified for the Arab Idol finals, will release her first album soon.",
          "Dounia Batma, which qualified for the Arab Idol finals, will release her first album soon.",
          "Dounia Batma, whose qualified for the Arab Idol finals, will release her first album soon."],
        "A non-defining relative clause about a person: , who …,")],
      ["11NH", typed("Jane: ___ (you / take) your driving test yet? Badre: Not yet, I'm still taking driving lessons.", ["have you taken"],
        "\"Yet\" in a question: present perfect, Have you taken…?")],
      ["13NS", mc("They decorated Nancy's room with balloons and flowers. → Nancy's room …", [
          "Nancy's room was decorated with balloons and flowers.",
          "Nancy's room decorated with balloons and flowers.",
          "Nancy's room has decorating with balloons and flowers."],
        "Past passive: was + past participle.")],
    ],
  },
  7: { // Citizenship
    easy: [
      ["10RH", pick("The architect ___ designed this enormous building is Moroccan.", ["who", "whom", "whose"],
        "A person who is the subject of \"designed\": who.")],
      ["11RH", pick("The man ___ phoned yesterday didn't give his name.", ["who", "which", "whose"],
        "A person: who.")],
      ["11RH", pick("We ___ be at the bus stop at 08:00 if we don't want to miss the bus.", ["must", "may", "have"],
        "Obligation: must + base verb. (\"Have\" would need \"to\".)")],
      ["13NH", pick("Our neighbourhood is clean and safe ___ our local association is very active.", ["because", "because of", "despite"],
        "A reason followed by a full clause: because.")],
      ["14RS", tf("\"Passengers mustn't use mobile phones during the flight\" becomes \"Mobile phones mustn't be used by passengers during the flight\" in the passive.", true,
        "Passive with a modal: mustn't + be + past participle.")],
      ["10RH", pick("Mr Ferguson was late for work ___ his car broke down on the way.", ["because", "because of", "so as to"],
        "A reason followed by a full clause: because.")],
    ],
    medium: [
      ["14RA", mc("We should encourage students to take part in social activities. → Students …", [
          "Students should be encouraged to take part in social activities.",
          "Students should encourage to take part in social activities.",
          "Students should be encourage to take part in social activities."],
        "Passive with a modal: should + be + past participle.")],
      ["12RH", pick("Football fans often follow their teams to foreign countries ___ support them.", ["so as to", "due to", "however"],
        "Purpose before a base verb: so as to.")],
      ["10RS", mc("\"I will repair the computer,\" Harvey said. → Harvey promised …", [
          "Harvey promised to repair the computer.",
          "Harvey promised repairing the computer.",
          "Harvey promised that he repairs the computer."],
        "\"Promise\" + to-infinitive.")],
      ["08NH", typed("People should check their cars before travelling. → Cars should ___ before travelling.", ["be checked"],
        "Passive with a modal: should + be + past participle.")],
      ["10RH", order(["Although", "Sonia", "wasn't feeling well,", "she", "went to work", "yesterday."],
        "\"Although\" + clause, then the main clause.")],
      ["09RH", pick("\"Why don't we go out for a walk?\" → My friend suggested ___ out for a walk.", ["going", "to go", "go"],
        "\"Suggest\" + -ing.")],
    ],
    hard: [
      ["10NH", mc("\"Why don't you eat more vegetables and fruit?\" the doctor said. → The doctor advised the patient …", [
          "The doctor advised the patient to eat more vegetables and fruit.",
          "The doctor advised the patient eating more vegetables and fruit.",
          "The doctor advised the patient that eat more vegetables and fruit."],
        "\"Why don't you…?\" is advice: advise + person + to-infinitive.")],
      ["10NH", mc("You must send your application before the end of March. → Your application …", [
          "Your application must be sent before the end of March.",
          "Your application must send before the end of March.",
          "Your application must been sent before the end of March."],
        "Passive with a modal: must + be + past participle.")],
      ["10RH", mc("Yassine had a terrible accident because he didn't stop at the red light. → If …", [
          "If Yassine had stopped at the red light, he wouldn't have had a terrible accident.",
          "If Yassine stopped at the red light, he wouldn't have had a terrible accident.",
          "If Yassine had stopped at the red light, he won't have had a terrible accident."],
        "Third conditional: If + past perfect, wouldn't have + past participle.")],
      ["08NH", mc("\"I'll meet you at the cyber café,\" Samir said. → Samir told his friend …", [
          "Samir told his friend that he would meet him at the cyber café.",
          "Samir told his friend that he will meet you at the cyber café.",
          "Samir told his friend that I would meet him at the cyber café."],
        "Reported speech: \"will\" → \"would\", \"I\" → \"he\", \"you\" → \"him\".")],
      ["14NA", pick("Jelloul speaks three foreign languages ___ he has never been to school.", ["although", "despite", "due to"],
        "A contrast followed by a full clause: although.")],
      ["09RH", typed("It's a pity Ibrahim does not revise his lessons regularly. → The teacher wishes Ibrahim ___ (revise) his lessons regularly.", ["revised", "would revise"],
        "A wish about the present: wish + past simple (revised), or would + base verb for a wish that someone else changes.")],
    ],
  },
  8: { // International Organisations
    easy: [
      ["08NA", pick("The United Nations is an organisation ___ goals are to solve conflicts among nations and keep peace in the world.", ["whose", "which", "who"],
        "Possession (its goals): whose.")],
      ["08NA", pick("The United Nations, ___ was established soon after the Second World War, works for peace.", ["which", "who", "where"],
        "An organisation is a thing: which.")],
      ["12NH", pick("UNESCO helps local communities in rural areas ___ fight illiteracy.", ["to", "for", "so"],
        "\"Help\" + person + (to) + base verb: helps communities to fight.")],
      ["11RH", pick("Many Moroccan families have returned from Libya ___ the conflict there.", ["because of", "although", "in addition to"],
        "A reason followed by a noun phrase: because of.")],
      ["12RH", tf("\"Helix International is an NGO which aims at reduce poverty.\" This sentence is correct.", false,
        "After the preposition \"at\" the verb takes -ing: aims at reducing poverty.")],
      ["14NS", pick("The government ___ an international agreement to fight organised crime last year.", ["signed", "has signed", "signs"],
        "\"Last year\" is a finished past time: past simple.")],
    ],
    medium: [
      ["12NH", mc("The world financial leaders signed a new trade agreement last month. → A new trade agreement …", [
          "A new trade agreement was signed by the world financial leaders last month.",
          "A new trade agreement has signed by the world financial leaders last month.",
          "A new trade agreement was sign by the world financial leaders last month."],
        "Past passive: was + past participle.")],
      ["09RH", typed("The government has launched a project in order ___ (reduce) illiteracy rates.", ["to reduce"],
        "Purpose: in order to + base verb.")],
      ["12NH", pick("Malaysia exports high technology ___ investing in tourism.", ["in addition to", "whereas", "although"],
        "Addition before an -ing form: in addition to investing.")],
      ["15NH", mc("The government offered financial assistance to small businesses. → Financial assistance …", [
          "Financial assistance was offered to small businesses by the government.",
          "Financial assistance offered to small businesses by the government.",
          "Financial assistance was offering to small businesses by the government."],
        "Past passive: was + past participle.")],
      ["09RH", order(["Many African countries", "have", "natural resources;", "however,", "they still suffer", "from poverty."],
        "\"However\" introduces a contrast: ; however, + clause.")],
      ["13RS", typed("By the end of 2030, the government ___ (complete) the first part of the housing project.", ["will have completed"],
        "\"By the end of 2030\": future perfect.")],
    ],
    hard: [
      ["11RA", mc("The members of the association may elect a woman president. → A woman president …", [
          "A woman president may be elected by the members of the association.",
          "A woman president may elect by the members of the association.",
          "A woman president may been elected by the members of the association."],
        "Passive with a modal: may + be + past participle.")],
      ["08NA", mc("Many countries are making big efforts. They still can't reduce unemployment. → Despite …", [
          "Despite making big efforts, many countries still can't reduce unemployment.",
          "Despite they are making big efforts, many countries still can't reduce unemployment.",
          "Despite of making big efforts, many countries still can't reduce unemployment."],
        "\"Despite\" (never \"despite of\") is followed by a noun or -ing, not a clause.")],
      ["12RH", typed("\"We will attend the training session,\" the workers said. → The workers said that they ___ the training session.", ["would attend"],
        "Reported speech: \"will\" becomes \"would\".")],
      ["11NS", mc("\"Will the students take part in the sports competition, Mrs Brown?\" → The headmaster asked Mrs Brown …", [
          "The headmaster asked Mrs Brown if the students would take part in the sports competition.",
          "The headmaster asked Mrs Brown if would the students take part in the sports competition.",
          "The headmaster asked Mrs Brown if the students will took part in the sports competition."],
        "A reported yes/no question: if + subject + would + verb.")],
      ["14RA", typed("I hope that by the time you get my letter, I ___ (find) a cheap apartment.", ["will have found"],
        "Finished before a future moment: future perfect.")],
      ["12RH", mc("The two partners have negotiated a new contract. → A new contract …", [
          "A new contract has been negotiated by the two partners.",
          "A new contract has negotiated by the two partners.",
          "A new contract have been negotiated by the two partners."],
        "Present perfect passive with a singular subject: has been + past participle.")],
    ],
  },
  9: { // Advances in Science & Technology
    easy: [
      ["12RS", pick("Do you know a good technician ___ repairs computers?", ["who", "whose", "which"],
        "A person who is the subject of \"repairs\": who.")],
      ["13RS", pick("Latifa lost the iPhone ___ cost her 5000 DH.", ["which", "where", "whom"],
        "A thing: which.")],
      ["10RH", pick("Scientists have recently ___ a new vaccine for H1N1.", ["discovered", "discover", "discovering"],
        "Present perfect: have + past participle.")],
      ["10NH", pick("Bob and David enjoy ___ science fiction films.", ["watching", "to watch", "watch"],
        "\"Enjoy\" + -ing.")],
      ["14RH", tf("\"I can't use WhatsApp because I have no internet connection\" can be rewritten as \"If I had an internet connection, I could use WhatsApp.\"", true,
        "An imaginary present (second conditional): If + past simple, could + base verb.")],
      ["11RH", pick("Kids can use computers to learn and play. They can ___ use them to communicate with the outside world.", ["also", "in addition to", "although"],
        "Addition inside a sentence, before the verb: also.")],
    ],
    medium: [
      ["10RH", mc("Scientists have recently discovered a new vaccine for H1N1. → A new vaccine for H1N1 …", [
          "A new vaccine for H1N1 has recently been discovered by scientists.",
          "A new vaccine for H1N1 has recently discovered by scientists.",
          "A new vaccine for H1N1 was recently been discovered by scientists."],
        "Present perfect passive: has been + past participle.")],
      ["12RS", typed("I ___ (buy / recently) my daughter a laptop to help her with her studies.", ["have recently bought", "recently bought", "recently have bought"],
        "\"Recently\" with a result now: present perfect (have recently bought). The answer key also accepts \"recently bought\".")],
      ["13NS", pick("We are working on a school project. So far, we ___ the first part.", ["have finished", "finished", "will have finished"],
        "\"So far\": up to now, present perfect.")],
      ["12RS", typed("My daughter spends more time with her computer than with us. I wish I ___ (can) take it away from her.", ["could", "were able to", "was able to"],
        "A wish about the present: \"can\" becomes \"could\".")],
      ["12NS", order(["The writer", "whose", "novels", "were translated", "into many languages", "won the Nobel Prize."],
        "Possession (his novels): whose.")],
      ["08RH", mc("\"Do you know how to install an antivirus?\" the shop assistant asked Mike. → The shop assistant asked Mike …", [
          "The shop assistant asked Mike if he knew how to install an antivirus.",
          "The shop assistant asked Mike if did he know how to install an antivirus.",
          "The shop assistant asked Mike do you know how to install an antivirus."],
        "A reported yes/no question: if + subject + verb in the past (knew).")],
    ],
    hard: [
      ["13NS", typed("By the end of this term, we ___ (complete) the whole project.", ["will have completed"],
        "\"By the end of this term\": future perfect.")],
      ["12RS", mc("I couldn't send the photo by e-mail because I didn't have a scanner. → If I …", [
          "If I had had a scanner, I could have sent the photo by e-mail.",
          "If I have had a scanner, I could have sent the photo by e-mail.",
          "If I had had a scanner, I can send the photo by e-mail."],
        "Third conditional: If + past perfect, could have + past participle.")],
      ["13RA", mc("The company will test a new data system. → A new data system …", [
          "A new data system will be tested by the company.",
          "A new data system will test by the company.",
          "A new data system will be test by the company."],
        "Future passive: will be + past participle.")],
      ["10NH", typed("I don't have a modem, so I can't have access to the Internet. → If I ___ (have) a modem, I could have access to the Internet.", ["had"],
        "Second conditional: If + past simple (had), could + base verb.")],
      ["10NS", mc("\"I have already read that novel,\" Rebecca said. → Rebecca said …", [
          "Rebecca said that she had already read that novel.",
          "Rebecca said that she has already read that novel.",
          "Rebecca said that I had already read that novel."],
        "Reported speech: present perfect → past perfect, \"I\" → \"she\".")],
      ["11NS", typed("\"It's the best novel I ___ (read / ever)!\" Antonio told the teacher.", ["have ever read", "'ve ever read"],
        "After a superlative (the best…), the present perfect with \"ever\": I have ever read.")],
    ],
  },
  10: { // Brain Drain
    easy: [
      ["10RH", pick("Karim ___ to France to start a new business last month.", ["went", "has gone", "goes"],
        "\"Last month\" is a finished past time: past simple.")],
      ["15NH", pick("Tarik is not satisfied with the new place ___ he has to work.", ["where", "who", "whose"],
        "A place followed by a full clause: where.")],
      ["08RH", pick("Adil worked in the evenings ___ save money to buy a computer.", ["in order to", "because", "despite"],
        "Purpose before a base verb: in order to.")],
      ["11RS", pick("Mr Taylor ___ to Glasgow in 2000.", ["came", "has come", "comes"],
        "\"In 2000\" is a finished past time: past simple.")],
      ["10RA", tf("\"After Nabil had retired from work, he moved to the countryside.\" This sentence is correct.", true,
        "Retiring came first: past perfect (had retired), then the past simple (moved).")],
      ["14NS", pick("The meeting was cancelled ___ the manager's sickness.", ["because of", "because", "although"],
        "A reason followed by a noun phrase: because of.")],
    ],
    medium: [
      ["15NA", typed("Tom's uncle ___ (work) in Marseille for several years before he moved to Paris last year.", ["had worked", "had been working", "worked"],
        "An action that lasted until another past action: past perfect (continuous). The answer key also accepts \"worked\".")],
      ["10RH", typed("Karim went to France last month. His wife ___ (join) him soon if she gets her visa.", ["will join"],
        "First conditional: if + present simple (gets), will + base verb.")],
      ["14NS", mc("Rachid got a loan from the bank. He wanted to buy an apartment. → Rachid got a loan from the bank …", [
          "Rachid got a loan from the bank in order to buy an apartment.",
          "Rachid got a loan from the bank in order to bought an apartment.",
          "Rachid got a loan from the bank in order that buy an apartment."],
        "Purpose: in order to + base verb.")],
      ["15NA", pick("My parents ___ by the end of 2030.", ["will have retired", "have retired", "retired"],
        "\"By the end of 2030\": future perfect.")],
      ["15NS", order(["Amine", "had worked", "as an engineer", "before", "he emigrated", "to Canada."],
        "The earlier past action takes the past perfect: had worked … before he emigrated.")],
      ["10RH", mc("\"I learned English at a language centre,\" Jamal said to his teacher. → Jamal told his teacher …", [
          "Jamal told his teacher that he had learned English at a language centre.",
          "Jamal told his teacher that he has learned English at a language centre.",
          "Jamal told his teacher that I had learned English at a language centre."],
        "Reported speech: past simple → past perfect, \"I\" → \"he\".")],
    ],
    hard: [
      ["09RA", mc("Amadou didn't stay in France because he didn't have a good job. → If …", [
          "If Amadou had had a good job, he would have stayed in France.",
          "If Amadou has had a good job, he would stay in France.",
          "If Amadou had had a good job, he will have stayed in France."],
        "Third conditional: If + past perfect (had had), would have + past participle.")],
      ["14RS", mc("Badre didn't get a bank loan, so he wasn't able to set up his business. → If Badre …", [
          "If Badre had got a bank loan, he would have been able to set up his business.",
          "If Badre gets a bank loan, he would have been able to set up his business.",
          "If Badre had got a bank loan, he will be able to set up his business."],
        "Third conditional: If + past perfect, would have been able to.")],
      ["12NA", typed("\"I have to leave work early to see the doctor,\" Kevin said. → Kevin explained that he ___ to leave work early.", ["had"],
        "Reported speech: \"have to\" becomes \"had to\".")],
      ["08NA", mc("\"I will apply for a scholarship at Oklahoma University,\" Jawad said. → Jawad said …", [
          "Jawad said that he would apply for a scholarship at Oklahoma University.",
          "Jawad said that he will applies for a scholarship at Oklahoma University.",
          "Jawad said that I would apply for a scholarship at Oklahoma University."],
        "Reported speech: \"will\" → \"would\", \"I\" → \"he\".")],
      ["11RS", typed("By December 2030, Mr Taylor ___ (open) a new car rental agency.", ["will have opened"],
        "\"By December 2030\": future perfect.")],
      ["08NA", mc("David didn't save enough money to buy a new computer. → David wishes …", [
          "David wishes he had saved enough money to buy a new computer.",
          "David wishes he saved enough money to buy a new computer.",
          "David wishes he has saved enough money to buy a new computer."],
        "A regret about the past: wish + past perfect.")],
    ],
  },
};

// Each unit's 6 questions, from easiest to hardest, go in rounds 1, 2, 3, 4, 4, 5,
// so every round of a single-unit battle has a question.
const RANK = { easy: 0, medium: 1, hard: 2 };
const ROUNDS = [1, 2, 3, 4, 4, 5];

// Batch 2, per difficulty in the order written: the round of each of the 6 questions.
// Per unit this adds 3, 4, 4, 3 and 4 questions to rounds 1-5 (24 in all with batch 1),
// and every round gets easy, medium and hard questions to pick from.
const MORE_ROUNDS = { easy: [1, 1, 2, 2, 3, 4], medium: [1, 2, 3, 3, 4, 5], hard: [2, 3, 4, 5, 5, 5] };

/** The forms, with their ids, their batch and their round in Grammar Battle. */
export function grammarBattleForms() {
  const seen = {};
  const form = (unit, difficulty, src, q, batch) => {
    const n = (seen[unit] = (seen[unit] ?? 0) + 1);
    return {
      ...q,
      id: `gb-u${String(unit).padStart(2, "0")}-${String(n).padStart(2, "0")}`,
      unit,
      difficulty,
      area: "grammar",
      status: "draft",
      is_sample: true,
      explanation: `${q.explanation} (Based on the ${examName(src)}.)`,
      batch,
    };
  };
  const forms = LIST.map(([unit, difficulty, src, q]) => form(unit, difficulty, src, q, 1));
  for (let u = 1; u <= 10; u++) {
    forms.filter((f) => f.unit === u)
      .sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty] || a.id.localeCompare(b.id))
      .forEach((f, i) => { f.stage = ROUNDS[Math.min(i, ROUNDS.length - 1)]; });
  }
  for (let u = 1; u <= 10; u++) {
    for (const d of ["easy", "medium", "hard"]) {
      MORE[u][d].forEach(([src, q], i) => forms.push({ ...form(u, d, src, q, 2), stage: MORE_ROUNDS[d][i] }));
    }
  }
  return forms;
}
