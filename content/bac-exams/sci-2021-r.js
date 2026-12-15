/* Bac English · Scientific & technical streams · 2021 · Rattrapage. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['asking for advice', 'responding to request', 'asking for opinion', 'making a suggestion', 'making a request'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
window.EXAMS['sci-2021-r'] = {
  track: 'sci', year: 2021, session: 'Rattrapage',
  title: 'Turning Fog into Water in Dar Si Hmad',
  gloss: 'تحويل الضباب إلى ماء · Collecte de brouillard',
  text: [
    { p: 1, t: '“Everyone was leaving the village where I grew up, and it was all because of water shortage,” says Jamila Bargach. Her village in Sidi Ifni in rural Morocco has known severe drought. However, _this region_ has one precious resource: fog. “We began to read about fog collecting projects around the world, and we decided to try it here as we have on average 143 days of fog a year,” says Bargach.' },
    { p: 2, t: 'The fog is caused by a unique microclimate. The air turns into heavy fog, particularly between December and June. For years, the community saw this as a bad thing: _they_ believed the fog prevented rainfall and made people sick.' },
    { p: 3, t: 'The fog collecting project in Dar Si Hmad consisted of using nets to capture the fog at an altitude of 1,225 m on the top of Mount Boutmezguida. About 6,300 litres of water can be collected daily. The water is then filtered and mixed with underground water before it reaches 400 people in five villages through 8 km of pipelines.' },
    { p: 4, t: 'The benefits of the project are obvious: clean water is instant and free for the population. “We used to spend at least five hours going to collect water every day in neighbouring villages. This made it very difficult for us to go to school because it’s just accepted by everyone that it’s a woman’s job to go and get water,” says Zeyna Hamou, a local woman who works as a coordinator for Dar Si Hmad project.' },
    { p: 5, t: 'The idea of collecting fog was first developed in South America in the 1980s and there are other projects in the US and Africa. Dar Si Hmad is planning to install the next generation of fog nets, developed in Germany. These larger nets will double the amount of water collected and connect other villages to the network.' },
    { p: 6, t: 'In recognition of its contribution to finding solutions to climate change, Dar Si Hmad was awarded the 2016 UN Momentum for Change award. The project members travelled to receive the award at the COP22 climate change conference in Marrakech.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE RIGHT ANSWER. (1 pt)', rule: 'main', items: [
      { id: 'A1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Main idea', paper: true, q: 'The text is about',
        opts: ['a solution to water shortage in Dar Si Hmad.', 'the causes of fog in Dar Si Hmad.', 'the effects of illiteracy in Dar Si Hmad.'],
        ans: 'The right answer is: 3. a solution to water shortage in Dar Si Hmad.',
        hint: { en: 'The problem is water shortage. What is the whole text about: the fog itself, or using it?', da: 'المشكل هو نقص الماء. النص على الضباب بوحدو، ولا على الاستفادة منو؟' },
        steps: [['Paragraph 1: problem = water shortage. Paragraphs 3–6: the fog project, its benefits, its future, its award.', ''], ['The causes of fog are only one sentence (paragraph 2); school is one example (paragraph 4).', ''], ['a solution to water shortage in Dar Si Hmad.', '']] }
    ] },
    { id: 'B', head: 'B. ANSWER THE FOLLOWING QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why were villagers leaving Dar Si Hmad?',
        ev: [1, 'Everyone was leaving the village where I grew up, and it was all because of water shortage,'],
        opts: ['Because of water shortage.', 'Because of the heavy fog.', 'Because of illness and rain.'], ans: 'Because of water shortage.',
        hint: { en: 'Find “leaving” in the first sentence.', da: 'قلب على “leaving” فأول جملة.' },
        steps: [['“Everyone was leaving the village … and it was all because of water shortage”', '']] },
      { id: 'B2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why was it difficult for women in Dar Si Hmad to go to school before the project?',
        ev: [4, 'We used to spend at least five hours going to collect water every day in neighbouring villages.'],
        opts: ['Because they spent many hours collecting water.', 'Because the school was 8 km away from the village.', 'Because the fog made them sick every winter.'],
        ans: 'Because they spent many hours collecting water.',
        hint: { en: 'Zeyna explains it in paragraph 4: “This made it very difficult …”. What is “This”?', da: 'Zeyna كتشرح فالفقرة 4: “This made it very difficult …”. شنو هو “This”؟' },
        steps: [['“We used to spend at least five hours going to collect water every day … This made it very difficult for us to go to school”', '“This” = the five hours of collecting water.'], ['Because they spent many hours collecting water.', '']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How much water is collected from the fog nets every day?',
        ev: [3, 'About 6,300 litres of water can be collected daily.'],
        opts: ['About 6,300 litres.', 'About 1,225 litres.', 'About 143 litres.'], ans: 'About 6,300 litres.',
        hint: { en: '“every day” = “daily”. Paragraph 3.', da: '“every day” = “daily”. الفقرة 3.' },
        steps: [['“About 6,300 litres of water can be collected daily.”', '1,225 m is the altitude; 143 is days of fog a year.']] }
    ] },
    { id: 'C', head: 'C. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'C1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Before the project, villagers had a negative attitude towards fog.', tf: true,
        ev: [2, '_they_ believed the fog prevented rainfall and made people sick.'],
        opts: ['For years, the community saw this as a bad thing: they believed the fog prevented rainfall and made people sick.', 'The fog is caused by a unique microclimate.', 'However, this region has one precious resource: fog.'],
        ans: 'T: they believed fog prevented rainfall and made people sick.',
        hint: { en: '“negative attitude” = they thought fog was bad. Paragraph 2.', da: '“negative attitude” = كانو كيشوفو الضباب خايب. الفقرة 2.' },
        steps: [['“the community saw this as a bad thing: they believed the fog prevented rainfall and made people sick.”', ''], ['True.', '“precious resource” is the new, positive view.']] },
      { id: 'C2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Villagers have to pay for the water they get from the fog collecting project.', tf: false,
        ev: [4, 'clean water is instant and free for the population.'],
        opts: ['The benefits of the project are obvious: clean water is instant and free for the population.', 'The water is then filtered and mixed with underground water before it reaches 400 people.', 'About 6,300 litres of water can be collected daily.'],
        ans: 'F: the text says water is “instant and free”.',
        hint: { en: '“pay”: look for a word about price in paragraph 4.', da: '“pay”: قلب على كلمة على الثمن فالفقرة 4.' },
        steps: [['“clean water is instant and free for the population.”', 'free = no payment.'], ['False.', '']] },
      { id: 'C3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Morocco was the first country to set up a fog collecting project.', tf: false,
        ev: [5, 'The idea of collecting fog was first developed in South America in the 1980s'],
        opts: ['The idea of collecting fog was first developed in South America in the 1980s.', 'Dar Si Hmad is planning to install the next generation of fog nets, developed in Germany.', 'We began to read about fog collecting projects around the world.'],
        ans: 'F: the idea was first developed in South America.',
        hint: { en: 'Find “first” in paragraph 5.', da: 'قلب على “first” فالفقرة 5.' },
        steps: [['“The idea of collecting fog was first developed in South America in the 1980s”', ''], ['False.', 'Germany developed the NEW nets, not the first project.']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE SENTENCES WITH INFORMATION FROM THE TEXT. (3 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Before it reaches villages, the water collected from fog is …',
        ev: [3, 'The water is then filtered and mixed with underground water before it reaches 400 people'],
        opts: ['filtered and mixed with underground water.', 'sold to neighbouring villages.', 'stored in Germany.'], ans: '… filtered and mixed with underground water.',
        hint: { en: 'Find “before it reaches” in paragraph 3.', da: 'قلب على “before it reaches” فالفقرة 3.' },
        steps: [['“The water is then filtered and mixed with underground water before it reaches 400 people”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: '… will increase the amount of water collected.',
        ev: [5, 'These larger nets will double the amount of water collected'],
        opts: ['The next generation of fog nets', 'The COP22 climate conference', 'The 8 km of pipelines'], ans: 'The next generation of fog nets will increase the amount of water collected.',
        hint: { en: '“increase” = “double”. Paragraph 5.', da: '“increase” = “double”. الفقرة 5.' },
        steps: [['“These larger nets will double the amount of water collected”', '“These larger nets” = the next generation of fog nets.']] },
      { id: 'D3', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Dar Si Hmad got the 2016 UN Momentum for Change award for …',
        ev: [6, 'In recognition of its contribution to finding solutions to climate change'],
        opts: ['finding solutions to climate change.', 'helping women go to school.', 'inventing the first fog nets.'], ans: '… finding solutions to climate change.',
        hint: { en: '“In recognition of …” gives the reason for the award.', da: '“In recognition of …” كتعطي سبب الجائزة.' },
        steps: [['“In recognition of its contribution to finding solutions to climate change, Dar Si Hmad was awarded …”', '']] }
    ] },
    { id: 'E', head: 'E. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (3 pts)', rule: 'syn', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'serious (paragraph 1)', ev: [1, 'severe'],
        opts: ['severe', 'precious', 'rural', 'average'], ans: 'serious → severe',
        hint: { en: 'An adjective before “drought”.', da: 'صفة قبل “drought”.' },
        steps: [['“has known severe drought”', 'severe = very serious.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'exceptional (paragraph 2)', ev: [2, 'unique'],
        opts: ['unique', 'heavy', 'bad', 'sick'], ans: 'exceptional → unique',
        hint: { en: 'An adjective before “microclimate”.', da: 'صفة قبل “microclimate”.' },
        steps: [['“a unique microclimate”', 'unique = the only one of its kind = exceptional.']] },
      { id: 'E3', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'collect (paragraph 3)', ev: [3, 'capture'],
        opts: ['capture', 'reach', 'mix', 'filter'], ans: 'collect → capture',
        hint: { en: 'A verb: using nets to … the fog.', da: 'فعل: using nets to … the fog.' },
        steps: [['“using nets to capture the fog”', 'capture = catch, collect.']] }
    ] },
    { id: 'F', head: 'F. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'this region (paragraph 1)', ev: [1, 'However, _this region_ has one precious resource'],
        opts: ['Sidi Ifni in rural Morocco', 'South America', 'Mount Boutmezguida'], ans: 'this region → Sidi Ifni in rural Morocco',
        hint: { en: 'Which place is named just before?', da: 'شمن بلاصة تذكرات قبل مباشرة؟' },
        steps: [['“Her village in Sidi Ifni in rural Morocco has known severe drought. However, this region …”', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'they (paragraph 2)', ev: [2, '_they_ believed the fog'],
        opts: ['the community (villagers)', 'the nets', 'the fog collecting projects'], ans: 'they → the community (villagers)',
        hint: { en: 'Who “believed”? People.', da: 'شكون اللي “believed”؟ ناس.' },
        steps: [['“the community saw this as a bad thing: they believed …”', 'community = a group of people → they.']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LISTS. (4 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'You should ______ your sister’s advice. She’s more experienced.', opts: ['take', 'notice', 'bring'], ans: '1. take',
        hint: { en: 'A collocation with “advice”.', da: 'collocation مع “advice”.' }, steps: [['take advice = follow it.', '']] },
      { id: 'LA2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'I ______ your photo while I was looking at some Facebook profiles.', opts: ['came across', 'brought up', 'turned down'], ans: '2. came across',
        hint: { en: 'Find something by chance.', da: 'لقا شي حاجة بالصدفة.' }, steps: [['come across = find by chance.', 'turn down = refuse; bring up = raise a child / a topic.']] },
      { id: 'LA3', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'Scientists believe that Earth is getting warmer ______ gas emissions.', opts: ['due to', 'as', 'because'], ans: '3. due to',
        hint: { en: 'A NOUN follows the gap (gas emissions).', da: 'مور الفراغ كاين اسم (gas emissions).' }, steps: [['due to / because of + noun; because / as + clause.', '']] },
      { id: 'LA4', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'We need to go to a café ______ internet connection is better.', opts: ['where', 'who', 'which'], ans: '4. where',
        hint: { en: 'A place + a complete clause.', da: 'مكان + جملة كاملة.' }, steps: [['“internet connection is better” is complete → where.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Internet (safe) ______ has become a priority for all users.', opts: ['safety', 'safe', 'safely', 'save'], ans: '1. safety',
        hint: { en: 'The subject of “has become”: a noun.', da: 'فاعل “has become”: اسم.' }, steps: [['Internet safety = a noun phrase.', 'safe → safety.']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Why did you (conclusion) ______ your essay with an idea that has nothing to do with the topic?', opts: ['conclude', 'conclusion', 'conclusive', 'concluding'], ans: '2. conclude',
        hint: { en: 'Why did you + base verb.', da: 'Why did you + الفعل فالمصدر.' }, steps: [['did + base verb.', 'conclusion → conclude.']] }
    ] },
    { id: 'LC', head: 'C. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Poor Janet! She (break) ______ her arm when she was skateboarding last week.', opts: ['broke', 'has broken', 'was breaking'], ans: '1. broke',
        hint: { en: 'last week + an action that interrupts.', da: 'last week + حدث قطع آخر.' }, steps: [['Short action interrupting a longer one (was skateboarding) → past simple: broke.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Although Soumia and Rachid (know) ______ each other for only one month, they are already thinking about getting married.', opts: ['have known', 'knew', 'are knowing'], ans: '2. have known',
        hint: { en: '“for only one month” + still true now.', da: '“for only one month” + مازال صحيح دابا.' }, steps: [['for + duration, up to now → present perfect.', '“know” is a state verb: no -ing.']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES AS INDICATED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Let’s share the photos with the rest of the group,” Samira said.\nSamira suggested …',
        opts: ['Samira suggested sharing the photos with the rest of the group.', 'Samira suggested to share the photos with the rest of the group.', 'Samira suggested let’s share the photos with the rest of the group.'],
        ans: 'Samira suggested sharing the photos with the rest of the group.',
        hint: { en: 'suggest + -ing.', da: 'suggest + -ing.' }, steps: [['“Let’s” = suggestion → suggested + -ing.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'The students organized the graduation ceremony in the school library.\nThe graduation ceremony …',
        opts: ['The graduation ceremony was organized in the school library.', 'The graduation ceremony organized in the school library.', 'The graduation ceremony has organizing in the school library.'],
        ans: 'The graduation ceremony was organized in the school library.',
        hint: { en: 'organized (past) → was + V3.', da: 'organized (ماضي) ← was + V3.' }, steps: [['was organized (by the students) in the school library.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Purpose', q: 'Mouhcine moved to the city centre. He wanted to be close to his office.\n… in order to …',
        opts: ['Mouhcine moved to the city centre in order to be close to his office.', 'Mouhcine moved to the city centre in order to he was close to his office.', 'Mouhcine moved to the city centre in order to being close to his office.'],
        ans: 'Mouhcine moved to the city centre in order to be close to his office.',
        hint: { en: 'in order to + base verb.', da: 'in order to + الفعل فالمصدر.' }, steps: [['in order to + be.', '']] }
    ] },
    { id: 'LE', head: 'E. MATCH EACH EXPRESSION TO ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. asking for advice · b. responding to request · c. asking for opinion · d. making a suggestion · e. making a request', items: [
      { id: 'LE1', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“What do you think of my performance today?”', opts: fn([2, 0, 1, 3, 4]), ans: '1. c. asking for opinion',
        hint: { en: 'What do you think of …?', da: 'What do you think of …?' }, steps: [['= asking for opinion.', '']] },
      { id: 'LE2', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“It’s sunny! Why don’t we go for a walk?”', opts: fn([3, 0, 1, 2, 4]), ans: '2. d. making a suggestion',
        hint: { en: 'Why don’t we …?', da: 'Why don’t we …?' }, steps: [['= making a suggestion.', '']] },
      { id: 'LE3', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I need your phone to make a call.”', opts: fn([4, 0, 1, 2, 3]), ans: '3. e. making a request',
        hint: { en: 'I need your …', da: 'I need your …' }, steps: [['= making a request.', '']] },
      { id: 'LE4', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“How should I insert a video in my PowerPoint presentation?”', opts: fn([0, 1, 2, 3, 4]), ans: '4. a. asking for advice',
        hint: { en: 'How should I …?', da: 'How should I …?' }, steps: [['How should I …? = asking for advice.', '']] }
    ] },
    { id: 'LF', head: 'F. WHAT WOULD YOU SAY IN THE FOLLOWING SITUATION? (2 pts)', rule: 'func2', items: [
      { id: 'LF1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'You gave your friend your laptop and she/he deleted some of your documents by accident.\nYou: (complain) ______',
        opts: ['I can’t believe you deleted some of my documents!', 'Thank you for taking care of my laptop!', 'Could you lend me your laptop, please?'],
        ans: 'You: I can’t believe you deleted some of my documents!',
        hint: { en: 'Show you are unhappy.', da: 'بين بلي ما عجبكش الحال.' }, steps: [['Complaining: I can’t believe … / I’m not happy that …', '']] },
      { id: 'LF2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Your friend: (apologizes) ______',
        opts: ['I’m really sorry. It was an accident.', 'Never mind. It doesn’t matter.', 'Well done! I’m proud of you.'],
        ans: 'Your friend: I’m really sorry. It was an accident.',
        hint: { en: 'Apologising, not accepting an apology.', da: 'الاعتذار، ماشي قبول الاعتذار.' }, steps: [['Apologising: I’m really sorry …', '“Never mind” ACCEPTS an apology: a trap.']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nThere are many things we can do to make our school beautiful and clean. First, …',
        models: ['There are many things we can do to make our school beautiful and clean. First, we should throw rubbish in the bins instead of leaving it on the floor. Also, students can plant flowers and trees in the schoolyard to make it look more attractive. In addition, painting the walls and keeping the classrooms tidy will create a better learning environment. Moreover, we can organize cleaning campaigns every month with the help of teachers. For example, last year my class cleaned the library and it became more comfortable for everyone. Finally, if all students work together, our school will be a clean and beautiful place where we feel proud to study.',
                 'There are many things we can do to make our school beautiful and clean. First, we should avoid writing on the walls and desks because it makes the classrooms look dirty. Furthermore, students need to respect the schoolyard by not throwing plastic bottles or papers on the ground. Besides, we can decorate the corridors with posters and drawings to make the place more colorful. For example, some students in my school created a mural about protecting the environment, and it made the entrance very nice. In addition, teachers and students can work together to keep the garden green and fresh. To conclude, a clean school means a healthy space where everyone enjoys learning.'],
        hint: { en: 'Ideas: bins, plants, painting, cleaning campaigns, posters.', da: 'أفكار: الزبالات، النباتات، الصباغة، حملات التنظيف، الملصقات.' },
        steps: [['Keep the start; idea 1 after “First,” with should / can.', ''], ['More ideas + one example; conclusion.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Covid-19 has seriously affected the whole world.\nWrite a short article for your school magazine about the social and economic problems which Moroccans have faced because of this pandemic.',
        models: ['Covid-19 and Its Impact on Moroccans\nCovid-19 has seriously affected the whole world, and Morocco was no exception. This pandemic changed people’s lives in many social and economic ways.\nSocially, people had to stay at home for a long time. Students could not go to school, and many young people felt lonely without meeting their friends. Families were also not able to celebrate weddings or visit each other, which was very hard.\nEconomically, thousands of workers lost their jobs, especially in cafés, hotels, and tourism. Small businesses closed their doors, and many families had financial problems. Some people even needed support from the government or charities to survive.\nIn conclusion, Covid-19 created both social and economic problems in Morocco, but it also reminded us how important solidarity and patience are in difficult times.'],
        hint: { en: 'Two blocks asked: social problems, then economic problems.', da: 'جوج ديال الأجزاء مطلوبين: المشاكل الاجتماعية، ومن بعد الاقتصادية.' },
        steps: [['Title + introduction.', ''], ['Socially, … / Economically, … one paragraph each.', 'Clear blocks show you answered both parts.'], ['Conclusion.', '']] }
    ] }
  ]
};
})();
