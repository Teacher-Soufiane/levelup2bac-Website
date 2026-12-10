/* Bac English · Scientific & technical streams · 2021 · Normale. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['asking for opinion', 'making a request', 'disagreeing', 'making a suggestion', 'complaining'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
window.EXAMS['sci-2021-n'] = {
  track: 'sci', year: 2021, session: 'Normale',
  title: 'A Smart Suitcase for the Visually-Impaired',
  text: [
    { p: 1, t: 'The company IBM Japan and four other partners are developing a smart suitcase that uses Artificial Intelligence (AI) to help people with visual disabilities to travel alone with greater freedom and security.' },
    { p: 2, t: 'Visually-impaired people usually face problems using public transport and accessing other services. Luckily, there are canes and guide dogs to lead them around obstacles. _These aids_ will soon be complemented with smart suitcases which would help them to travel independently.' },
    { p: 3, t: 'Chieko Asakawa, an IBM Japan fellow who has vision problems, walks with the assistance of the first prototype of a robotic suitcase equipped with AI. The smart suitcase, which has been inspired by a proposal from Chieko, is equipped with a sensor, a camera, and a battery to detect obstacles and alert its users through tactile sensation. According to its designers, it will also notify users if friends approach or if there are cafés and other facilities nearby through an audio system.' },
    { p: 4, t: 'In an interview with a Japanese newspaper, Chieko said that she got the idea when she was pushing a suitcase in front of her during a business trip. She thought that visually-impaired people could walk safely if a suitcase would scan the surroundings for danger.' },
    { p: 5, t: 'Different companies are contributing to the development of the suitcase. IBM Japan will be responsible for Artificial Intelligence integrated into the suitcase. For its part, Alps Alpine will be responsible for tactile technology, Omron for image recognition and detection techniques, Shimizu for the navigation system, and Mitsubishi Motors for automotive technologies.' },
    { p: 6, t: 'The smart suitcase will be used at airports, shopping centres, and in other indoor areas. It will later be improved so that users can use it in outdoor areas. _The device_ is expected to be on the market in 2022.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE BEST ANSWER. (1 pt)', rule: 'main', items: [
      { id: 'A1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Main idea', paper: true, q: 'The text is about',
        opts: ['an invention for the visually-impaired.', 'a visually-impaired Japanese woman.', 'a famous robotics company in Japan.'],
        ans: 'a. an invention for the visually-impaired.',
        hint: { en: 'What is in every paragraph: Chieko, IBM, or the suitcase?', da: 'شنو كاين فكل فقرة: Chieko، IBM، ولا الحقيبة؟' },
        steps: [['Every paragraph talks about the smart suitcase: who makes it, how it works, when it comes.', ''], ['Chieko appears in 2 paragraphs only; IBM is one of five companies.', 'Choose the idea that covers the whole text.'], ['an invention for the visually-impaired.', '']] }
    ] },
    { id: 'B', head: 'B. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'When did Chieko first have the idea of the smart suitcase?',
        ev: [4, 'she got the idea when she was pushing a suitcase in front of her during a business trip.'],
        opts: ['When she was pushing a suitcase in front of her during a business trip.', 'When she gave an interview to a Japanese newspaper about her life.', 'When she was walking in an airport with her guide dog and cane.'],
        ans: '...when she was pushing a suitcase in front of her during a business trip.',
        hint: { en: 'Find “got the idea” in paragraph 4.', da: 'قلب على “got the idea” فالفقرة 4.' },
        steps: [['“Chieko said that she got the idea when she was pushing a suitcase in front of her during a business trip.”', 'The interview is where she TOLD the story, not when she had the idea.']] },
      { id: 'B2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What will be Alps Alpine’s contribution to the design of the smart suitcase?',
        ev: [5, 'Alps Alpine will be responsible for tactile technology'],
        opts: ['It will be responsible for tactile technology.', 'It will be responsible for the navigation system.', 'It will be responsible for image recognition.'],
        ans: '...will be responsible for tactile technology.',
        hint: { en: 'Find “Alps Alpine” in paragraph 5.', da: 'قلب على “Alps Alpine” فالفقرة 5.' },
        steps: [['“Alps Alpine will be responsible for tactile technology”', 'Read only the words after the company’s name: each company has its part.']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'When will people be able to buy the smart suitcase?',
        ev: [6, '_The device_ is expected to be on the market in 2022.'],
        opts: ['in 2022', 'in 2021', 'next year at airports'], ans: '...in 2022',
        hint: { en: '“buy” = “on the market”. Paragraph 6.', da: '“buy” = “on the market”. الفقرة 6.' },
        steps: [['“The device is expected to be on the market in 2022.”', 'on the market = people can buy it.']] }
    ] },
    { id: 'C', head: 'C. FILL IN THE CHART WITH THE RIGHT INFORMATION FROM THE TEXT. (1 pt)', rule: 'chart', items: [
      { id: 'C1', kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: 'Shimizu → Contribution: …', ev: [5, 'Shimizu for the navigation system'],
        opts: ['the navigation system', 'tactile technology', 'automotive technologies'], ans: 'the navigation system',
        hint: { en: 'Find “Shimizu” in paragraph 5.', da: 'قلب على “Shimizu” فالفقرة 5.' },
        steps: [['“Shimizu for the navigation system”', '']] },
      { id: 'C2', kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: 'Omron → Contribution: …', ev: [5, 'Omron for image recognition and detection techniques'],
        opts: ['image recognition and detection techniques', 'artificial intelligence and audio systems', 'automotive and navigation technologies'], ans: 'image recognition and detection techniques',
        hint: { en: 'Find “Omron” in paragraph 5.', da: 'قلب على “Omron” فالفقرة 5.' },
        steps: [['“Omron for image recognition and detection techniques”', '']] }
    ] },
    { id: 'D', head: 'D. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'D1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Guide dogs help visually-impaired people to move easily.', tf: true,
        ev: [2, 'there are canes and guide dogs to lead them around obstacles.'],
        opts: ['Luckily, there are canes and guide dogs to lead them around obstacles.', 'Visually-impaired people usually face problems using public transport and accessing other services.', 'These aids will soon be complemented with smart suitcases.'],
        ans: 'T. ...guide dogs to lead them around obstacles.',
        hint: { en: 'Find “guide dogs” in paragraph 2.', da: 'قلب على “guide dogs” فالفقرة 2.' },
        steps: [['“there are canes and guide dogs to lead them around obstacles.”', 'lead them around obstacles = help them move easily.'], ['True.', '']] },
      { id: 'D2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The smart suitcase will be able to recognise people coming towards its users.', tf: true,
        ev: [3, 'it will also notify users if friends approach'],
        opts: ['According to its designers, it will also notify users if friends approach.', 'It is equipped with a sensor, a camera, and a battery to detect obstacles.', 'The smart suitcase will be used at airports, shopping centres, and in other indoor areas.'],
        ans: 'T. it will also notify users if friends approach.',
        hint: { en: '“people coming towards” = “approach”. Paragraph 3.', da: '“people coming towards” = “approach”. الفقرة 3.' },
        steps: [['“it will also notify users if friends approach”', 'friends approach = people come towards the user.'], ['True.', 'Obstacles are things, not people.']] },
      { id: 'D3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Mitsubishi Motors technology will allow the smart suitcase to recognise images.', tf: false,
        ev: [5, 'Mitsubishi Motors for automotive technologies.'],
        opts: ['Mitsubishi Motors will be responsible for automotive technologies.', 'Omron will be responsible for image recognition and detection techniques.', 'IBM Japan will be responsible for Artificial Intelligence integrated into the suitcase.'],
        ans: 'F. will be responsible for automotive technologies.',
        hint: { en: 'What is Mitsubishi’s part? Image recognition belongs to another company.', da: 'شنو هو دور Mitsubishi؟ التعرف على الصور ديال شركة أخرى.' },
        steps: [['Mitsubishi Motors = automotive technologies.', ''], ['Image recognition = Omron.', 'The justification is about Mitsubishi: what it will really do.'], ['False.', '']] }
    ] },
    { id: 'E', head: 'E. COMPLETE THE FOLLOWING SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Having access to public services is …',
        ev: [2, 'Visually-impaired people usually face problems using public transport and accessing other services.'],
        opts: ['a problem / challenge for visually-impaired people.', 'easy for visually-impaired people with guide dogs.', 'possible only in airports and shopping centres.'],
        ans: '… a problem/challenge for visually-impaired people/ problematic...',
        hint: { en: 'Paragraph 2, first sentence: “accessing other services”.', da: 'الفقرة 2، أول جملة: “accessing other services”.' },
        steps: [['“Visually-impaired people usually face problems … accessing other services.”', 'having access = accessing.'], ['… a problem / challenge for visually-impaired people.', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The … will allow the smart suitcase to notify its users.',
        ev: [3, 'through an audio system.'],
        opts: ['audio system', 'battery', 'guide dog'], ans: '...audio system ...',
        hint: { en: 'Find “notify” in paragraph 3 and read to the end of the sentence.', da: 'قلب على “notify” فالفقرة 3 وقرا حتى لآخر الجملة.' },
        steps: [['“it will also notify users … through an audio system.”', 'through = by means of.']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (3 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'without any help (paragraph 2)', ev: [2, 'independently'],
        opts: ['independently', 'luckily', 'usually', 'soon'], ans: 'independently',
        hint: { en: 'An adverb at the end of paragraph 2: to travel …', da: 'ظرف فآخر الفقرة 2: to travel …' },
        steps: [['“which would help them to travel independently.”', 'independently = alone, without help.']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'model (paragraph 3)', ev: [3, 'prototype'],
        opts: ['prototype', 'proposal', 'sensor', 'assistance'], ans: 'prototype',
        hint: { en: 'Paragraph 3: the first … of a robotic suitcase.', da: 'الفقرة 3: the first … of a robotic suitcase.' },
        steps: [['“the first prototype of a robotic suitcase”', 'prototype = the first model of a new product.']] },
      { id: 'F3', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'risk (paragraph 4)', ev: [4, 'danger'],
        opts: ['danger', 'surroundings', 'idea', 'trip'], ans: 'danger',
        hint: { en: 'A noun at the end of paragraph 4.', da: 'اسم فآخر الفقرة 4.' },
        steps: [['“scan the surroundings for danger.”', 'risk = danger.']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'These aids (paragraph 2)', ev: [2, '_These aids_ will soon be complemented'],
        opts: ['(guide) dogs and canes', 'smart suitcases', 'public transport'], ans: '1. (guide) dogs and canes',
        hint: { en: 'What helps them now, before the suitcases?', da: 'شنو اللي كيعاونهم دابا، قبل الحقائب؟' },
        steps: [['Before: “there are canes and guide dogs to lead them around obstacles.”', 'aids = things that help.'], ['These aids = canes and guide dogs.', 'The suitcases will COMPLEMENT them: they are not the aids.']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'The device (paragraph 6)', ev: [6, '_The device_ is expected to be on the market'],
        opts: ['the smart suitcase', 'the audio system', 'the camera'], ans: '2. the smart suitcase',
        hint: { en: 'What will be on the market in 2022?', da: 'شنو غادي يكون فالسوق ف 2022؟' },
        steps: [['Paragraph 6 is about the smart suitcase.', ''], ['The device = the smart suitcase.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'Brenda missed her class ______ she was taking part in a sports competition.',
        opts: ['because', 'therefore', 'whereas'], ans: '1. because',
        hint: { en: 'The second part explains WHY she missed class.', da: 'الجزء الثاني كيشرح علاش غابت.' },
        steps: [['Effect (missed class) + ____ + cause (sports competition) → because.', 'therefore introduces a result; whereas a contrast.']] },
      { id: 'LA2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'The vaccine ______ our laboratory has developed is effective.',
        opts: ['which', 'whose', 'whom'], ans: '2. which',
        hint: { en: 'A thing, and the object is missing after the gap.', da: 'حاجة، والمفعول ناقص مور الفراغ.' },
        steps: [['our laboratory has developed THE VACCINE → which.', 'whom is for people.']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Their business failed because of poor (manage) ______ and financial problems.',
        opts: ['management', 'manage', 'manager', 'manageable'], ans: '1. management',
        hint: { en: 'poor + noun (a thing, not a person).', da: 'poor + اسم (حاجة، ماشي شخص).' },
        steps: [['adjective (poor) + noun.', ''], ['manage → management (-ment).', 'manager is a person: “poor manager” would need “a”.']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Lord of the Rings is one of the most (success) ______ movies I have ever seen.',
        opts: ['successful', 'success', 'successfully', 'succeed'], ans: '2. successful',
        hint: { en: 'the most + adjective + movies.', da: 'the most + صفة + movies.' },
        steps: [['the most + adjective.', ''], ['success → successful (-ful).', '']] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE BLANKS WITH THE CORRECT WORDS FROM THE LISTS. (2 pts)', rule: 'vocab', items: [
      { id: 'LC1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'All the guests appreciated Tom’s sense of ______ except for Caren.',
        opts: ['humour', 'joke', 'amusement'], ans: '1. humour',
        hint: { en: 'A fixed expression: a sense of …', da: 'تعبير ثابت: a sense of …' },
        steps: [['sense of humour = the ability to be funny.', 'A collocation from the Humour unit.']] },
      { id: 'LC2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Scientists will ______ conducting research till they find a cure for cancer.',
        opts: ['keep on', 'log on', 'try on'], ans: '2. keep on',
        hint: { en: '______ + -ing = continue.', da: '______ + -ing = استمر.' },
        steps: [['keep on + -ing = continue doing.', 'log on = enter a computer system; try on = test clothes.']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES AS INDICATED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'The jury has interviewed all the candidates online.\nAll the candidates …',
        opts: ['All the candidates have been interviewed online (by the jury).', 'All the candidates have interviewed online by the jury.', 'All the candidates has been interviewing online by the jury.'],
        ans: 'All the candidates have been interviewed online (by the jury).',
        hint: { en: 'has interviewed → have/has been + past participle.', da: 'has interviewed ← have/has been + past participle.' },
        steps: [['Present perfect passive: have / has been + V3.', 'Plural subject (candidates) → have.'], ['All the candidates have been interviewed online (by the jury).', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“If I were you, I would buy a laptop instead of a tablet,” Danny said.\nDanny advised his friend …',
        opts: ['Danny advised his friend to buy a laptop instead of a tablet.', 'Danny advised his friend if he were him to buy a laptop.', 'Danny advised his friend buying a laptop instead of a tablet.'],
        ans: 'Danny advised his friend to buy/that he should buy a laptop instead of... / ...not to buy a tablet.',
        hint: { en: '“If I were you, I would” = advice → advise + person + to.', da: '“If I were you, I would” = نصيحة ← advise + الشخص + to.' },
        steps: [['Danny advised his friend to buy a laptop instead of a tablet.', 'Or: that he should buy … / not to buy a tablet.']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'Although Saida is from a poor background, she managed to pursue her higher education.\nIn spite of …',
        opts: ['In spite of her poor background, Saida managed to pursue her higher education.', 'In spite of Saida is from a poor background, she managed to pursue her education.', 'In spite of she managed to pursue her education, Saida is from a poor background.'],
        ans: 'In spite of her poor background/her poverty/being poor/ the fact that she was from a poor background, Saida managed...',
        hint: { en: 'In spite of + noun / -ing / the fact that.', da: 'In spite of + اسم / -ing / the fact that.' },
        steps: [['Turn the clause into a noun: Saida is from a poor background → her poor background.', ''], ['In spite of her poor background, Saida managed to pursue her higher education.', 'Also: being poor / the fact that she was from a poor background.']] }
    ] },
    { id: 'LE', head: 'E. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By the end of this year, Mrs. Simpson (serve) ______ in the local council for 20 years.',
        opts: ['will have served', 'has served', 'served'], ans: '1. ...will have served',
        hint: { en: 'By the end of this year (future) + for 20 years.', da: 'By the end of this year (مستقبل) + for 20 years.' },
        steps: [['by + a future time → future perfect: will have + V3.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'While Anna (work) ______ on her language project, her brother was playing games.',
        opts: ['was working', 'worked', 'has worked'], ans: '2. was working',
        hint: { en: 'While + two actions at the same time in the past.', da: 'While + جوج أحداث فنفس الوقت فالماضي.' },
        steps: [['was playing (past continuous) → the parallel action too: was working.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION TO ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. asking for opinion · b. making a request · c. disagreeing · d. making a suggestion · e. complaining', items: [
      { id: 'LF1', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Why don’t you try another job?”', opts: fn([3, 0, 1, 2, 4]), ans: '1. d (making a suggestion)',
        hint: { en: 'Why don’t you …?', da: 'Why don’t you …?' }, steps: [['Why don’t you …? = making a suggestion (d).', '']] },
      { id: 'LF2', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I don’t share the same view with you.”', opts: fn([2, 0, 1, 3, 4]), ans: '2. c (disagreeing)',
        hint: { en: 'not share the same view', da: 'not share the same view' }, steps: [['= disagreeing (c).', '']] },
      { id: 'LF3', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Can you give me more details about the topic?”', opts: fn([1, 0, 2, 3, 4]), ans: '3. b (making a request)',
        hint: { en: 'Can you …?', da: 'Can you …?' }, steps: [['Can you give me …? = making a request (b).', '']] },
      { id: 'LF4', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“What do you think of online learning?”', opts: fn([0, 1, 2, 3, 4]), ans: '4. a (asking for opinion)',
        hint: { en: 'What do you think of …?', da: 'What do you think of …?' }, steps: [['= asking for opinion (a).', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Manager: I’m afraid the report you sent me is full of mistakes.\nPat: ______',
        opts: ['I’m sorry. I didn’t realize that.', 'Congratulations! Well done, sir.', 'Yes, please. I’d love to.'],
        ans: '1. I’m sorry. I didn’t realize that. / I do really apologize. / please, accept my apologies.',
        hint: { en: 'The manager complains → apologise.', da: 'المدير كيشكي ← اعتذر.' },
        steps: [['Apologising: I’m sorry … / I do apologize / Please accept my apologies.', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Sandy: My computer can’t read PDF documents. What should I do?\nCasey: ______',
        opts: ['You need to download a PDF reader from Google.', 'I’m afraid I don’t agree with you at all.', 'Thank you very much for your help.'],
        ans: '2. Try to open the Pdf file on your phone. / You need to download Pdf reader from Google.',
        hint: { en: '“What should I do?” asks for advice.', da: '“What should I do?” طلب نصيحة.' },
        steps: [['Giving advice: You need to … / Try to … / You should …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nMany tourists like to visit Morocco for different reasons. First, …',
        models: ['Many tourists like to visit Morocco for different reasons. First, they are attracted to the beautiful old cities such as Marrakech, Fes, and Meknes. Second, they enjoy the sunny beaches of Agadir, Essaouira, and Tangier. In addition, many tourists visit the Sahara desert to see the golden dunes and spend the night in traditional tents. Moreover, Morocco has wonderful mountains like the Atlas where people can go hiking or skiing. Also, tourists love the traditional Moroccan food such as couscous, tajine, and mint tea. Finally, they enjoy the hospitality of Moroccan people who always welcome visitors with kindness.',
                 'Many tourists like to visit Morocco for different reasons. First, they come to discover the rich history of the country by visiting monuments, palaces, and mosques. Second, they are interested in the colorful markets where they can buy carpets, clothes, and handmade crafts. Also, Morocco has many festivals like the Gnaoua music festival in Essaouira and the film festival in Marrakech. In addition, tourists are amazed by the Sahara desert and the camel rides at sunset. Moreover, they enjoy the fresh air of the Atlas and Rif mountains. Finally, Moroccan culture and traditions make the country a unique and unforgettable destination.'],
        hint: { en: 'Reasons: old cities, beaches, desert, mountains, food, hospitality, festivals.', da: 'أسباب: المدن العتيقة، الشواطئ، الصحراء، الجبال، الماكلة، الكرم، المهرجانات.' },
        steps: [['Keep the start; reason 1 after “First,” + an example (such as …).', ''], ['3–4 more reasons with Second, In addition, Moreover, Finally.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Modern technology has facilitated our lives in many ways.\nWrite a short article for your school magazine about how modern technology has made your life easier.',
        models: ['How Modern Technology Has Made My Life Easier\nModern technology has changed the way we live. It makes our life easier and faster in many ways.\nFirst, technology helps me communicate with my friends and family easily using WhatsApp, Messenger, or email. Second, I can find information quickly for my school homework using the internet. Also, online learning platforms and videos help me understand lessons better. Moreover, technology saves time because I can do many tasks on my phone or computer.\nIn conclusion, modern technology makes life easier, faster, and more fun. It helps us study, communicate, and enjoy our free time.'],
        hint: { en: 'Title + intro; 3–4 ways (communication, homework, learning, saving time) with examples; conclusion.', da: 'عنوان + مقدمة؛ 3–4 ديال الطرق (التواصل، الواجبات، التعلم، ربح الوقت) مع أمثلة؛ خاتمة.' },
        steps: [['Title + introduction.', ''], ['Body: each way + an example (WhatsApp, the internet …).', ''], ['Conclusion: sum up.', '']] }
    ] }
  ]
};
})();
