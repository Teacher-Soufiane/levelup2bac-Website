/* Bac English · Scientific & technical streams · 2018 · Normale. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['expressing a wish', 'asking for permission', 'apologizing', 'expressing opinion', 'giving advice'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
function cell(id, q, ev, opts, ans) { return { id: id, kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: q, ev: ev, opts: opts, ans: ans,
  hint: { en: 'All the figures are in paragraph 4. Match the unit (km/h, km, dollars).', da: 'الأرقام كاملين فالفقرة 4. شوف الوحدة (km/h, km, dollars).' }, steps: [['“' + ev[1] + '”', '']] }; }
window.EXAMS['sci-2018-n'] = {
  track: 'sci', year: 2018, session: 'Normale',
  title: 'Flying Cars: A Dream Come True',
  text: [
    { p: 1, t: 'AeroMobil 3.0 is a combination of a plane and a car designed to drive on the road and fly through the air. It can transform in seconds from a car to a plane. _This invention_ of the Slovakian company AeroMobil started to be on sale in 2017.' },
    { p: 2, t: 'The concept of a flying car is not new. The idea was popularized in the 1960s through animated cartoons. This concept was originally brought to life in 1989 by Slovak designer Stefan Klein. After years of testing different models, Klein’s twenty-year dream came true when he set a partnership with entrepreneur, Juraj Vaculik. They co founded the company AeroMobil in 2010.' },
    { p: 3, t: 'Developing the flying car has not been without difficulties. AeroMobil company faced problems in 2015 when one of its prototypes crashed during a test in Nitra, west Slovakia, sending the pilot to hospital with minor injuries.' },
    { p: 4, t: 'The year 2016 was a great success for AeroMobil. _It_ marked the introduction of the latest prototype AeroMobil 3.0 at an international forum in Brussels. The vehicle uses a diesel engine and has wings that fold, which allows it to be parked like a car, though it is nearly 6 meters long. It seats two people: the pilot and a passenger. The company said the car\'s top speed on the road is 160 km/h and 200 km/h while flying. It can fly for 700 kilometers before running out of fuel. Drivers who can buy this luxurious flying car, priced between 1.2 and 1.6 million dollars, will need a pilot’s license to fly it.' },
    { p: 5, t: 'AeroMobil aims to make personal transportation more efficient and environmentally friendly. It helps to overcome traffic jams in large areas and allows faster travel for medium distances or in areas with limited road infrastructure.' },
    { p: 6, t: 'Stefan Klein is very positive about the project. “I’m very happy with what we have been able to achieve in such a short time with a team of only 12 engineers. AeroMobil 3.0 is not the end of this challenging project; it’s the beginning of a whole new adventure which may change the way we look at the personal transport in the future,” he said.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'A1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'AeroMobil 3.0 can quickly change to a plane.', tf: true, ev: [1, 'It can transform in seconds from a car to a plane.'],
        opts: ['It can transform in seconds from a car to a plane.', 'AeroMobil 3.0 is a combination of a plane and a car.', 'This invention started to be on sale in 2017.'],
        ans: 'T: It can transform in seconds from an automobile to a plane.',
        hint: { en: '“quickly” = in seconds.', da: '“quickly” = فثواني.' }, steps: [['“It can transform in seconds from a car to a plane.”', 'in seconds = quickly; transform = change.'], ['True.', '']] },
      { id: 'A2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Both Juraj Vaculik and Stefan Klein set up the AeroMobil company.', tf: true, ev: [2, 'They co founded the company AeroMobil in 2010.'],
        opts: ['They co founded the company AeroMobil in 2010.', 'This concept was originally brought to life in 1989 by Slovak designer Stefan Klein.', 'After years of testing different models, Klein’s twenty-year dream came true.'],
        ans: 'T: They co-founded the company AeroMobil.',
        hint: { en: '“set up” = founded; “both” = co-.', da: '“set up” = أسسو؛ “both” = co-.' }, steps: [['“They co founded the company AeroMobil in 2010.”', 'co-founded = founded together.'], ['True.', '']] },
      { id: 'A3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'During the test of AeroMobil 3.0 in 2015, the pilot was hurt in an accident.', tf: true, ev: [3, 'sending the pilot to hospital with minor injuries.'],
        opts: ['One of its prototypes crashed during a test in Nitra, sending the pilot to hospital with minor injuries.', 'Developing the flying car has not been without difficulties.', 'The year 2016 was a great success for AeroMobil.'],
        ans: 'T: … sent to hospital with minor injuries.',
        hint: { en: '“hurt” = injuries. Paragraph 3.', da: '“hurt” = injuries. الفقرة 3.' }, steps: [['“sending the pilot to hospital with minor injuries.”', ''], ['True.', '']] }
    ] },
    { id: 'B', head: 'B. COMPLETE THE FOLLOWING CHART WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'chart', items: [
      cell('B1', 'AeroMobil 3.0 → Price: …', [4, 'priced between 1.2 and 1.6 million dollars'], ['between 1.2 and 1.6 million dollars', 'between 160 and 200 thousand dollars', 'about 700 thousand dollars in total'], 'between 1.2 and 1.6 million dollars'),
      cell('B2', 'AeroMobil 3.0 → Top speed as a car: …', [4, 'top speed on the road is 160 km/h'], ['160 km/h', '200 km/h', '700 km/h'], '160 km/h'),
      cell('B3', 'AeroMobil 3.0 → Top speed as a plane: …', [4, '200 km/h while flying'], ['200 km/h', '160 km/h', '6 km/h'], '200 km/h'),
      cell('B4', 'AeroMobil 3.0 → Maximum nonstop flight distance: …', [4, 'It can fly for 700 kilometers before running out of fuel.'], ['700 kilometers', '200 kilometers', '6 kilometers'], '700 kilometers')
    ] },
    { id: 'C', head: 'C. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Where was the latest AeroMobil 3.0 prototype introduced?', ev: [4, 'at an international forum in Brussels.'],
        opts: ['At an international forum in Brussels.', 'During a test in Nitra, west Slovakia.', 'At a big car show in Paris, France.'], ans: '… at an international forum in Brussels.',
        hint: { en: 'Find “introduction” in paragraph 4.', da: 'قلب على “introduction” فالفقرة 4.' }, steps: [['“the introduction of the latest prototype AeroMobil 3.0 at an international forum in Brussels.”', 'Nitra is where a prototype crashed.']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What do drivers need to fly AeroMobil 3.0?', ev: [4, 'will need a pilot’s license to fly it.'],
        opts: ['A pilot’s license.', 'A diesel engine.', 'Two passengers.'], ans: '… a pilot’s license.',
        hint: { en: 'Find “need” at the end of paragraph 4.', da: 'قلب على “need” فآخر الفقرة 4.' }, steps: [['“will need a pilot’s license to fly it.”', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How does Stefan Klein feel about the future of AeroMobil project?', ev: [6, 'Stefan Klein is very positive about the project.'],
        opts: ['Positive / optimistic / happy.', 'Worried / afraid / unsure.', 'Angry / disappointed / sad.'], ans: '… positive / optimistic / happy …',
        hint: { en: 'First sentence of paragraph 6.', da: 'أول جملة فالفقرة 6.' }, steps: [['“Stefan Klein is very positive about the project.”', '“the beginning of a whole new adventure” also shows optimism.']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE FOLLOWING SENTENCES. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Twelve engineers participated in …', ev: [6, 'with a team of only 12 engineers.'],
        opts: ['the project / AeroMobil 3.0.', 'the test in Nitra.', 'the forum in Brussels.'], ans: '… the project / Aeromobil 3.0.',
        hint: { en: 'Find “12 engineers” in paragraph 6.', da: 'قلب على “12 engineers” فالفقرة 6.' }, steps: [['“what we have been able to achieve … with a team of only 12 engineers”', '… the project / AeroMobil 3.0.']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'It is easy for AeroMobil 3.0 to be parked because …', ev: [4, 'has wings that fold, which allows it to be parked like a car'],
        opts: ['it has wings that fold.', 'it is only 6 meters long.', 'it uses a diesel engine.'], ans: '… its / the folding wings / it has wings that fold.',
        hint: { en: 'Find “parked” in paragraph 4.', da: 'قلب على “parked” فالفقرة 4.' }, steps: [['“has wings that fold, which allows it to be parked like a car”', '“though it is nearly 6 meters long” is a contrast: the length makes parking harder.']] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'This invention (paragraph 1)', ev: [1, '_This invention_ of the Slovakian company'],
        opts: ['AeroMobil 3.0', 'the company AeroMobil', 'animated cartoons'], ans: 'AeroMobil 3.0', hint: { en: 'What was invented and put on sale?', da: 'شنو اللي تخترع وتباع؟' }, steps: [['This invention = AeroMobil 3.0.', 'The company made the invention: it is not the invention.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'It (paragraph 4)', ev: [4, '_It_ marked the introduction'],
        opts: ['(The year) 2016', 'the vehicle', 'the diesel engine'], ans: '(The year) 2016', hint: { en: 'What “marked” the introduction? Read the sentence before.', da: 'شنو اللي “marked” التقديم؟ قرا الجملة اللي قبل.' }, steps: [['“The year 2016 was a great success … It marked the introduction …”', 'A year can “mark” an event.']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS OR PHRASES THAT MEAN ALMOST THE SAME AS (3 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'mixture (paragraph 1)', ev: [1, 'combination'], opts: ['combination', 'invention', 'company', 'plane'], ans: 'combination',
        hint: { en: 'a … of a plane and a car', da: 'a … of a plane and a car' }, steps: [['“a combination of a plane and a car”', 'combination = mixture.']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'born (paragraph 2)', ev: [2, 'brought to life'], opts: ['brought to life', 'popularized', 'came true', 'co founded'], ans: 'brought to life',
        hint: { en: 'A phrase: the concept was … in 1989.', da: 'عبارة: the concept was … in 1989.' }, steps: [['“This concept was originally brought to life in 1989”', 'brought to life = born, created.']] },
      { id: 'F3', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'accomplish (paragraph 6)', ev: [6, 'achieve'], opts: ['achieve', 'change', 'look', 'begin'], ans: 'achieve',
        hint: { en: 'A verb in Klein’s words.', da: 'فعل فكلام Klein.' }, steps: [['“what we have been able to achieve”', 'achieve = accomplish.']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE WORDS. (2 pts)', rule: 'vocab', list: 'total - foreign - visual - moral - corporal', items: [
      { id: 'LA1', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'My grandmother used to tell us stories that teach ______ lessons.', opts: ['moral', 'total', 'foreign', 'visual', 'corporal'], ans: '1. moral',
        hint: { en: 'Stories teach good values.', da: 'الحكايات كتعلم القيم.' }, steps: [['moral lessons = lessons about right and wrong.', '']] },
      { id: 'LA2', po: [2, 0, 3, 1, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'The government encourages ______ investments to create job opportunities.', opts: ['foreign', 'moral', 'total', 'visual', 'corporal'], ans: '2. foreign',
        hint: { en: 'Money from other countries.', da: 'فلوس جاية من بلدان أخرى.' }, steps: [['foreign investments.', '']] }
    ] },
    { id: 'LB', head: 'B. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By this time next year, Morocco (launch) ______ its second surveillance satellite.', opts: ['will have launched', 'has launched', 'launched'], ans: '1. will have launched',
        hint: { en: 'By this time next year.', da: 'By this time next year.' }, steps: [['by + future time → will have + V3.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: '“(you/visit) ______ the Louvre Museum when you were in Paris last summer?”', opts: ['Did you visit', 'Have you visited', 'Do you visit'], ans: '2. Did you visit…',
        hint: { en: '“last summer” = finished past.', da: '“last summer” = ماضي سالا.' }, steps: [['Past simple question: Did you visit …?', '']] }
    ] },
    { id: 'LC', head: 'C. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Students will complete the first module in three weeks’ time.\nThe first module …',
        opts: ['The first module will be completed in three weeks’ time (by students).', 'The first module will completed in three weeks’ time by students.', 'The first module will be completing in three weeks’ time by students.'],
        ans: 'The first module will be completed in three weeks’ time (by students).', hint: { en: 'will + be + V3.', da: 'will + be + V3.' }, steps: [['will complete → will be completed.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Don’t worry about the medical tests.”\nThe nurse told the patient …',
        opts: ['The nurse told the patient not to worry about the medical tests.', 'The nurse told the patient don’t worry about the medical tests.', 'The nurse told the patient to not worrying about the tests.'],
        ans: 'The nurse told the patient not to worry / that he (she) shouldn’t worry.', hint: { en: 'Negative command → tell + person + not to + verb.', da: 'النهي ← tell + الشخص + not to + فعل.' }, steps: [['Don’t worry → told the patient not to worry.', '']] },
      { id: 'LC3', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'Samuel came late to the party; he took the wrong road.\nIf Samuel hadn’t taken the wrong road, he …',
        opts: ['… he wouldn’t have come late to the party.', '… he won’t come late to the party.', '… he didn’t come late to the party.'],
        ans: '… wouldn’t have come late …', hint: { en: '3rd conditional result.', da: 'نتيجة 3rd conditional.' }, steps: [['would have + V3; came late → wouldn’t have come late.', '']] }
    ] },
    { id: 'LD', head: 'D. FILL IN THE BLANKS WITH THE RIGHT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LD1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'Do you know the boy ______ won the reading contest in your school?', opts: ['who', 'whose', 'which'], ans: '1. who',
        hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['person as subject → who.', '']] },
      { id: 'LD2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: '“I often forget ______ I put my keys,” Sam told his neighbour.', opts: ['where', 'how', 'when'], ans: '2. where',
        hint: { en: 'Keys are put in a place.', da: 'الساروت كيتحط فشي بلاصة.' }, steps: [['place → where.', '']] }
    ] },
    { id: 'LE', head: 'E. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'The manager agreed to employ Emmy (immediate) ______ after the interview.', opts: ['immediately', 'immediate', 'immediacy', 'immediateness'], ans: '1. immediately',
        hint: { en: 'Describes WHEN he employed her: adverb.', da: 'كتوصف فوقاش شغلها: ظرف.' }, steps: [['verb + adverb (-ly).', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'He later gave her the employment contract for (sign) ______.', opts: ['signature', 'sign', 'signal', 'signed'], ans: '2. signature',
        hint: { en: 'for + noun.', da: 'for + اسم.' }, steps: [['for + noun: sign → signature.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH STATEMENT WITH THE APPROPRIATE FUNCTION. (4 pts)', rule: 'func', list: 'a. expressing a wish · b. asking for permission · c. apologizing · d. expressing opinion · e. giving advice', items: [
      { id: 'LF1', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“Can I go on an excursion with my friends, dad?” Rosa asked.', opts: fn([1, 0, 2, 3, 4]), ans: '1. b (asking for permission)', hint: { en: 'Can I …?', da: 'Can I …?' }, steps: [['Can I …? = asking for permission.', '']] },
      { id: 'LF2', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“If only I could go to Russia to support the Moroccan football team!”', opts: fn([0, 1, 2, 3, 4]), ans: '2. a (expressing a wish)', hint: { en: 'If only + could …', da: 'If only + could …' }, steps: [['If only = expressing a wish.', '']] },
      { id: 'LF3', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“You ought to think twice before changing your job.”', opts: fn([4, 0, 1, 2, 3]), ans: '3. e (giving advice)', hint: { en: 'You ought to …', da: 'You ought to …' }, steps: [['ought to = should = giving advice.', '']] },
      { id: 'LF4', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I’m sorry I stepped on your school bag.”', opts: fn([2, 0, 1, 3, 4]), ans: '4. c (apologizing)', hint: { en: 'I’m sorry I …', da: 'I’m sorry I …' }, steps: [['= apologizing.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nFor my next birthday, I would like to have … as a gift for the following reasons. First, …',
        models: ['For my next birthday, I would like to have a new smartphone as a gift for the following reasons. First, I need it to call my family and send messages to my friends. Second, I can use it to listen to music and take pictures at school or when I go out. Finally, a smartphone will help me search for information and do my homework easily.',
                 'For my next birthday, I would like to have some books as a gift for the following reasons. First, I enjoy reading stories in English and Arabic. Second, books can help me learn new words and improve my language. Finally, I can also share the books with my classmates, so we all enjoy reading together.'],
        hint: { en: 'Name the gift, then 3 reasons with First, Second, Finally.', da: 'سمي الهدية، ومن بعد 3 ديال الأسباب ب First, Second, Finally.' },
        steps: [['Fill the gap with the gift.', ''], ['3 reasons with linkers.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · informal email', task: 2,
        q: 'TASK 2: (6 pts) Write a reply to the following email.\n… You know, people do different things when they feel bored. Well, for me, I usually watch a movie or go for a walk. What about you?\nJane',
        models: ['Hi Jane,\nThanks for your email. I also get bored sometimes. When that happens, I usually listen to music or play football with my friends in the neighborhood. Sometimes, I help my mother at home, and it makes me feel good. Also, I enjoy reading comic books, especially before I sleep.\nWhat about you, do you read books when you feel bored?\nTake Care,',
                 'Hi Jane,\nThanks for your message. When I feel bored, I prefer to learn new languages online. For example, I try to practice English and sometimes a little Spanish. I also like to read about different cultures because it helps me understand people better. I believe this way I can open on the world and discover new ideas.\nWhat about you, have you ever tried learning a new language?\nBest wishes,'],
        hint: { en: 'Say what YOU do when you are bored (present simple + usually / sometimes) and ask Jane a question back.', da: 'قول شنو كدير نتا ملي كتمل (present simple + usually / sometimes) وسول Jane سؤال.' },
        steps: [['Greeting + thanks.', ''], ['Your activities with frequency adverbs (usually, sometimes) + why.', ''], ['A question back + closing. Do not sign.', '']] }
    ] }
  ]
};
})();
