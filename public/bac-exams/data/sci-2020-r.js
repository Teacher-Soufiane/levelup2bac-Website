/* Bac English · Scientific & technical streams · 2020 · Rattrapage. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word.
   official: true = the national paper itself gives this question more than 1 point. */
window.EXAMS = window.EXAMS || {};
window.EXAMS['sci-2020-r'] = {
  track: 'sci', year: 2020, session: 'Rattrapage',
  title: 'Animal Testing',
  text: [
    { p: 1, t: 'Tens of millions of animals are killed every year in scientific research and testing. Their number has grown over recent years, most probably because more biomedical research is being carried out around the world. The most commonly used animals are mice, fish and rats, but many other species including monkeys, cats, dogs, horses and pigs are also used.' },
    { p: 2, t: 'Animals are experimented on for many reasons. These include understanding human biology, developing and testing cure for humans and obtaining fundamental knowledge in teaching. Furthermore, many companies depend on animals for testing the safety of their substances and products. Another major reason is developing veterinary treatments for other animals.' },
    { p: 3, t: 'Scientists insist that new remedies for serious illnesses cannot be developed unless their safety and efficacy are tested on animals. Similarly, _they_ argue that understanding basic biology and creating new medicines cannot be achieved without animal research. “Consequences will be terrible if research using animals is blocked,” said Nancy Lee, senior policy adviser in London.' },
    { p: 4, t: 'However, we may no longer need to rely on animals to test the safety of different medications, chemicals, or cosmetics in the future. A few months ago, scientists developed the first computer system known as RASCAR which can accurately detect toxic substances. RASCAR is just one of many potential alternatives to animal testing. “I’m extremely optimistic about this and other similar tools to restrict animal testing,” says Andrew Rowan, chief scientific officer for The Humane Society of the United States. “Using animals in tests is significantly very expensive. It takes three years to do comprehensive testing while RASCAR takes only few minutes,” _he_ adds.' },
    { p: 5, t: 'Tom Regan, a philosophy professor in the USA, states: “Animals and people are alike in many ways; they both feel, think, behave, and experience pain.” Thus, animals should be treated with the same respect as humans. When animals are reduced to being mere tools in a scientific experiment, their rights are taken away without any thought of their well-being. Tests often cause pain and suffering or even death.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'A1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The number of animals killed in scientific research is increasing.', tf: true,
        ev: [1, 'Their number has grown over recent years'],
        opts: ['Their number has grown over recent years, most probably because more biomedical research is being carried out.', 'Tens of millions of animals are killed every year in scientific research and testing.', 'The most commonly used animals are mice, fish and rats.'],
        ans: 'T: Their number has grown over recent years',
        hint: { en: '“increasing” = “grown”. Paragraph 1.', da: '“increasing” = “grown”. الفقرة 1.' },
        steps: [['“Their number has grown over recent years”', 'has grown = is increasing.'], ['True.', '“Tens of millions” is a number, not an increase.']] },
      { id: 'A2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Experimenting on animals benefits other animals.', tf: true,
        ev: [2, 'Another major reason is developing veterinary treatments for other animals.'],
        opts: ['Another major reason is developing veterinary treatments for other animals.', 'Many companies depend on animals for testing the safety of their substances and products.', 'Tests often cause pain and suffering or even death.'],
        ans: 'T: Another major reason is developing veterinary treatments for other animals',
        hint: { en: 'Find “other animals” in paragraph 2.', da: 'قلب على “other animals” فالفقرة 2.' },
        steps: [['“developing veterinary treatments for other animals”', 'veterinary treatments = medicine for animals.'], ['True.', '']] },
      { id: 'A3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Andrew Rowan is for the use of tools like RASCAR instead of animal testing.', tf: true,
        ev: [4, 'I’m extremely optimistic about this and other similar tools to restrict animal testing,'],
        opts: ['I’m extremely optimistic about this and other similar tools to restrict animal testing.', 'Consequences will be terrible if research using animals is blocked.', 'RASCAR is just one of many potential alternatives to animal testing.'],
        ans: 'T: “I’m extremely optimistic about this and other similar tools to restrict animal testing,”',
        hint: { en: '“is for” = supports. What does Rowan say?', da: '“is for” = كيساند. شنو قال Rowan؟' },
        steps: [['Rowan: “I’m extremely optimistic about this and other similar tools to restrict animal testing”', 'optimistic about = positive about = for.'], ['True.', 'The second quote is Nancy Lee’s, not Rowan’s.']] }
    ] },
    { id: 'B', head: 'B. ANSWER THESE QUESTIONS. (4 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'pick2', pts: 2, official: true, lesson: 'Comprehension questions', q: 'List two reasons why scientists test on animals.',
        ev: [2, 'These include understanding human biology, developing and testing cure for humans and obtaining fundamental knowledge in teaching.'],
        opts: ['To understand human biology.', 'To develop and test cures for humans.', 'To detect toxic substances in minutes.', 'To treat animals with the same respect as humans.'],
        ans: 'a. To understand human biology. / b. To develop and test cures for humans.',
        hint: { en: '“reasons”: paragraph 2 lists them after “These include …”.', da: '“reasons”: الفقرة 2 كتذكرهم مور “These include …”.' },
        steps: [['“Animals are experimented on for many reasons. These include understanding human biology, developing and testing cure for humans …”', ''], ['a. To understand human biology. b. To develop and test cures for humans.', 'Turn -ing into “To + verb” to answer “why”.']] },
      { id: 'B2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What is one advantage of using RASCAR?',
        ev: [4, 'It takes three years to do comprehensive testing while RASCAR takes only few minutes,'],
        opts: ['It detects toxic substances in a few minutes.', 'It helps scientists understand human biology.', 'It makes animal testing more comfortable.'],
        ans: '2.  It detects toxic substances in a few minutes.',
        hint: { en: 'Compare animal testing and RASCAR in paragraph 4: time.', da: 'قارن بين التجارب على الحيوانات و RASCAR فالفقرة 4: الوقت.' },
        steps: [['“It takes three years … while RASCAR takes only few minutes”', ''], ['It detects toxic substances in a few minutes.', '']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'In what way are animals similar to people according to Tom Regan?',
        ev: [5, 'they both feel, think, behave, and experience pain.'],
        opts: ['They both feel, think, behave, and experience pain.', 'They both live in the same places and eat the same food.', 'They both need medicines and veterinary treatments.'],
        ans: 'They both feel, think, behave, and experience pain.',
        hint: { en: 'Tom Regan’s quote: “alike in many ways; …”.', da: 'كلام Tom Regan: “alike in many ways; …”.' },
        steps: [['“Animals and people are alike in many ways; they both feel, think, behave, and experience pain.”', 'alike = similar.']] }
    ] },
    { id: 'C', head: 'C. COMPLETE THE FOLLOWING SENTENCES. (2 pts)', rule: 'comp', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Nancy Lee thinks that research will be affected if …',
        ev: [3, 'Consequences will be terrible if research using animals is blocked,'],
        opts: ['animal research is blocked.', 'RASCAR is used in London.', 'animals are treated with respect.'],
        ans: 'Nancy Lee thinks that research will be affected if animal research is blocked.',
        hint: { en: 'Read Nancy Lee’s quote: “… if …”.', da: 'قرا كلام Nancy Lee: “… if …”.' },
        steps: [['“Consequences will be terrible if research using animals is blocked”', '']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The function of RASCAR is to …',
        ev: [4, 'which can accurately detect toxic substances.'],
        opts: ['detect toxic substances.', 'kill animals faster.', 'make new cosmetics.'], ans: 'The function of RASCAR is to detect toxic substances.',
        hint: { en: '“RASCAR which can …”', da: '“RASCAR which can …”' },
        steps: [['“RASCAR which can accurately detect toxic substances.”', '']] }
    ] },
    { id: 'D', head: 'D. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'limit (paragraph 4)', ev: [4, 'restrict'],
        opts: ['restrict', 'detect', 'rely', 'test'], ans: 'limit = restrict',
        hint: { en: 'A verb: tools to … animal testing.', da: 'فعل: tools to … animal testing.' }, steps: [['“tools to restrict animal testing”', 'restrict = limit.']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'instruments (paragraph 5)', ev: [5, 'tools'],
        opts: ['tools', 'rights', 'tests', 'ways'], ans: 'instruments = tools',
        hint: { en: 'A noun: mere … in a scientific experiment.', da: 'اسم: mere … in a scientific experiment.' }, steps: [['“reduced to being mere tools”', 'tools = instruments.']] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'they (paragraph 3)', ev: [3, 'Similarly, _they_ argue'],
        opts: ['scientists', 'animals', 'remedies'], ans: 'they (para 3) → scientists',
        hint: { en: 'Who “argue”? Look at the first sentence of paragraph 3.', da: 'شكون “argue”؟ شوف أول جملة فالفقرة 3.' }, steps: [['“Scientists insist … Similarly, they argue …”', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'he (paragraph 4)', ev: [4, '_he_ adds'],
        opts: ['Andrew Rowan', 'Tom Regan', 'Nancy Lee'], ans: 'he (para 4) → Andrew Rowan',
        hint: { en: 'Who is speaking in paragraph 4?', da: 'شكون كيهضر فالفقرة 4؟' }, steps: [['“says Andrew Rowan … he adds.”', 'Nancy Lee is a woman: “he” cannot be her.']] }
    ] },
    { id: 'F', head: 'F. CHOOSE THE RIGHT ANSWER. (2 pts)', rule: 'main', items: [
      { id: 'F1', po: [1, 0, 2], kind: 'mcq', pts: 2, official: true, paper: true, lesson: 'Writer’s purpose', q: 'In this text, the writer',
        opts: ['is against the use of animals in scientific research.', 'supports the use of animals in scientific research.', 'has no opinion about the use of animals in scientific research.'],
        ans: 'The right answer is:         b. is against the use of animals in scientific research.',
        hint: { en: 'Look at the last paragraphs: alternatives (paragraph 4) and animal rights (paragraph 5). Where does the text end?', da: 'شوف الفقرات الأخيرة: البدائل (الفقرة 4) وحقوق الحيوان (الفقرة 5). فين كيسالي النص؟' },
        steps: [['Paragraph 3 gives the scientists’ view; then “However” (paragraph 4) turns against it.', 'However often shows the writer’s own side.'], ['Paragraph 5: “animals should be treated with the same respect as humans … Tests often cause pain and suffering or even death.”', ''], ['The writer is against the use of animals in scientific research.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE BLANKS WITH THE APPROPRIATE WORDS FROM THE LISTS. (3 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'The young lady ______ is talking on the phone used to be our neighbour.', opts: ['who', 'whose', 'which'], ans: '1. who',
        hint: { en: 'A person + a verb (is talking).', da: 'شخص + فعل (is talking).' }, steps: [['Person as subject → who.', '']] },
      { id: 'LA2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Modals', q: 'Rachid ______ go to his swimming classes because of the lockdown.', opts: ['couldn’t', 'needn’t', 'wouldn’t'], ans: '2. couldn’t',
        hint: { en: 'The lockdown made it impossible.', da: 'الحجر الصحي خلاها مستحيلة.' }, steps: [['couldn’t = was not able to (past).', 'needn’t = not necessary; wouldn’t = refused.']] },
      { id: 'LA3', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Susan is starting her new job next week. She needs someone to ______ her son when she is at work.', opts: ['look after', 'find out', 'look at'], ans: '3. look after',
        hint: { en: 'Take care of a child.', da: 'يهتم بالطفل.' }, steps: [['look after = take care of.', '']] }
    ] },
    { id: 'LB', head: 'B. FILL IN THE BLANKS WITH THE APPROPRIATE WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'reinforce - unsuccessful - include - spectacular - excessive', items: [
      { id: 'LB1', po: [0, 2, 1, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Women’s active involvement in local and national projects will ______ their status in the community.', opts: ['reinforce', 'include', 'unsuccessful', 'spectacular', 'excessive'], ans: '1. reinforce',
        hint: { en: 'will + verb: make their status stronger.', da: 'will + فعل: يقوي مكانتهم.' }, steps: [['will + base verb; reinforce = make stronger.', '']] },
      { id: 'LB2', po: [3, 2, 4, 1, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Many parents are worried about their kids’ ______ use of mobiles and tablets.', opts: ['excessive', 'spectacular', 'unsuccessful', 'reinforce', 'include'], ans: '2. excessive',
        hint: { en: 'Parents worry because the use is too much.', da: 'الوالدين قلقانين حيث الاستعمال بزاف.' }, steps: [['adjective before “use”; excessive = too much.', '']] }
    ] },
    { id: 'LC', head: 'C. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Rabab’s (perform) ______ was great, but she didn’t win the singing contest.', opts: ['performance', 'perform', 'performer', 'performed'], ans: '1. performance',
        hint: { en: 'Rabab’s + noun.', da: 'Rabab’s + اسم.' }, steps: [['perform → performance.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Many organisations (contribution) ______ to the promotion of citizenship values.', opts: ['contributed', 'contribution', 'contributor', 'contributive'], ans: '2. contributed',
        hint: { en: 'The sentence needs a verb after the subject.', da: 'الجملة خاصها فعل مور الفاعل.' }, steps: [['subject + verb: contribution → contributed (or contribute).', 'No other verb in the sentence: this word must be the verb.']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Zineb came back to Morocco after she (graduate) ______ from Cambridge.', opts: ['had graduated', 'has graduated', 'graduates'], ans: '1. had graduated',
        hint: { en: 'Graduating happened before coming back.', da: 'التخرج وقع قبل الرجوع.' }, steps: [['earlier past action → past perfect.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'I think most countries (overcome) ______ the effects of Covid-19 on their economies by September.', opts: ['will overcome', 'overcame', 'have overcome'], ans: '2. will overcome',
        hint: { en: '“I think” + a future time.', da: '“I think” + وقت فالمستقبل.' }, steps: [['A prediction about the future → will + verb.', '“will have overcome” is also logical with “by”, but the correction gives “will overcome”.']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (2 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'The World Bank financed many social projects in Africa.\nMany social projects …',
        opts: ['Many social projects were financed by the World Bank in Africa.', 'Many social projects was financed by the World Bank in Africa.', 'Many social projects financed by the World Bank in Africa.'],
        ans: 'were financed by the World Bank in Africa',
        hint: { en: 'Plural + past simple passive.', da: 'جمع + past simple passive.' }, steps: [['projects → were financed + by the World Bank (the doer).', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“I will take that suggestion into consideration,” Amine said.\nAmine told me that he …',
        opts: ['Amine told me that he would take that suggestion into consideration.', 'Amine told me that he will took that suggestion into consideration.', 'Amine told me that he would has taken that suggestion into consideration.'],
        ans: 'would take that suggestion into consideration',
        hint: { en: 'will → would.', da: 'will ← would.' }, steps: [['Backshift: will take → would take.', '']] }
    ] },
    { id: 'LF', head: 'F. CHOOSE THE MOST APPROPRIATE RESPONSE. (2 pts)', rule: 'func', items: [
      { id: 'LF1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Rose: Would you like to come to our graduation party?\nDaisy: ______', opts: ['I’d love to.', 'I totally agree.', 'Sorry, it was my fault.'], ans: 'b. I’d love to',
        hint: { en: 'An invitation → accept it.', da: 'دعوة ← قبلها.' }, steps: [['Accepting an invitation: I’d love to.', '']] },
      { id: 'LF2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Salim: I think using Zoom was very helpful for us in distance learning.\nRachid: ______', opts: ['Absolutely.', 'I see no problem.', 'Yes, with pleasure.'], ans: 'c. Absolutely',
        hint: { en: 'An opinion → agree.', da: 'رأي ← وافق.' }, steps: [['Agreeing strongly: Absolutely.', '“With pleasure” answers a request.']] }
    ] },
    { id: 'LG', head: 'G. WHAT WOULD YOU SAY IN THE FOLLOWING SITUATIONS? (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Your friend doesn’t know what to do at the weekend.\nYou: (Suggest something) ______',
        opts: ['Why don’t you play football with us?', 'I’m really sorry to hear that, my friend.', 'Thank you very much for your kind help.'],
        ans: '1. Why don’t you play football with us? / I suggest going to the movies on Saturday night.',
        hint: { en: 'Make a suggestion.', da: 'اقترح.' }, steps: [['Why don’t you …? / I suggest + -ing.', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Your classmate didn’t do well in the first test of English.\nYou: (Give advice) ______',
        opts: ['You should prepare well for the next test.', 'Congratulations on your good mark!', 'Can I borrow your English book?'],
        ans: '2. I advise you to revise well next time. / You should prepare well for the next test.',
        hint: { en: 'Give advice: You should … / I advise you to …', da: 'عطي نصيحة: You should … / I advise you to …' }, steps: [['You should … / I advise you to …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nThe worst experience I have ever had in my life is … It was really a terrible experience because of the following reasons. First, … Second, …',
        models: ['The worst experience I have ever had in my life is when I failed my first English test in high school. It was really a terrible experience because of the following reasons. First, I was very sad and disappointed because I studied hard but I still got a low mark. Second, my teacher was not happy with me and told me to work harder, which made me feel ashamed in front of my classmates. Third, my parents were angry and they compared me with my brother who always gets good marks. Finally, I lost confidence in myself for some days and I did not want to participate in class.',
                 'The worst experience I have ever had in my life is when I was sick during the 2BAC national exams. It was really a terrible experience because of the following reasons. First, I had a strong headache and I could not concentrate on the questions. Second, I felt very weak and tired, so I could not write fast. Third, I was very stressed because I thought I might fail the exams. Finally, I was sad because I knew I could do better if I was healthy.'],
        hint: { en: 'Name the experience (when I …), then 3–4 reasons in the past tense.', da: 'سمي التجربة (when I …)، ومن بعد 3–4 ديال الأسباب فالماضي.' },
        steps: [['Fill the first gap: when I … (one event).', ''], ['Reasons with First, Second, Third, Finally + feelings.', 'Past tenses: it already happened.']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · formal email', task: 2,
        q: 'TASK 2: (6 pts) The local council is thinking of a project for young people in your area. There are 3 options:\n1. a sports center   2. a swimming pool   3. an amusement park\nChoose one project and write an email to the president of the local council about the importance of the project you have chosen.',
        models: ['Dear Sir or Madam,\nI am writing to give my opinion about the project for young people in our area. I think building a sports center is the best choice. First, it will give young people a safe place to play football, basketball, and other games. Second, it will help them stay healthy and strong. Third, the sports center can also keep young people away from bad habits like smoking or wasting time in the streets. Finally, it will be a place where we can meet new friends and learn teamwork.\nThank you for considering my suggestion.\nYours faithfully,'],
        hint: { en: 'A FORMAL email: Dear Sir or Madam, purpose, your choice + 3–4 reasons, Yours faithfully.', da: 'ايميل رسمي: Dear Sir or Madam، الهدف، اختيارك + 3–4 ديال الأسباب، Yours faithfully.' },
        steps: [['Formal opening + purpose: I am writing to give my opinion about …', 'To a president: formal language, no contractions.'], ['Your choice + reasons (First, Second, Third, Finally).', ''], ['Formal closing: Thank you for considering my suggestion. Yours faithfully,', '']] }
    ] }
  ]
};
