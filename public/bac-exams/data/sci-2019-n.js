/* Bac English · Scientific & technical streams · 2019 · Normale. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['giving advice', 'expressing regret', 'expressing certainty', 'responding to bad news'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
function cell(id, q, ev, opts, ans, en, da) { return { id: id, kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: q, ev: ev, opts: opts, ans: ans, hint: { en: en, da: da }, steps: [['“' + ev[1] + '”', '']] }; }
window.EXAMS['sci-2019-n'] = {
  track: 'sci', year: 2019, session: 'Normale',
  title: 'Inspiring Women from Morocco',
  text: [
    { p: 1, t: 'Helping the community is one of the questions that many people keep asking themselves without taking any form of action. However, two great Moroccan ladies have responded in action and decided to dedicate part of their fortune to the empowerment of education in _the country_.' },
    { p: 2, t: 'Fatna Lemdersi helped the community in her own way. When her husband died, this woman from a large family in Figuig took over the management of family properties and decided to help build a school 16 years ago.' },
    { p: 3, t: 'Rather than helping local associations as many other people do, Lemdersi decided to donate an amount of nearly 6 million dirhams to finance the construction of a national school of business and management (ENCG) in Oujda, the first of its kind in the east of Morocco. _The school_ started with 100 students. Today, 1000 students join this institution each year. So far, it has seen the graduation of 10 groups. On the 10th anniversary of the ENCG, and in recognition of the dedication of this incredible woman, Mohammed I University of Oujda honored Fatna Lemdersi by naming the school’s amphitheater after her.' },
    { p: 4, t: 'Najiya Nadir, another Moroccan businesswoman, volunteered to fund the construction of schools in the region of Settat. She signed two partnership agreements with local authorities in February 2019 after donating 12 million dirhams to build schools in the region.' },
    { p: 5, t: 'Thanks to Nadir’s donations, a high school will be built in Oulad Fares, a small rural area in Settat Province. Nadir said that the purpose behind her initiative was to contribute to quality education in the country, especially in rural areas. “When schools are 15 or 20 kilometers from the children, they face a lot of challenges such as exposure to drug use or sexual abuse, especially girls,” says Nadir.' },
    { p: 6, t: 'Najiya Nadir emphasised the importance of building schools. Poverty and the absence of schools drive many students, especially girls, to drop out of school at an early age. The only guarantee to protect young people is to provide them with the best conditions for education. “I call on citizens who have the financial ability to contribute to the implementation of social projects, especially in villages and rural areas,” she says.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. FILL IN THE CHART WITH THE RIGHT INFORMATION FROM THE TEXT. (3 pts)', rule: 'chart', items: [
      cell('A1', 'Fatna Lemdersi → Money donated: …', [3, 'donate an amount of nearly 6 million dirhams'], ['(nearly) 6 million dirhams', '12 million dirhams', '1000 dirhams'], '(nearly )6 million dirhams', 'Find “donate” in paragraph 3.', 'قلب على “donate” فالفقرة 3.'),
      cell('A2', 'Fatna Lemdersi → Purpose: …', [3, 'to finance the construction of a national school of business and management (ENCG)'], ['to finance the construction of a national school of business and management / ENCG', 'to fund the construction of high schools in small rural villages of Settat Province', 'to help local associations and poor families in the east of Morocco'], '..to finance the construction of a national school of business and management / ENCG', 'What was the money for? “to finance …”', 'الفلوس علاش؟ “to finance …”'),
      cell('A3', 'Fatna Lemdersi → Place / region: …', [3, 'in Oujda, the first of its kind in the east of Morocco'], ['Oujda / east of Morocco', 'Figuig', 'Settat'], 'Oujda/east of Morocco', 'Where was the school built? (Figuig is where she is from.)', 'فين تبنات المدرسة؟ (Figuig هي فين تزادت.)'),
      cell('A4', 'Najiya Nadir → Money donated: …', [4, 'donating 12 million dirhams'], ['12 million dirhams', '6 million dirhams', '20 million dirhams'], '12 million dirhams', 'Find “donating” in paragraph 4.', 'قلب على “donating” فالفقرة 4.'),
      cell('A5', 'Najiya Nadir → Purpose: …', [4, 'volunteered to fund the construction of schools in the region of Settat'], ['to fund the construction of schools', 'to build a business school', 'to help local associations'], '..to fund the construction of schools', '“volunteered to fund …” in paragraph 4.', '“volunteered to fund …” فالفقرة 4.'),
      cell('A6', 'Najiya Nadir → Place / region: …', [4, 'in the region of Settat'], ['(in the region of) Settat', 'Oujda', 'Figuig'], '(in the region of) Settat', 'Which region? Paragraph 4.', 'أشمن جهة؟ الفقرة 4.')
    ] },
    { id: 'B', head: 'B. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Fatna Lemdersi was in charge of her family properties.', tf: true,
        ev: [2, 'took over the management of family properties'],
        opts: ['When her husband died, this woman took over the management of family properties.', 'Fatna Lemdersi helped the community in her own way.', 'Rather than helping local associations as many other people do, Lemdersi decided to donate.'],
        ans: 'T: took over the management of family properties.',
        hint: { en: '“in charge of” = managed. Paragraph 2.', da: '“in charge of” = مسؤولة على. الفقرة 2.' },
        steps: [['“took over the management of family properties”', 'took over the management = became in charge.'], ['True.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The number of students at the ENCG in Oujda has increased.', tf: true,
        ev: [3, 'Today, 1000 students join this institution each year.'],
        opts: ['The school started with 100 students. Today, 1000 students join this institution each year.', 'So far, it has seen the graduation of 10 groups.', 'Mohammed I University of Oujda honored Fatna Lemdersi.'],
        ans: 'T: Today, 1000 students join this institution each year.',
        hint: { en: 'Compare the start and today.', da: 'قارن البداية ودابا.' },
        steps: [['Start: 100 students. Today: 1000 each year.', 'An increase needs two numbers: then and now.'], ['True.', '']] },
      { id: 'B3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'According to Najiya Nadir, more boys than girls drop out of school.', tf: false,
        ev: [6, 'drive many students, especially girls, to drop out of school at an early age.'],
        opts: ['Poverty and the absence of schools drive many students, especially girls, to drop out of school at an early age.', 'Najiya Nadir emphasised the importance of building schools.', 'When schools are 15 or 20 kilometers from the children, they face a lot of challenges.'],
        ans: 'F: …many students, especially girls, drop out of school (at an early age).',
        hint: { en: 'Find “drop out” in paragraph 6: who especially?', da: 'قلب على “drop out” فالفقرة 6: شكون بالخصوص؟' },
        steps: [['“many students, especially girls, … drop out of school”', 'especially girls = more girls.'], ['False.', '']] }
    ] },
    { id: 'C', head: 'C. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Where is Fatna Lemdersi originally from?', ev: [2, 'this woman from a large family in Figuig'],
        opts: ['Figuig.', 'Oujda.', 'Settat.'], ans: 'Figuig.',
        hint: { en: '“from a large family in …”', da: '“from a large family in …”' }, steps: [['“this woman from a large family in Figuig”', 'Oujda is where she built the school.']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did Mohammed I University honor Fatna Lemdersi?', ev: [3, 'by naming the school’s amphitheater after her.'],
        opts: ['By naming the school’s amphitheater after her.', 'By giving her a prize on the 10th anniversary.', 'By inviting her to the graduation of 10 groups.'],
        ans: '…by naming the school’s amphitheater after her.',
        hint: { en: '“honored … by …”', da: '“honored … by …”' }, steps: [['“honored Fatna Lemdersi by naming the school’s amphitheater after her.”', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Who signed the partnership agreement with Najiya Nadir?', ev: [4, 'She signed two partnership agreements with local authorities'],
        opts: ['Local authorities.', 'Mohammed I University.', 'Local associations.'], ans: '…local authorities.',
        hint: { en: 'Find “partnership agreements” in paragraph 4.', da: 'قلب على “partnership agreements” فالفقرة 4.' }, steps: [['“She signed two partnership agreements with local authorities”', '']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE FOLLOWING SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'According to Najiya Nadir, when children live far from schools, they become exposed to …',
        ev: [5, 'exposure to drug use or sexual abuse'], opts: ['drug use or sexual abuse.', 'poverty and bad weather.', 'long walks and tiredness.'], ans: '…drug use or sexual abuse.',
        hint: { en: '“exposed to” = “exposure to”. Paragraph 5.', da: '“exposed to” = “exposure to”. الفقرة 5.' }, steps: [['“they face a lot of challenges such as exposure to drug use or sexual abuse”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Najiya Nadir wants citizens who have money to …',
        ev: [6, 'I call on citizens who have the financial ability to contribute to the implementation of social projects, especially in villages and rural areas,'],
        opts: ['contribute to the implementation of social projects, especially in villages and rural areas.', 'move their children from villages and rural areas to big cities with better schools.', 'sign partnership agreements with the local authorities of Settat to build new roads.'],
        ans: '…contribute to the implementation of social projects, especially in villages and rural areas.',
        hint: { en: '“have money” = “have the financial ability”.', da: '“have money” = “have the financial ability”.' }, steps: [['“I call on citizens who have the financial ability to contribute to …”', '']] }
    ] },
    { id: 'E', head: 'E. FIND IN THE TEXT WORDS THAT MEAN THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'a large amount of money (paragraph 1)', ev: [1, 'fortune'],
        opts: ['fortune', 'empowerment', 'action', 'community'], ans: '1.  Fortune',
        hint: { en: 'A noun: part of their …', da: 'اسم: part of their …' }, steps: [['“dedicate part of their fortune”', 'fortune = a lot of money.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'difficulties (paragraph 5)', ev: [5, 'challenges'],
        opts: ['challenges', 'donations', 'purpose', 'exposure'], ans: '2.  challenges',
        hint: { en: 'Plural noun: they face a lot of …', da: 'اسم فالجمع: they face a lot of …' }, steps: [['“they face a lot of challenges”', '']] }
    ] },
    { id: 'F', head: 'F. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the country (paragraph 1)', ev: [1, 'education in _the country_'],
        opts: ['Morocco', 'Oujda', 'Settat'], ans: '1. Morocco', hint: { en: 'The two ladies are Moroccan.', da: 'السيدتين مغربيات.' }, steps: [['“two great Moroccan ladies … education in the country”', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the school (paragraph 3)', ev: [3, '_The school_ started with 100 students.'],
        opts: ['ENCG / national school of business and management', 'the new high school in Oulad Fares, Settat', 'Mohammed I University of Oujda'], ans: '2.  ENCG/national school of business and management',
        hint: { en: 'Which school did Lemdersi finance?', da: 'شمن مدرسة مولات Lemdersi؟' }, steps: [['Before: “a national school of business and management (ENCG) in Oujda”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LISTS. (2 pts)', rule: 'vocab', items: [
      { id: 'LA1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'In our company, we ______ business with many African countries.', opts: ['do', 'make', 'take'], ans: '1. do',
        hint: { en: 'A collocation: ______ business.', da: 'collocation: ______ business.' }, steps: [['do business (with) = trade with.', '']] },
      { id: 'LA2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Lesly couldn’t decide; she needs to ______ more about the job.', opts: ['find out', 'let in', 'put on'], ans: '2. find out',
        hint: { en: 'Get information.', da: 'يجمع المعلومات.' }, steps: [['find out = discover information.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Facebook made a short video to (celebration) ______ my friendship with Jack.', opts: ['celebrate', 'celebration', 'celebrated', 'celebrity'], ans: '1. celebrate',
        hint: { en: 'to + base verb.', da: 'to + الفعل فالمصدر.' }, steps: [['to + verb: celebration → celebrate.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Corporal (punish) ______ is forbidden in our schools.', opts: ['punishment', 'punish', 'punishing', 'punished'], ans: '2. punishment',
        hint: { en: 'Corporal + noun (subject of “is”).', da: 'Corporal + اسم (فاعل “is”).' }, steps: [['punish → punishment (-ment).', '']] }
    ] },
    { id: 'LC', head: 'C. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Where can I find a gas station?” The woman asked me.\nThe woman wanted to know …',
        opts: ['The woman wanted to know where she could find a gas station.', 'The woman wanted to know where could she find a gas station.', 'The woman wanted to know where can I find a gas station.'],
        ans: 'The woman wanted to know where she could find a gas station.',
        hint: { en: 'Reported question: no inversion, can → could.', da: 'السؤال المنقول: بلا قلب، can ← could.' },
        steps: [['Keep the question word: where.', ''], ['Statement order: subject + verb (she could find).', 'No question mark, no inversion.'], ['I → she; can → could.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'They will equip highways with sophisticated cameras.\nHighways …',
        opts: ['Highways will be equipped with sophisticated cameras.', 'Highways will equipped with sophisticated cameras.', 'Highways will be equipping with sophisticated cameras.'],
        ans: 'Highways will be equipped with sophisticated cameras.',
        hint: { en: 'will + be + past participle.', da: 'will + be + past participle.' }, steps: [['will equip → will be equipped.', '“by them” is dropped.']] },
      { id: 'LC3', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'The firemen couldn’t put out the fire because they didn’t bring enough equipment.\nIf the firemen had brought enough equipment, they …',
        opts: ['…, they could / would have put out the fire.', '…, they could put out the fire very quickly.', '…, they will put out the fire very quickly.'],
        ans: '…, they could / would have put out the fire.',
        hint: { en: 'If + had + V3 → would/could have + V3.', da: 'If + had + V3 ← would/could have + V3.' }, steps: [['3rd conditional result: could / would have + put out.', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By the end of this year, my daughter (obtain) ______ her master’s degree in nuclear physics.', opts: ['will have obtained', 'has obtained', 'obtained'], ans: '1. will have obtained',
        hint: { en: 'By the end of this year (future).', da: 'By the end of this year (مستقبل).' }, steps: [['by + future time → will have + V3.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'We visited Erfoud but we (not/be) ______ to Merzouga yet.', opts: ['haven’t been', 'weren’t', 'won’t be'], ans: '2. have not/haven’t been',
        hint: { en: '“yet” → which tense?', da: '“yet” ← أشمن زمن؟' }, steps: [['yet → present perfect: haven’t been.', '']] }
    ] },
    { id: 'LE', head: 'E. FILL IN THE BLANKS WITH APPROPRIATE WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LE1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Concession', q: 'My sister’s handwriting is beautiful; ______ mine is terrible.', opts: ['whereas', 'despite', 'since'], ans: '1. whereas',
        hint: { en: 'A contrast between two clauses.', da: 'تضاد بين جوج جمل.' }, steps: [['whereas + clause = contrast.', 'despite needs a noun; since gives a reason.']] },
      { id: 'LE2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'I can’t remember the person ______ sent me this video.', opts: ['who', 'which', 'whose'], ans: '2. who',
        hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['person as subject → who.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. giving advice · b. expressing regret · c. expressing certainty · d. responding to bad news', items: [
      { id: 'LF1', key: 'c', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“You must be Andrew’s brother; you look like him.”', opts: fn([2, 0, 1, 3]), ans: '1. c (expressing certainty)',
        hint: { en: 'must be = I’m sure.', da: 'must be = متأكد.' }, steps: [['must be = expressing certainty.', '']] },
      { id: 'LF2', key: 'a', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Why don’t you consult a lawyer about this problem?”', opts: fn([0, 1, 2, 3]), ans: '2. a (giving advice)',
        hint: { en: 'Why don’t you … about this problem?', da: 'Why don’t you … about this problem?' }, steps: [['= giving advice (no “suggestion” in this list).', '']] },
      { id: 'LF3', key: 'd', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I’m sorry to hear that you lost your uncle.”', opts: fn([3, 0, 1, 2]), ans: '3. d (responding to bad news)',
        hint: { en: 'sorry to hear that', da: 'sorry to hear that' }, steps: [['= responding to bad news.', '']] },
      { id: 'LF4', key: 'b', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“If only we had taken the high speed train!”', opts: fn([1, 0, 2, 3]), ans: '4. b (expressing regret)',
        hint: { en: 'If only + past perfect.', da: 'If only + past perfect.' }, steps: [['If only + had + V3 = expressing regret.', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: I have a terrible toothache.\nB: ______', opts: ['I think you should visit a dentist.', 'Congratulations! I’m happy for you.', 'Yes, of course you can.'],
        ans: '1. I think you should visit a dentist.', hint: { en: 'A problem → advice.', da: 'مشكل ← نصيحة.' }, steps: [['Giving advice: I think you should …', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: Can I use your tablet, please?\nB: ______', opts: ['Yes, of course.', 'I’m sorry to hear that.', 'I don’t agree with you.'],
        ans: '2. Yes of course / No, I’m sorry', hint: { en: 'A request for permission → give or refuse.', da: 'طلب الإذن ← عطي ولا رفض.' }, steps: [['Yes, of course. / No, I’m sorry.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph about how you prepare for your exams.\nI prepare for my exams in different ways. First, …',
        models: ['I prepare for my exams in different ways. First, I make a study timetable to organize my subjects. Second, I review my lessons every evening and take notes. Then, I ask my friends and teachers when I don’t understand something. Finally, I try to sleep well and eat healthy food before the exam.',
                 'I prepare for my exams in different ways. First, I read my lessons carefully and underline the important points. After that, I do exercises from my textbooks and past exams. Moreover, I sometimes study with my classmates to exchange ideas. In the end, I relax by listening to music so that I feel ready for the test.'],
        hint: { en: 'Habits → present simple. Ideas: timetable, review, exercises, asking for help, sleep.', da: 'عادات ← present simple. أفكار: الجدول، المراجعة، التمارين، طلب المساعدة، النعاس.' },
        steps: [['Keep the start; way 1 after “First,” in the present simple.', ''], ['3 more ways with Second, Then, Finally.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Violence in schools has become a serious problem in Morocco. Write an article explaining the causes of this phenomenon.',
        models: ['Violence in Moroccan Schools\nViolence in schools is becoming a big problem in Morocco. Many students and teachers suffer from this situation. It is important to understand why this happens.\nFirst of all, one cause of violence is family problems. For example, when students live in a house with fights or no respect, they bring the same behavior to school.\nSecondly, bad influence of media is another reason. Many young people watch violent movies, video games, or social media content, and they try to copy what they see.\nIn addition, lack of discipline in schools makes the problem worse. Some schools do not have strong rules, so students feel free to fight or use bad words.\nFinally, stress and failure also cause violence. For instance, students who get low marks or who repeat a year may feel angry and attack others.\nIn conclusion, violence in schools has many causes like family issues, media, weak discipline, and stress. We need cooperation between parents, teachers, and society to solve this problem. Schools should teach respect and peace, because education is for building the future, not destroying it.'],
        hint: { en: 'The task asks for CAUSES only: family, media, lack of discipline, stress and failure.', da: 'المطلوب غير الأسباب: الأسرة، الإعلام، غياب الانضباط، الضغط والفشل.' },
        steps: [['Title + introduction.', ''], ['One cause per paragraph + an example.', 'Do not spend long on solutions: the task asks for causes.'], ['Conclusion.', '']] }
    ] }
  ]
};
})();
