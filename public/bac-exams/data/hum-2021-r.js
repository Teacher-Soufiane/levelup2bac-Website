/* Bac English · Human Sciences · 2021 · Rattrapage. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var BANK = ['log on', 'stand for', 'get along', 'bring about', 'set up'];
function bank(first) { return [first].concat(BANK.filter(function (w) { return w !== first; })); }
window.EXAMS['hum-2021-r'] = {
  track: 'hum', year: 2021, session: 'Rattrapage',
  title: 'Megan McCormick',
  text: [
    { p: 0, t: 'Megan McCormick is an adult living with an intellectual disability called Down syndrome (also known as Trisomy 21). This is her inspiring story on graduating from college and pursuing her dreams.' },
    { p: 1, t: 'Megan is 31 years old and the youngest of six siblings. When her parents told her that she had Down syndrome, she didn’t know exactly what it was. But she knew that she would have to work much harder to achieve her goals in life. Her parents and siblings never treated her like she had a disability. “I am grateful for the support I received not just from my family, but from teachers, tutors, and coaches. They all helped me accomplish my dreams,” she said.' },
    { p: 2, t: 'As a child, Megan attended public schools in Lexington, Kentucky, where she was included in regular classes and graduated with her peers. After her high school education, she enrolled at Bluegrass Community and Technical College, where she eventually chose to specialize in education. During her training, she enjoyed working with children, specifically those at the elementary school. Thanks to support from her teachers, tutors, and classmates, she graduated in 2013 with a degree in education. That was a huge accomplishment!' },
    { p: 3, t: 'Megan is now working as a part-time teacher in an elementary school. “Employment is important to me; _it_ gives me the opportunity to help children in the same way my teachers helped me. I am lucky to work in an elementary school in which the principal is determined to make sure that I am successful. It’s the same elementary school I attended when I started school in Lexington,” she explained.' },
    { p: 4, t: 'Megan has other dreams too. She’s determined to get her driver’s license so she can drive to work. She is training hard for the Special Olympics swimming competition. She also serves as an advocate for health and inclusion programs for people with intellectual disabilities. “Just like you, I want to be an active member of my community and be allowed to contribute and give back,” she said.' },
    { p: 5, t: 'Nancy, Megan’s sister, is very proud of her. “Megan has always been a source of inspiration to _me_. Watching her journey has taught me how to face challenges. I am so proud to see her working in an elementary school classroom, serving as a role model for other children and families,” said Nancy.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE RIGHT ANSWER. (1 pt)', rule: 'main', items: [
      { id: 'A1', po: [1, 0, 2], kind: 'mcq', pts: 1, paper: true, lesson: 'Main idea', q: 'The text is about',
        opts: ['a successful woman with Down syndrome.', 'the challenges facing people with Down syndrome.', 'education for people with Down syndrome.'], ans: 'b: a successful woman with Down syndrome.',
        hint: { en: 'Is it about one person or about everyone with Down syndrome?', da: 'واش على شخص واحد ولا على كاع الناس؟' },
        steps: [['Every paragraph is about Megan and her success (degree, job, dreams).', ''], ['a successful woman with Down syndrome.', '']] }
    ] },
    { id: 'B', head: 'B. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What did Megan study at Bluegrass Community and Technical College?', ev: [2, 'she eventually chose to specialize in education.'],
        opts: ['(She studied) education.', 'Swimming and sports.', 'Medicine and health.'], ans: '(she studied) education', hint: { en: 'Find “specialize”.', da: 'قلب على “specialize”.' }, steps: [['“she eventually chose to specialize in education.”', '']] },
      { id: 'B2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why is 2013 an important date in Megan’s life?', ev: [2, 'she graduated in 2013 with a degree in education.'],
        opts: ['She graduated with a degree in education.', 'She got her driver’s license.', 'She started working as a teacher.'], ans: '… she graduated with a degree in education.', hint: { en: 'Find “2013”.', da: 'قلب على “2013”.' }, steps: [['“she graduated in 2013 with a degree in education.”', '']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What did Nancy learn from her sister Megan?', ev: [5, 'Watching her journey has taught me how to face challenges.'],
        opts: ['She learnt how to face challenges.', 'She learnt how to swim.', 'She learnt how to teach.'], ans: 'She learnt how to face challenges.', hint: { en: '“learn” = “taught me”.', da: '“learn” = “taught me”.' }, steps: [['“Watching her journey has taught me how to face challenges.”', '']] }
    ] },
    { id: 'C', head: 'C. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'C1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Megan grew up in a large family.', tf: true, ev: [1, 'the youngest of six siblings.'],
        opts: ['Megan is 31 years old and the youngest of six siblings.', 'Her parents and siblings never treated her like she had a disability.', 'Nancy, Megan’s sister, is very proud of her.'],
        ans: 'T. (She is the youngest of) six siblings.', hint: { en: 'How many siblings?', da: 'شحال من خوت؟' }, steps: [['six siblings = a large family.', ''], ['True.', '']] },
      { id: 'C2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Megan studied at a special school for kids with Down syndrome.', tf: false, ev: [2, 'where she was included in regular classes'],
        opts: ['Megan attended public schools in Lexington, Kentucky, where she was included in regular classes.', 'She enrolled at Bluegrass Community and Technical College.', 'She enjoyed working with children at the elementary school.'],
        ans: 'F. …she was included in regular classes ….', hint: { en: 'special school ≠ regular classes.', da: 'special school ≠ regular classes.' }, steps: [['“public schools … included in regular classes”', ''], ['False.', '']] },
      { id: 'C3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The school principal is very helpful to Megan.', tf: true, ev: [3, 'the principal is determined to make sure that I am successful.'],
        opts: ['I am lucky to work in an elementary school in which the principal is determined to make sure that I am successful.', 'It’s the same elementary school I attended when I started school.', 'Megan is now working as a part-time teacher in an elementary school.'],
        ans: 'T. “I am lucky to work in an elementary school in which the principal is determined to make sure that I am successful.”', hint: { en: 'Find “principal”.', da: 'قلب على “principal”.' }, steps: [['“the principal is determined to make sure that I am successful.”', ''], ['True.', '']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE FOLLOWING SENTENCES. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Megan’s job as a part-time teacher allows her to …', ev: [3, 'gives me the opportunity to help children in the same way my teachers helped me.'],
        opts: ['help children in the same way her teachers helped her.', 'earn enough money to buy a new car and drive it.', 'train for the Special Olympics swimming every day.'], ans: '…. help children in the same way her teachers helped her.', hint: { en: 'allows = gives the opportunity.', da: 'allows = gives the opportunity.' }, steps: [['“it gives me the opportunity to help children in the same way my teachers helped me.”', 'me → her.']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Megan is an active member of her community because …', ev: [4, 'She also serves as an advocate for health and inclusion programs for people with intellectual disabilities.'],
        opts: ['she serves as an advocate for health and inclusion programs for people with intellectual disabilities.', 'she is the youngest of six siblings and still lives with her parents in Lexington, Kentucky.', 'she got her degree in education from Bluegrass Community and Technical College in 2013.'],
        ans: '…. She deserves as an advocate for health and inclusion programs for people with intellectual disabilities.',
        flag: 'The book writes “She deserves as an advocate”; the text says “serves as”.',
        hint: { en: 'What does she do for her community? Paragraph 4.', da: 'شنو كدير للمجتمع ديالها؟ الفقرة 4.' }, steps: [['“She also serves as an advocate for health and inclusion programs …”', '']] }
    ] },
    { id: 'E', head: 'E. PICK OUT FROM THE TEXT PHRASES OR EXPRESSIONS WHICH SHOW THAT (2 pts)', rule: 'pick', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'Megan’s family did not consider her a child with a disability.', ev: [1, 'Her parents and siblings never treated her like she had a disability.'],
        opts: ['Her parents and siblings never treated her like she had a disability.', 'When her parents told her that she had Down syndrome, she didn’t know exactly what it was.', 'She knew that she would have to work much harder to achieve her goals in life.'],
        ans: 'Her parents and siblings never treated her like she had a disability', hint: { en: 'family = parents and siblings.', da: 'family = parents and siblings.' }, steps: [['“never treated her like she had a disability”', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'Megan is an ambitious sportswoman.', ev: [4, 'She is training hard for the Special Olympics swimming competition.'],
        opts: ['She is training hard for the Special Olympics swimming competition.', 'She’s determined to get her driver’s license so she can drive to work.', 'I want to be an active member of my community.'],
        ans: 'She is training hard for the Special Olympics swimming competition.', hint: { en: 'sportswoman → a sport.', da: 'sportswoman ← رياضة.' }, steps: [['“training hard for the Special Olympics”', '']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS WHICH MEAN THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'achievement (paragraph 2)', ev: [2, 'accomplishment'], opts: ['accomplishment', 'education', 'degree', 'training'], ans: '1. accomplishment', hint: { en: 'That was a huge …!', da: 'That was a huge …!' }, steps: [['accomplishment = achievement.', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'supporter (paragraph 4)', ev: [4, 'advocate'], opts: ['advocate', 'member', 'competition', 'license'], ans: '2. advocate', hint: { en: 'She serves as an … for health programs.', da: 'She serves as an … for health programs.' }, steps: [['advocate = supporter.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'it (paragraph 3)', ev: [3, '_it_ gives me the opportunity'], opts: ['employment', 'the elementary school', 'Lexington'], ans: '1. employment', hint: { en: 'Read the words just before.', da: 'قرا الكلمات اللي قبل.' }, steps: [['“Employment is important to me; it gives me …”', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'me (paragraph 5)', ev: [5, 'a source of inspiration to _me_'], opts: ['Nancy / Megan’s sister', 'Megan', 'the writer'], ans: '2. Nancy/Megan’s sister', hint: { en: 'Who is speaking in paragraph 5?', da: 'شكون كيهضر فالفقرة 5؟' }, steps: [['“…,” said Nancy. → me = Nancy.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE BLANKS WITH THE RIGHT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'log on - get along - bring about - set up - stand for', items: [
      { id: 'LA1', po: [0, 2, 3, 4, 1], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Hold on please! I’m trying to ______, but there is a connection problem.', opts: bank('log on'), ans: '1. log on', hint: { en: 'Connect to a website or computer.', da: 'تدخل للحساب ولا الموقع.' }, steps: [['log on = connect.', '']] },
      { id: 'LA2', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Student: Excuse me teacher! What does COVID ______?\nTeacher: Corona Virus Disease.', opts: bank('stand for'), ans: '2. stand for', hint: { en: 'What do the letters mean?', da: 'شنو كتعني الحروف؟' }, steps: [['stand for = be short for.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'I think that (danger) ______ video games should be banned.', opts: ['dangerous', 'danger', 'dangerously', 'endanger'], ans: '1. dangerous', hint: { en: 'Adjective before a noun.', da: 'صفة قبل اسم.' }, steps: [['danger → dangerous.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Thanks to the driver’s quick (react) ______, a lot of lives were saved.', opts: ['reaction', 'react', 'reactive', 'reacted'], ans: '2. reaction', hint: { en: 'quick + noun.', da: 'quick + اسم.' }, steps: [['react → reaction.', '']] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE BLANKS WITH THE CORRECT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LC1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'Kamal Oudghiri, ______ is a leading NASA scientist, got his Bac in a public school in Casablanca.', opts: ['who', 'whose', 'whom'], ans: '1. who', hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['who.', '']] },
      { id: 'LC2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Modals', q: 'Having many friends ______ sometimes be a source of problems.', opts: ['can', 'must', 'should'], ans: '2. can', hint: { en: '“sometimes” = possibility.', da: '“sometimes” = احتمال.' }, steps: [['can = possibility.', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'When Steve came back from Canada, he found out that his village (change) ______ a lot.', opts: ['had changed', 'has changed', 'changes'], ans: '1. had changed', hint: { en: 'Before he came back.', da: 'قبل ما يرجع.' }, steps: [['past perfect.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Because of deforestation, many forests (disappear) ______ by 2030.', opts: ['will have disappeared', 'have disappeared', 'disappeared'], ans: '2. will have disappeared',
        flag: 'The book writes “will have disapeared” (spelling); shown as “disappeared”. The correction says 0.5 pt each but D = 2 pts with 2 verbs.',
        hint: { en: 'by 2030 (future).', da: 'by 2030 (مستقبل).' }, steps: [['future perfect.', '']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Purpose', q: 'Bill is looking for a part-time job. He wants to save some money for his vacation.\nBill is looking for a part-time job so as to …', opts: ['… so as to save money for his vacation.', '… so as to saving money for his vacation.', '… so as to he saves money for his vacation.'], ans: '1. … save money for his vacation …', hint: { en: 'so as to + base verb.', da: 'so as to + الفعل.' }, steps: [['so as to save …', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'We designed a new logo for our product.\nA new logo … for our product.', opts: ['A new logo was designed for our product.', 'A new logo designed for our product.', 'A new logo has designing for our product.'], ans: '2. …was designed …', hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['was designed.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Nadia has made considerable progress in her new job,” the manager said.\nThe manager said that …', opts: ['The manager said that Nadia had made considerable progress in her new job.', 'The manager said that Nadia has making considerable progress in her job.', 'The manager said that Nadia would made considerable progress in her job.'], ans: '3. … Nadia had made….', hint: { en: 'has made → had made.', da: 'has made ← had made.' }, steps: [['present perfect → past perfect.', '']] }
    ] },
    { id: 'LF', head: 'F. CHOOSE THE MOST APPROPRIATE RESPONSE. (2 pts)', rule: 'func', items: [
      { id: 'LF1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Rick: I’m so sorry I couldn’t come on time.\nLucy: ______', opts: ['It’s not a problem.', 'With pleasure.', 'No, let’s not.'], ans: '1. c. It’s not a problem', hint: { en: 'Accept the apology.', da: 'قبل الاعتذار.' }, steps: [['Accepting an apology.', '']] },
      { id: 'LF2', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Husband: What about eating out this evening?\nWife: ______', opts: ['Good idea!', 'Don’t mention it.', 'Never mind.'], ans: '2. b. Good idea', hint: { en: 'A suggestion → accept it.', da: 'اقتراح ← قبلو.' }, steps: [['Accepting a suggestion.', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES APPROPRIATELY. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Julia: What do you think I should do to relieve this terrible pain in my back?\nAlice: (Give advice.) ______', opts: ['I think you should take some pain killers and get some rest.', 'I’m sorry, but I can’t lend you my car this evening, Julia.', 'Congratulations! I’m really happy for you and your family.'],
        ans: '1.    Alice: I think you should take some pain killers and get some rest.', hint: { en: 'I think you should …', da: 'I think you should …' }, steps: [['Giving advice.', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Richard: I don’t think parents should give their kids pocket money.\nKarima: (Express your opinion.) ______', opts: ['I agree with you because by doing so kids don’t know the value of money.', 'Thank you very much for the pocket money you gave me yesterday.', 'Could you please give me some pocket money for the school trip?'],
        ans: '2.    Karima: I agree with you because by doing so kids don’t know the value of money and where they come from. / I disagree with you because if parents don’t give money to their children someone else will do and take advantage of their innocence', hint: { en: 'Agree or disagree + because …', da: 'وافق ولا ارفض + because …' }, steps: [['I agree / disagree with you because …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nI think that a good teacher should have several qualities. First, …',
        models: ['I think that a good teacher should have several qualities. First, they should be kind and patient with their students. Being understanding and supportive helps students feel comfortable in the classroom. Second, a good teacher should be knowledgeable about the subjects they teach. Having a good grasp of the material allows them to explain things clearly and answer students\' questions. Third, it\'s important for a teacher to be a good listener. Taking the time to understand students\' thoughts and concerns creates a positive learning environment. Overall, a good teacher is someone who cares about their students, knows their subjects well, and listens to what the students have to say.'],
        hint: { en: 'Qualities: kind, patient, knowledgeable, good listener, fair.', da: 'صفات: لطيف، صبور، عارف المادة، كيسمع، عادل.' },
        steps: [['Keep the start; quality 1 after “First,” + why.', ''], ['Second, Third, Overall.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Nowadays, fast food is becoming more and more popular.\nWrite a short article to your school magazine explaining why many people prefer to eat fast food. Give your opinion about this eating habit.',
        models: ['A Quick Bite in a Busy World\nIn today\'s busy world, fast food is becoming more and more popular. People often choose fast food because it\'s quick, convenient, and suits their on-the-go lifestyle. One reason for its popularity is the speedy service – you can have a meal in just a few minutes, perfect for those with a tight schedule.\nAnother factor is the wide variety of options available. Fast-food menus offer everything from burgers to salads, catering to different tastes and preferences. This variety makes it easy for people to find something they enjoy without spending too much time deciding.\nFor many, the affordability of fast food is also a key factor. In comparison to some sit-down restaurants, fast food tends to be more budget-friendly, making it an attractive option for individuals and families looking to save money.\nHowever, while fast food is quick and convenient, it\'s essential to consider the health implications. Fast food is often high in calories, fat, and sugar, which can lead to health issues if consumed excessively. It\'s crucial to balance convenience with a mindful approach to nutrition.\nIn my opinion, enjoying fast food occasionally is okay, especially when time is limited. However, making it a regular habit may not be the healthiest choice. A balanced diet with a mix of fresh and nutritious meals is key to maintaining overall well-being.\nIn conclusion, the popularity of fast food is understandable given our fast-paced lives. While it offers convenience and variety, it\'s essential to consume it in moderation and be mindful of its potential impact on health.'],
        hint: { en: 'Two parts: reasons (quick, cheap, variety) + your opinion (In my opinion …).', da: 'جوج أجزاء: الأسباب (سريع، رخيص، متنوع) + رأيك (In my opinion …).' },
        steps: [['Title + introduction.', ''], ['Reasons with One reason / Another factor / Also.', ''], ['Your opinion + conclusion.', 'The opinion part is required by the task.']] }
    ] }
  ]
};
})();
