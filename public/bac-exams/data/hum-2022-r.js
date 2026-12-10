/* Bac English · Human Sciences · 2022 · Rattrapage. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var BANK = ['equity', 'financial', 'infrastructure', 'illiterate', 'gap', 'racism'];
function bank(first) { return [first].concat(BANK.filter(function (w) { return w !== first; })); }
window.EXAMS['hum-2022-r'] = {
  track: 'hum', year: 2022, session: 'Rattrapage',
  title: 'Tafsila Khan: Comedy and Sight Loss',
  text: [
    { p: 1, t: 'Tafsila Khan is a mother of three from Wales. She was born with a hereditary disease called Cone-rod Dystrophy and has been partially blind. Starting from her primary school, Tafsila has faced the challenge of her disability and she has become a successful comedian.' },
    { p: 2, t: 'Tafsila realized that comedy was something inherent in her. In 2018, she signed up for See the Funny Side, a two-day course that teaches blind people how to prepare and perform a stand-up comedy routine in front of an audience. In spite of her sense of humor, Tafsila never thought she could go on stage one day to tell jokes. When her friends suggested that she should participate in _the course_, she signed up with a lot of hesitation. “Despite my worries, I decided to go for it anyway and I’m so glad I did,” says Tafsila.' },
    { p: 3, t: 'Though Tafsila was nervous at first, she found that comedy gave her a sense of confidence. With guidance from renowned comedian Georgie Morrell, she wrote and performed her first public laugh-out-loud piece about the relationship between sight loss and motherhood. Talking about the course, Tafsila says: “I felt like I really accomplished something. It has improved my health and wellbeing and opened so many doors for me.” Tafsila has performed funny routines in theaters across _the country_ for her own living and for community service purposes.' },
    { p: 4, t: 'Throughout her life, Tafsila has always used her sense of humor to make people talk to her and feel comfortable with her disability. That’s the reason why she found it easy to create and perform her first show. “I have told stories about funny experiences that have happened to me throughout my life to break the ice with new people who have never met someone with sight loss before. It puts them at ease and lets them know that they can talk to me normally and have a hilarious laugh,” says Tafsila.' },
    { p: 5, t: 'Today, Tafsila is an arts director who has managed to change the lives of so many people with disability. She’s training blind people on how to overcome disability and get integrated in their community.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE RIGHT ANSWER. (2 pts)', rule: 'main', items: [
      { id: 'A1', po: [1, 2, 0], kind: 'mcq', pts: 2, official: true, paper: true, lesson: 'Main idea', q: 'The text is about',
        opts: ['how comedy has changed Tafsila’s life.', 'how Tafsila helps other disabled people.', 'how Georgie Morrell helped Tafsila.'],
        ans: 'The right answer is: c (how comedy has changed Tafsila’s life.)',
        hint: { en: 'What is in almost every paragraph: comedy and Tafsila.', da: 'شنو كاين تقريبا فكل فقرة: الكوميديا و Tafsila.' },
        steps: [['Paragraphs 2–4: the comedy course, her confidence, her shows. Paragraph 5: her new life.', ''], ['Helping others (paragraph 5) and Georgie Morrell (one sentence) are details.', ''], ['how comedy has changed Tafsila’s life.', '']] }
    ] },
    { id: 'B', head: 'B. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (4 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tafsila Khan has got children.', tf: true, ev: [1, 'Tafsila Khan is a mother of three from Wales.'],
        opts: ['Tafsila Khan is a mother of three from Wales.', 'She wrote a piece about the relationship between sight loss and motherhood.', 'She was born with a hereditary disease called Cone-rod Dystrophy.'],
        ans: '1. T. ... a mother of three.', hint: { en: 'First sentence.', da: 'أول جملة.' }, steps: [['a mother of three = she has three children.', ''], ['True.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tafsila’s disability started when she was at primary school.', tf: false, ev: [1, 'She was born with a hereditary disease called Cone-rod Dystrophy'],
        opts: ['She was born with a hereditary disease called Cone-rod Dystrophy and has been partially blind.', 'Starting from her primary school, Tafsila has faced the challenge of her disability.', 'Tafsila realized that comedy was something inherent in her.'],
        ans: '2. F. ... born with disability/ hereditary disease', hint: { en: 'When did it start: at birth or at school?', da: 'فوقاش بدا: ملي تزادت ولا فالمدرسة؟' }, steps: [['“She was born with a hereditary disease”', 'Primary school is when she started FACING the challenge: a trap.'], ['False.', '']] },
      { id: 'B3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tafsila registered in the comedy course immediately when she heard about it.', tf: false, ev: [2, 'she signed up with a lot of hesitation.'],
        opts: ['When her friends suggested that she should participate in the course, she signed up with a lot of hesitation.', 'In 2018, she signed up for See the Funny Side, a two-day course.', 'Despite my worries, I decided to go for it anyway and I’m so glad I did.'],
        ans: '3. F. ... with a lot of hesitation.', hint: { en: 'immediately ≠ hesitation.', da: 'immediately ≠ hesitation.' }, steps: [['“she signed up with a lot of hesitation.”', ''], ['False.', '']] },
      { id: 'B4', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tafsila works now as an arts teacher.', tf: false, ev: [5, 'Today, Tafsila is an arts director'],
        opts: ['Today, Tafsila is an arts director who has managed to change the lives of so many people with disability.', 'She’s training blind people on how to overcome disability.', 'Tafsila has performed funny routines in theaters across the country.'],
        ans: '4. F. She is an arts director.', hint: { en: 'teacher or director?', da: 'أستاذة ولا مديرة؟' }, steps: [['“Today, Tafsila is an arts director”', ''], ['False.', '']] }
    ] },
    { id: 'C', head: 'C. ANSWER THE FOLLOWING QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What is the topic of Tafsila’s first public comedy show?', ev: [3, 'about the relationship between sight loss and motherhood.'],
        opts: ['The relationship between sight loss and motherhood.', 'Her life as a student at primary school in Wales.', 'The work of the comedian Georgie Morrell.'], ans: '1. …the relationship between sight loss and motherhood.',
        hint: { en: 'Find “her first public”.', da: 'قلب على “her first public”.' }, steps: [['“her first public laugh-out-loud piece about the relationship between sight loss and motherhood.”', '']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How does Tafsila use the money she makes from her comedy shows?', ev: [3, 'for her own living and for community service purposes.'],
        opts: ['For her own living and for community services.', 'To pay for her children’s school only.', 'To buy a theater in Wales.'], ans: '2. ... for her own living and for community services.',
        hint: { en: 'End of paragraph 3.', da: 'آخر الفقرة 3.' }, steps: [['“for her own living and for community service purposes.”', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How does Tafsila help blind people?', ev: [5, 'She’s training blind people on how to overcome disability and get integrated in their community.'],
        opts: ['She trains them on how to overcome disability and get integrated into their community.', 'She gives them the money from her comedy shows so they can see good doctors.', 'She tells them funny jokes on TV every week to make them feel happy at home.'], ans: '3. She trains them on how to overcome disability and get integrated into their community.',
        hint: { en: 'Last sentence.', da: 'آخر جملة.' }, steps: [['“She’s training blind people on how to overcome disability and get integrated in their community.”', '']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The aim of See the Funny Side comedy course is to …', ev: [2, 'teaches blind people how to prepare and perform a stand-up comedy routine in front of an audience.'],
        opts: ['teach blind people how to prepare and perform a stand-up comedy in front of an audience.', 'cure blind people of Cone-rod Dystrophy in only two days with new kinds of medicine.', 'help mothers of three children find good jobs in the big theaters across Wales.'],
        ans: '1. …teach blind people how to prepare and perform a stand-up comedy in front of an audience.', hint: { en: 'What does the course teach?', da: 'شنو كيعلم التكوين؟' }, steps: [['“a two-day course that teaches blind people how to prepare and perform …”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Self-confidence, good health and wellbeing are …', ev: [3, 'It has improved my health and wellbeing and opened so many doors for me.'],
        opts: ['some of the benefits Tafsila got from the course.', 'the problems of blind people in Wales.', 'the topics of Tafsila’s first show.'], ans: '2. ... some of the benefits/good things/rewards Tafsila got/learnt from the course.',
        hint: { en: 'What are they for Tafsila? Paragraph 3.', da: 'شنو هوما بالنسبة ل Tafsila؟ الفقرة 3.' }, steps: [['confidence + “It has improved my health and wellbeing” = benefits of the course.', 'Name the category of the examples.']] }
    ] },
    { id: 'E', head: 'E. CHOOSE THE RIGHT ANSWER. (2 pts)', rule: 'syn', items: [
      { id: 'E1', po: [1, 0, 2], kind: 'mcq', pts: 1, paper: true, lesson: 'Words in context', q: '“renowned” (paragraph 3) means:', ev: [3, 'renowned'], opts: ['famous.', 'serious.', 'disabled.'], ans: '1.b.famous',
        hint: { en: 'renowned comedian Georgie Morrell', da: 'renowned comedian Georgie Morrell' }, steps: [['renowned = famous.', '']] },
      { id: 'E2', po: [1, 2, 0], kind: 'mcq', pts: 1, paper: true, lesson: 'Words in context', q: '“to break the ice” (paragraph 4) means:', ev: [4, 'to break the ice with new people'], opts: ['to start a conversation with someone.', 'to drink something cold.', 'to stop talking to a person.'], ans: '2. c. to start a conversation with someone.',
        hint: { en: 'With new people who never met her before.', da: 'مع ناس جدد عمرهم ما شافوها.' }, steps: [['break the ice = start talking and make people comfortable.', 'An idiom: do not translate word by word.']] }
    ] },
    { id: 'F', head: 'F. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the course (paragraph 2)', ev: [2, 'participate in _the course_'], opts: ['See the Funny Side', 'primary school', 'motherhood'], ans: '1. See the Funny Side',
        hint: { en: 'Which course is named in paragraph 2?', da: 'أشمن تكوين مذكور فالفقرة 2؟' }, steps: [['the course = See the Funny Side.', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the country (paragraph 3)', ev: [3, 'across _the country_'], opts: ['Wales', 'England', 'Morocco'], ans: '2.Wales',
        hint: { en: 'Where is Tafsila from?', da: 'منين Tafsila؟' }, steps: [['“a mother of three from Wales” → the country = Wales.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LIST. (3 pts)', rule: 'vocab', list: 'illiterate - gap - financial - equity - infrastructure - racism', items: [
      { id: 'LA1', po: [3, 4, 1, 0, 2, 5], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Our school has decided to include more females in the school councils in order to promote gender ______.', opts: bank('equity'), ans: '1. equity', hint: { en: 'gender ______', da: 'gender ______' }, steps: [['gender equity.', '']] },
      { id: 'LA2', po: [3, 4, 0, 1, 2, 5], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Young people should have access to ______ resources in order to secure their autonomy.', opts: bank('financial'), ans: '2. financial', hint: { en: '______ resources = money.', da: '______ resources = الفلوس.' }, steps: [['financial resources.', '']] },
      { id: 'LA3', po: [3, 4, 2, 1, 0, 5], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'A strong technological ______ is necessary for a powerful economy.', opts: bank('infrastructure'), ans: '3. infrastructure', hint: { en: 'Networks, buildings, equipment.', da: 'الشبكات، البنايات، التجهيزات.' }, steps: [['technological infrastructure.', '']] }
    ] },
    { id: 'LB', head: 'B. PUT THE WORDS IN BRACKETS IN THE CORRECT FORM. (1 pt)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'Our association has signed a (partner) ______ with the local authorities.', opts: ['partnership', 'partner', 'partners', 'partnered'], ans: '1. partnership', hint: { en: 'sign a + noun.', da: 'sign a + اسم.' }, steps: [['partner → partnership.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'To take part in this activity, students need their parents’ (permit) ______.', opts: ['permission', 'permit', 'permitted', 'permissive'], ans: '2. permission', hint: { en: 'parents’ + noun.', da: 'parents’ + اسم.' }, steps: [['permit → permission.', '']] }
    ] },
    { id: 'LC', head: 'C. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LC1', kind: 'mcq', pts: 0.5, lesson: 'Conditionals', q: 'If Alex (ask) ______ about the documents, I would have sent them earlier.', opts: ['had asked', 'asked', 'has asked'], ans: '1. had asked', hint: { en: 'would have sent → 3rd conditional.', da: 'would have sent ← 3rd conditional.' }, steps: [['If + had + V3.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 0.5, lesson: 'Gerund / infinitive', q: 'Nadine has tried (fix) ______ the computer many times but it always crashes.', opts: ['to fix', 'fixing', 'fixed'], ans: '2. to fix', hint: { en: 'try to = make an effort.', da: 'try to = حاول.' }, steps: [['try to + verb.', '']] },
      { id: 'LC3', kind: 'mcq', pts: 0.5, lesson: 'Tenses', q: 'I (call) ______ you twice yesterday but you didn’t answer.', opts: ['called', 'have called', 'had called'], ans: '3. called', hint: { en: 'yesterday', da: 'yesterday' }, steps: [['past simple.', '']] },
      { id: 'LC4', kind: 'mcq', pts: 0.5, lesson: 'Modals', q: 'Jamal didn’t come to the meeting yesterday. He (might/forget) ______ about it.', opts: ['might have forgotten', 'might forget', 'might forgot'], ans: '4.might have forgotten', hint: { en: 'A guess about the past: modal + have + V3.', da: 'تخمين على الماضي: modal + have + V3.' }, steps: [['might have forgotten.', '']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES AS SUGGESTED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'We worked hard yesterday, but we didn’t finish the preparations for the party.\nDespite …',
        opts: ['Despite working hard yesterday, we didn’t finish the preparations.', 'Despite we worked hard yesterday, we didn’t finish the preparations.', 'Despite of working hard, we didn’t finish the preparations.'], ans: '1… the hard work/working hard/the fact that we worked hard, we didn’t…',
        hint: { en: 'Despite + -ing / noun.', da: 'Despite + -ing / اسم.' }, steps: [['Despite working hard / the hard work, …', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“I will send them an email soon,” said the secretary.\nThe secretary said that she …',
        opts: ['The secretary said that she would send them an email soon.', 'The secretary said that she will sent them an email soon.', 'The secretary said that she would have send them an email.'], ans: '2. ... would send …...',
        hint: { en: 'will → would.', da: 'will ← would.' }, steps: [['would send.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'The fire destroyed the whole forest.\nThe whole forest …',
        opts: ['The whole forest was destroyed (by the fire).', 'The whole forest destroyed by the fire.', 'The whole forest has destroying by the fire.'], ans: '3…was destroyed ( by the fire).',
        hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['was destroyed.', '']] }
    ] },
    { id: 'LE', head: 'E. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LE1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'The team dismissed the coach ______ his poor performance during the last African Cup.', opts: ['because of', 'although', 'therefore'], ans: '1. because of', hint: { en: 'A noun phrase (his poor performance) gives the cause.', da: 'اسم (his poor performance) كيعطي السبب.' }, steps: [['because of + noun.', '']] },
      { id: 'LE2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'Scientists are experimenting with a new medicine ______ may cure many types of influenza.', opts: ['which', 'who', 'whose'], ans: '2. which', hint: { en: 'A thing + a verb.', da: 'حاجة + فعل.' }, steps: [['which.', '']] }
    ] },
    { id: 'LF', head: 'F. CHOOSE THE APPROPRIATE RESPONSE. (2 pts)', rule: 'func', items: [
      { id: 'LF1', po: [0, 1, 2], kind: 'mcq', pts: 1, paper: true, lesson: 'Functions', q: 'Anass: “Sorry, but the charger I bought from here is not working.”\nShop assistant: ______', opts: ['I’m afraid there is nothing I can do.', 'It’s my pleasure.', 'That sounds good!'], ans: '1. a. I’m afraid there is nothing I can do.',
        hint: { en: 'A complaint: which reply answers it?', da: 'شكاية: أشمن جواب كيناسبها؟' }, steps: [['Responding to a complaint (here: refusing politely).', 'The other two do not respond to a complaint.']] },
      { id: 'LF2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Mourad: “I couldn’t install Excel on my computer.”\nJamal: ______', opts: ['Do you think I can help?', 'I couldn’t agree more.', 'Definitely.'], ans: '2. c. Do you think I can help?',
        hint: { en: 'A problem → offer help.', da: 'مشكل ← اعرض المساعدة.' }, steps: [['Offering help.', '']] }
    ] },
    { id: 'LG', head: 'G. WRITE APPROPRIATE RESPONSES TO THE FOLLOWING SITUATIONS. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Journalist: The facilities in our stadiums have improved a lot in the last few years.\nYou: ______', opts: ['I don’t think so. We still need to integrate technology into these facilities.', 'Thank you so much. You are very kind to invite me to the new stadium.', 'I’m sorry to hear that. I really hope your team wins the next match.'],
        ans: '1. You: I don’t think so. We still need to integrate technology into these facilities.', hint: { en: 'An opinion → agree / disagree + reason.', da: 'رأي ← وافق / ارفض + سبب.' }, steps: [['I don’t think so + reason (agreeing is also accepted).', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Jack: Unfortunately, our company hasn’t made enough profits this year.\nBob: ______', opts: ['That’s so sad but I have a good feeling that next year is going to be a good year for all of us.', 'Congratulations! That’s great news for the whole company and for all of us this year.', 'Yes, please. I would love to join you and your friends at the party next week.'],
        ans: '2. Bob: That’s so sad but I have a good feeling that next year is going to be a good year for all of us.', hint: { en: 'Bad news → sympathy + hope.', da: 'خبر خايب ← تعاطف + أمل.' }, steps: [['Responding to bad news.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nHaving a friend is very important for me. First, …',
        models: ['Having a friend is very important for me. First, a friend is someone I can talk to and share my feelings with. It\'s great to have someone who understands and listens. Second, friends make life more fun. We can play games, go on adventures, and laugh together. Third, when I have a friend, I don\'t feel lonely. It\'s comforting to know that there\'s someone there for me. Overall, having a friend is like having a special person to enjoy life with and support each other.'],
        hint: { en: 'Reasons: sharing feelings, fun, not feeling lonely, support.', da: 'أسباب: مشاركة المشاعر، المتعة، ما تحسش بالوحدة، الدعم.' },
        steps: [['Keep the start; reason 1 after “First,”.', ''], ['Second, Third, Overall.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · formal email', task: 2,
        q: 'TASK 2: (6 pts) Write an e-mail to the local authorities suggesting services and facilities (stadiums, parks, transportation …) which young people need in your area.\nDear Sir or Madam,',
        models: ['Dear Sir or Madam,\nI hope this email finds you well. I am writing to suggest some services and facilities that would greatly benefit the young people in our area.\nFirstly, it would be fantastic to have more recreational spaces like parks and stadiums. Young people often seek places to engage in sports and outdoor activities, and having well-maintained parks and stadiums would provide a wonderful opportunity for them to stay active and healthy.\nAdditionally, improved transportation services would greatly enhance the mobility of the youth in our area. Better public transportation options or the creation of dedicated spaces for biking and walking could make it easier for young people to access different parts of the community.\nMoreover, establishing community centers or youth clubs could provide a space for socializing, learning, and organizing events. These centers could host workshops, educational programs, and recreational activities, creating a sense of community among the youth.\nI believe investing in these services and facilities would not only contribute to the well-being of our young population but also foster a sense of community and connection. I appreciate your consideration of these suggestions and am hopeful for positive changes in our area.\nThank you for your time and attention.\nBest regards,'],
        hint: { en: 'Formal email: purpose, 3 suggestions (would / could) + why, polite closing.', da: 'ايميل رسمي: الهدف، 3 اقتراحات (would / could) + علاش، خاتمة مؤدبة.' },
        steps: [['I am writing to suggest …', 'Formal: no contractions, polite modals.'], ['Firstly / Additionally / Moreover + facility + benefit.', ''], ['Thank you for your time. Best regards,', '']] }
    ] }
  ]
};
})();
