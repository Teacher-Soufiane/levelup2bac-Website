/* Bac English · Scientific & technical streams · 2017 · Normale. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var IDEAS = ['Reasons for taking selfies', 'Definition of a selfie', 'Examples of selfie accidents'];
var FN = ['asking for advice', 'expressing disagreement', 'making a suggestion', 'responding to bad news', 'asking for permission'];
function pick(list, order) { return order.map(function (i) { return list[i]; }); }
window.EXAMS['sci-2017-n'] = {
  track: 'sci', year: 2017, session: 'Normale',
  title: 'Selfies',
  text: [
    { p: 1, t: 'A selfie is a self-portrait photo taken with a digital camera or camera phone held in the hand or supported by a stick. Selfies are often posted on social networking services such as Facebook, Instagram and Twitter. The photo messaging application Snapchat is also largely used to send selfies. The term ‘selfie’ was first used in January 2011 by Jennifer Lee, a life-style coach.' },
    { p: 2, t: 'Initially popular among young people, selfies have gained wider popularity over time. A survey conducted by Samsung found that they constitute 30% of the photos taken by people aged 18–24. In a society in which images have become a growing means of communication, it has become accepted, and almost expected, for people to post selfies.' },
    { p: 3, t: 'Many people send selfies to give a pleasing image of themselves and display their physical portraits. Some users of Snapchat choose to send intentionally unattractive selfies to their friends for comic purposes. For Patricia Wallace, author of The Psychology of the Internet, some people may just use _them_ to share a funny or spontaneous moment with others.' },
    { p: 4, t: 'However, according to Zlatan Krizan, a professor of psychology at Iowa State University, people may engage in dangerous activities to take a selfie that attracts attention. In the USA, a 32-year-old woman from North Carolina was driving when her vehicle hit a tree and burst into flames moments after posting selfies online. Luckily, _the driver_ was unharmed. A 21-year-old Spanish man died from electrocution after climbing on top of a train to take a selfie. In Russia, a teenager died while trying to take a selfie on a railway bridge.' },
    { p: 5, t: 'Anabel Quan-Haase, a professor at the University of Western Ontario, points out that "as a society, we have moved toward a new type of Net Visual Culture, where we are attracted by pictures of others and descriptions of events. We want to show people what our lives are like. Sometimes, this can be achieved only through taking risks". Given the number of selfie-related injuries and deaths occurring recently in different countries, it is a must for officials to launch campaigns to warn people of the dangers of taking selfies.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. COMPLETE THE FOLLOWING CHART: MAIN IDEA → PARAGRAPH NUMBER (d. Quan-Haase’s views = 5 is given). (3 pts)', rule: 'paras', items: [
      { id: 'A1', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'a. Reasons for taking selfies → paragraph …', ev: [3, 'Many people send selfies to give a pleasing image of themselves'],
        opts: ['3', '1', '4'], ans: 'a. 3', hint: { en: 'Which paragraph says WHY people send selfies?', da: 'أشمن فقرة كتقول علاش الناس كيصيفطو السيلفيات؟' },
        steps: [['Paragraph 3: “Many people send selfies to give a pleasing image … for comic purposes … to share a funny moment”', 'to + verb, for + purpose = reasons.']] },
      { id: 'A2', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'b. Definition of a selfie → paragraph …', ev: [1, 'A selfie is a self-portrait photo'],
        opts: ['1', '2', '3'], ans: 'b. 1', hint: { en: 'A definition starts with “A selfie is …”.', da: 'التعريف كيبدا ب “A selfie is …”.' },
        steps: [['Paragraph 1: “A selfie is a self-portrait photo …”', '']] },
      { id: 'A3', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'c. Examples of selfie accidents → paragraph …', ev: [4, 'her vehicle hit a tree and burst into flames'],
        opts: ['4', '2', '5'], ans: 'c. 4', hint: { en: 'Where are the car, the train and the bridge?', da: 'فين كاينين السيارة والقطار والقنطرة؟' },
        steps: [['Paragraph 4: the woman’s car, the Spanish man on a train, the teenager on a bridge.', '']] }
    ] },
    { id: 'B', head: 'B. ANSWER THESE QUESTIONS. (4 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What did the survey conducted by Samsung show?', ev: [2, 'A survey conducted by Samsung found that they constitute 30% of the photos taken by people aged 18–24.'],
        opts: ['The survey showed that selfies represent 30% of photos taken by people aged 18–24.', 'The survey showed that selfies are popular only among people older than 24.', 'The survey showed that 30% of young people had accidents while taking selfies.'],
        ans: 'The survey showed that selfies represent 30% of photos taken by people aged 18–24.',
        flag: 'The paper writes “Sumsung” (typo); corrected to “Samsung”.',
        hint: { en: 'Find “survey” in paragraph 2.', da: 'قلب على “survey” فالفقرة 2.' }, steps: [['“they constitute 30% of the photos taken by people aged 18–24.”', 'they = selfies; constitute = represent.']] },
      { id: 'B2', kind: 'pick2', pts: 2, official: true, lesson: 'Comprehension questions', q: 'Name two purposes for posting selfies.', ev: [3, 'Many people send selfies to give a pleasing image of themselves'],
        opts: ['To show a pleasing image of themselves.', 'To share funny or spontaneous moments.', 'To warn people of dangers.', 'To win a Samsung survey.'],
        ans: 'a. To show a pleasing image of themselves. / b. To share funny or spontaneous moments.',
        hint: { en: '“purposes” = why. Paragraph 3.', da: '“purposes” = علاش. الفقرة 3.' }, steps: [['“to give a pleasing image of themselves” / “to share a funny or spontaneous moment”', 'Also accepted: for comic purposes.']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did the Spanish man lose his life?', ev: [4, 'A 21-year-old Spanish man died from electrocution after climbing on top of a train to take a selfie.'],
        opts: ['He was electrocuted after climbing on top of a train to take a selfie.', 'He fell from a railway bridge while he was taking a selfie in Russia.', 'His car hit a tree and burst into flames after posting selfies.'],
        ans: 'He was electrocuted after climbing on top of a train to take a selfie.',
        hint: { en: 'Find “Spanish” in paragraph 4.', da: 'قلب على “Spanish” فالفقرة 4.' }, steps: [['“died from electrocution after climbing on top of a train”', 'The bridge is the Russian teenager; the car is the American woman.']] }
    ] },
    { id: 'C', head: 'C. COMPLETE THE FOLLOWING SENTENCES. (3 pts)', rule: 'comp', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'It was in 2011 that Jennifer Lee …', ev: [1, 'The term ‘selfie’ was first used in January 2011 by Jennifer Lee'],
        opts: ['first used the term “selfie”.', 'invented the Snapchat application.', 'took the first selfie with a stick.'], ans: '… first used the term “selfie” in 2011.',
        hint: { en: 'Find “2011” in paragraph 1. Change passive to active.', da: 'قلب على “2011” فالفقرة 1. بدل المبني للمجهول للمعلوم.' }, steps: [['“The term ‘selfie’ was first used in January 2011 by Jennifer Lee”', 'Passive → active: Jennifer Lee first used the term.']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Warning people of the dangers of taking selfies can limit …', ev: [5, 'Given the number of selfie-related injuries and deaths'],
        opts: ['injuries and deaths.', 'social networks.', 'the number of photos.'], ans: '… injuries and deaths.',
        hint: { en: 'Last sentence: why must officials launch campaigns?', da: 'آخر جملة: علاش خاص المسؤولين يديرو حملات؟' }, steps: [['“Given the number of selfie-related injuries and deaths … it is a must for officials to launch campaigns to warn people”', 'Campaigns aim to limit injuries and deaths.']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'In a society of a Net Visual Culture, people …', ev: [5, 'We want to show people what our lives are like.'],
        opts: ['want to show others what their lives are like.', 'stop posting pictures of their lives.', 'prefer reading to watching pictures.'], ans: '…, people want to show others what their lives are like.',
        hint: { en: 'Read Quan-Haase’s words after “Net Visual Culture”.', da: 'قرا كلام Quan-Haase مور “Net Visual Culture”.' }, steps: [['“We want to show people what our lives are like.”', 'our → their.']] }
    ] },
    { id: 'D', head: 'D. FIND IN THE TEXT WORDS WHICH MEAN ALMOST THE SAME AS (3 pts)', rule: 'syn', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'trainer (paragraph 1)', ev: [1, 'coach'], opts: ['coach', 'term', 'stick', 'application'], ans: 'coach',
        flag: 'The book’s correction says “1. follow”, which is not in paragraph 1. Corrected to “coach” (“a life-style coach”), checked against the original paper.',
        hint: { en: 'A person in paragraph 1: Jennifer Lee is a life-style …', da: 'شخص فالفقرة 1: Jennifer Lee is a life-style …' }, steps: [['“Jennifer Lee, a life-style coach”', 'coach = trainer.']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'electric shock (paragraph 4)', ev: [4, 'electrocution'], opts: ['electrocution', 'flames', 'vehicle', 'attention'], ans: '2. electrocution',
        hint: { en: 'How did the Spanish man die?', da: 'كيفاش مات الإسباني؟' }, steps: [['“died from electrocution”', '']] },
      { id: 'D3', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'to start (paragraph 5)', ev: [5, 'launch'], opts: ['launch', 'warn', 'show', 'achieve'], ans: '3. launch',
        hint: { en: 'officials must … campaigns', da: 'officials must … campaigns' }, steps: [['“to launch campaigns”', 'launch = start.']] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'them (paragraph 3)', ev: [3, 'use _them_ to share'], opts: ['selfies', 'friends', 'users of Snapchat'], ans: '1. selfies',
        hint: { en: 'What do people “use” to share a funny moment?', da: 'شنو كيستعملو الناس باش يشاركو لحظة مضحكة؟' }, steps: [['people use selfies to share …', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the driver (paragraph 4)', ev: [4, '_the driver_ was unharmed'], opts: ['the 32-year-old woman from North Carolina', 'the 21-year-old Spanish man on the train', 'a teenager on a railway bridge in Russia'], ans: '2. the 32-year-old woman from North Carolina',
        hint: { en: 'Who was driving?', da: 'شكون كان كيسوق؟' }, steps: [['“a 32-year-old woman from North Carolina was driving … the driver was unharmed.”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'promotion - source - academic - code - growth', items: [
      { id: 'LA1', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'John hasn’t been successful in his ______ studies.', opts: ['academic', 'promotion', 'source', 'code', 'growth'], ans: '1. academic',
        hint: { en: 'An adjective before “studies”.', da: 'صفة قبل “studies”.' }, steps: [['academic studies = university / school studies.', '']] },
      { id: 'LA2', po: [1, 2, 4, 3, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Rapid population ______ is a big challenge to many African countries.', opts: ['growth', 'promotion', 'source', 'code', 'academic'], ans: '2. growth',
        hint: { en: 'Population gets bigger.', da: 'عدد السكان كيكبر.' }, steps: [['population growth.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: '“Do they intend to (emigration) ______ to Canada this year?”', opts: ['emigrate', 'emigration', 'emigrant', 'emigrated'], ans: '1. emigrate',
        hint: { en: 'intend to + base verb.', da: 'intend to + فعل.' }, steps: [['to + verb: emigration → emigrate.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Our school works in (partner) ______ with local NGOs to fight drug addiction.', opts: ['partnership', 'partner', 'partners', 'partnering'], ans: '2. partnership',
        hint: { en: 'in + noun: working together.', da: 'in + اسم: العمل مع بعض.' }, steps: [['work in partnership with = together with.', '']] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LIST. (2 pts)', rule: 'rel', list: 'when - who - whose - what - which', items: [
      { id: 'LC1', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'Amina was in France ______ her brother got married.', opts: ['when', 'who', 'whose', 'what', 'which'], ans: 'when',
        hint: { en: 'A time connection.', da: 'ربط بالوقت.' }, steps: [['when = at the time that.', '']] },
      { id: 'LC2', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'It is Mr Clark ______ will give a speech at the opening ceremony.', opts: ['who', 'when', 'whose', 'what', 'which'], ans: 'who',
        hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['person as subject → who.', '']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Can you show me how to use the interactive whiteboard, please?” Pamela asked.\nPamela asked me …',
        opts: ['Pamela asked me to show her how to use the interactive whiteboard.', 'Pamela asked me can you show me how to use the whiteboard.', 'Pamela asked me showing her how to use the interactive whiteboard.'],
        ans: 'Pamela asked me to show her how to use the interactive whiteboard.', hint: { en: 'ask + person + to + verb; me → her.', da: 'ask + الشخص + to + فعل؛ me ← her.' }, steps: [['asked me to show her …', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Many schools have installed surveillance cameras.\nSurveillance cameras …',
        opts: ['Surveillance cameras have been installed by many schools.', 'Surveillance cameras have installed by many schools.', 'Surveillance cameras has been installing by many schools.'],
        ans: 'Surveillance cameras have been installed by many schools.', hint: { en: 'have + been + V3.', da: 'have + been + V3.' }, steps: [['present perfect passive: have been installed.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'Your electricity supply was cut off because you didn’t pay the bill.\nYour electricity supply wouldn’t have been cut off if …',
        opts: ['… if you had paid the bill.', '… if you paid the bill.', '… if you hadn’t paid the bill.'],
        ans: 'Your electricity supply wouldn’t have been cut off if you had paid the bill.', hint: { en: 'if + had + V3, opposite of the fact.', da: 'if + had + V3، عكس الواقع.' }, steps: [['didn’t pay → had paid.', '']] }
    ] },
    { id: 'LE', head: 'E. JOIN THE PAIRS OF SENTENCES WITH THE LINKING WORDS GIVEN. (2 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Purpose', q: 'Ahmed joined his friends in the café. He wanted to watch the Champions League Final. (in order to)',
        opts: ['Ahmed joined his friends in the café in order to watch the Champions League Final.', 'Ahmed joined his friends in the café in order to he watched the Final.', 'Ahmed joined his friends in the café in order to watching the Final.'],
        ans: 'Ahmed joined his friends in the café in order to watch the Champions League Final.', hint: { en: 'in order to + base verb.', da: 'in order to + الفعل.' }, steps: [['in order to watch …', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'Kate is just seventeen. She has written two books. (although)',
        opts: ['Although Kate is just seventeen, she has written two books.', 'Although Kate has written two books, she is just seventeen.', 'Although Kate is just seventeen, but she has written two books.'],
        ans: 'Although Kate is just seventeen, she has written two books.', hint: { en: 'Although + the surprising fact’s opposite.', da: 'Although + الحاجة اللي كتضاد المفاجأة.' }, steps: [['Although + young age, surprising result.', 'Never use although and but together.']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION TO ITS APPROPRIATE FUNCTION. (4 pts)', rule: 'func', list: 'a. asking for advice · b. expressing disagreement · c. making a suggestion · d. responding to bad news · e. asking for permission', items: [
      { id: 'LF1', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“May I use the multimedia room on Monday morning?”', opts: pick(FN, [4, 0, 1, 2, 3]), ans: '1. e (asking for permission)',
        hint: { en: 'May I …?', da: 'May I …?' }, steps: [['May I …? = asking for permission.', '']] },
      { id: 'LF2', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I’m afraid I don’t share your view.”', opts: pick(FN, [1, 0, 2, 3, 4]), ans: '2. b (expressing disagreement)', hint: { en: 'don’t share your view', da: 'don’t share your view' }, steps: [['= expressing disagreement.', '']] },
      { id: 'LF3', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“What should I do to join literacy classes?”', opts: pick(FN, [0, 1, 2, 3, 4]), ans: '3. a (asking for advice)', hint: { en: 'What should I do …?', da: 'What should I do …?' }, steps: [['= asking for advice.', '']] },
      { id: 'LF4', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“Let’s go skateboarding this afternoon.”', opts: pick(FN, [2, 0, 1, 3, 4]), ans: '4. c (making a suggestion)', hint: { en: 'Let’s …', da: 'Let’s …' }, steps: [['= making a suggestion.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nI’m happy with my school, but I think it still needs some improvements. First, we need a multi-media room to help us do our research projects. Second, …',
        models: ['I’m happy with my school, but I think it still needs some improvements. First, we need a multi-media room to help us do our research projects and learn with videos. Second, we should have a football field and a basketball court so students can enjoy sports after class. Third, our library needs more Moroccan novels and history books to help us learn about our culture. Finally, I think we should have school trips to places like Marrakech or Chefchaouen to discover our country and learn outside the classroom.'],
        hint: { en: 'The first improvement is given. Add 2–3 more (sports, library, trips) with Second, Third, Finally.', da: 'أول تحسين معطي. زيد 2–3 (الرياضة، المكتبة، الرحلات) ب Second, Third, Finally.' },
        steps: [['Continue after “Second,” with we need / we should have …', ''], ['Each improvement + its purpose (to … / so …).', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · informal email', task: 2,
        q: 'TASK 2: (6 pts) This is part of an email you received from an English friend. Write an answer to your friend.\n“… for these reasons. I like science fiction films. What about you? What kind of films do you like most and why?”',
        models: ['Hi Danny,\nThanks for your email. I also enjoy watching films, but my favorite kind is comedy. I like comedies because they always make me laugh and help me forget stress after a long school day. For example, I often watch Moroccan and American comedy films with my friends, and we really have fun together. Sometimes, I also watch action movies, but I prefer comedies because they are light and entertaining.\nWhat about you—do you ever watch comedies too?\nBest wishes,',
                 'Hi Danny,\nThanks for writing to me. Honestly, I enjoy action films the most. To start with, I like them because they are exciting and full of surprises. For example, I watch “Fast and Furious” with my cousins almost every weekend. In addition, action films make me feel energetic and I never get bored when watching them. Sometimes, I also watch Moroccan movies on TV, but action films are still my favorite.\nAnyway, what about you—do you ever watch action films with your friends?\nTake care,'],
        hint: { en: 'Answer both questions: what kind of films, and why. Add an example.', da: 'جاوب على السؤالين: أشمن أفلام وعلاش. زيد مثال.' },
        steps: [['Greeting + thanks.', ''], ['Your favourite kind + reasons (because …) + an example.', ''], ['A question back + closing. Do not sign.', '']] }
    ] }
  ]
};
})();
