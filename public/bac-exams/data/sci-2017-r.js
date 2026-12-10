/* Bac English · Scientific & technical streams · 2017 · Rattrapage. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['apologising', 'making a request', 'expressing lack of understanding', 'expressing opinion', 'complaining'];
function pick(list, order) { return order.map(function (i) { return list[i]; }); }
window.EXAMS['sci-2017-r'] = {
  track: 'sci', year: 2017, session: 'Rattrapage',
  title: 'Lifeline Express: A Hospital on a Train',
  text: [
    { p: 1, t: 'Lifeline Express is the world’s first hospital on a train. It started with a simple idea: take the hospital to people who do not have access to health care services in rural areas. An Indian foundation proposed the idea to the Ministry of Railways. Shortly after, the Railways and the foundation signed an agreement in which the Railways would offer a three-coach train, provide water and electricity while the foundation would provide medical services.' },
    { p: 2, t: 'There are fewer than 10 doctors to every 10,000 inhabitants in India. Many people must travel hundreds of miles to reach the nearest hospital. So, the train hospital is their only hope for medical treatment. For 26 years, Lifeline Express has been travelling through India to bring health services to millions of Indians who are in need of health care. It has helped many patients with sight, hearing or movement problems.' },
    { p: 3, t: 'The train hospital regularly camps in different parts of _the country_. Each camp lasts 35 days and involves treating patients, training local doctors and raising health awareness among rural population. Dr. Sarin, Lifeline Express chairman, said: “Now, the train hospital is operating with only three coaches. Soon, two new coaches will be added. A lot of help comes from companies, individuals and doctors across the country. But, we still need to improve our medical services. We need a blood bank and sophisticated equipment to do major surgeries. Hundreds of villagers are in urgent need of help.”' },
    { p: 4, t: 'The train hospital is not only treating patients, but changing their social lives as well. Dr. Nagda is a surgeon who has volunteered to work on the train for the last 16 years. He remembers receiving a wedding invitation from Sajida, a girl he once treated. “When she came to me as a child, she had a foot deformity. I told her father that after treatment she would be able to go to school, but _he_ was more worried about her marriage. After the surgery, she could walk normally. She even finished her studies and got married.” The train hospital has saved over a million lives across the country and has inspired similar experiences in many other countries.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE RIGHT ANSWER. (2 pts)', rule: 'main', items: [
      { id: 'A1', po: [1, 2, 0], kind: 'mcq', pts: 2, official: true, paper: true, lesson: 'Main idea', q: 'The text is about',
        opts: ['using a train to provide medical care in India.', 'encouraging doctors to travel by train in India.', 'providing health care in train stations in India.'],
        ans: 'The right answer is: (c) using a train to provide medical care in India.',
        hint: { en: 'Where is the hospital: in a station, or on the train itself?', da: 'فين كاين السبيطار: فالمحطة ولا فالقطار براسو؟' },
        steps: [['“Lifeline Express is the world’s first hospital on a train.”', ''], ['The whole text describes this train hospital and its care.', 'Stations and doctors’ travel are not the topic.']] }
    ] },
    { id: 'B', head: 'B. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The idea of the train hospital came from the Ministry of Railways.', tf: false, ev: [1, 'An Indian foundation proposed the idea to the Ministry of Railways.'],
        opts: ['An Indian foundation proposed the idea to the Ministry of Railways.', 'The Railways would offer a three-coach train, provide water and electricity.', 'Lifeline Express is the world’s first hospital on a train.'],
        ans: 'F: an Indian foundation proposed the idea. / from the foundation/.',
        hint: { en: 'Who PROPOSED the idea? Paragraph 1.', da: 'شكون اقترح الفكرة؟ الفقرة 1.' }, steps: [['“An Indian foundation proposed the idea to the Ministry of Railways.”', 'The Ministry RECEIVED the idea.'], ['False.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Sajida’s father was more concerned about her education.', tf: false, ev: [4, 'but _he_ was more worried about her marriage.'],
        opts: ['I told her father that after treatment she would be able to go to school, but he was more worried about her marriage.', 'She even finished her studies and got married.', 'After the surgery, she could walk normally.'],
        ans: 'F: he was more worried about her marriage.',
        hint: { en: 'concerned = worried. About what?', da: 'concerned = قلقان. على شنو؟' }, steps: [['“he was more worried about her marriage.”', ''], ['False.', '']] },
      { id: 'B3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Other countries have also followed the Lifeline Express example.', tf: true, ev: [4, 'has inspired similar experiences in many other countries.'],
        opts: ['The train hospital has saved over a million lives and has inspired similar experiences in many other countries.', 'For 26 years, Lifeline Express has been travelling through India.', 'The train hospital regularly camps in different parts of the country.'],
        ans: 'T: it has inspired similar experiences in many other countries.',
        hint: { en: 'Last sentence of the text.', da: 'آخر جملة فالنص.' }, steps: [['“has inspired similar experiences in many other countries.”', 'similar experiences = followed the example.'], ['True.', '']] }
    ] },
    { id: 'C', head: 'C. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Who provides water and electricity for the train hospital?', ev: [1, 'the Railways would offer a three-coach train, provide water and electricity'],
        opts: ['The Ministry of Railways / the Railways.', 'The Indian foundation and its doctors.', 'Companies and individuals across India.'], ans: 'The Ministry of Railways / the Railways / the train company.',
        hint: { en: 'Read the agreement in paragraph 1.', da: 'قرا الاتفاق فالفقرة 1.' }, steps: [['“the Railways would offer a three-coach train, provide water and electricity while the foundation would provide medical services.”', 'Two partners, two roles: do not mix them.']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What are some of the health problems that Lifeline Express doctors treat?', ev: [2, 'It has helped many patients with sight, hearing or movement problems.'],
        opts: ['Sight, hearing and movement problems.', 'Heart, lung and stomach problems.', 'Teeth, skin and hair problems.'], ans: '… sight, hearing and movement problems.',
        hint: { en: 'Last sentence of paragraph 2.', da: 'آخر جملة فالفقرة 2.' }, steps: [['“patients with sight, hearing or movement problems.”', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What does the train hospital need according to Dr Sarin?', ev: [3, 'We need a blood bank and sophisticated equipment to do major surgeries.'],
        opts: ['A blood bank and sophisticated equipment to do major surgeries.', 'More passengers and a faster train to travel across India.', 'Water, electricity and a new building in the capital.'],
        ans: '… a blood bank and sophisticated equipment to do major surgeries / improve medical services…',
        hint: { en: 'Find “We need” in Dr Sarin’s words.', da: 'قلب على “We need” فكلام Dr Sarin.' }, steps: [['“We need a blood bank and sophisticated equipment to do major surgeries.”', '']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE FOLLOWING SENTENCES. (3 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Lifeline Express offers training to …', ev: [3, 'training local doctors'],
        opts: ['(local) doctors.', 'train drivers.', 'Sajida’s family.'], ans: '… (local) doctors.',
        hint: { en: 'Find “training” in paragraph 3.', da: 'قلب على “training” فالفقرة 3.' }, steps: [['“training local doctors”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The train hospital gets support not only from the Railways but also from …', ev: [3, 'A lot of help comes from companies, individuals and doctors across the country.'],
        opts: ['companies, individuals and doctors across the country.', 'the governments of many other countries.', 'the patients who were treated on the train.'], ans: '… companies, individuals and doctors across the country.',
        hint: { en: '“support” = “help”. Dr Sarin’s words.', da: '“support” = “help”. كلام Dr Sarin.' }, steps: [['“A lot of help comes from companies, individuals and doctors across the country.”', '']] },
      { id: 'D3', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Thanks to Doctor Nagda, Sajida …', ev: [4, 'After the surgery, she could walk normally.'],
        opts: ['could walk normally / finished her studies / got married.', 'became a surgeon and volunteered on the train.', 'stopped school to work with her father in the village.'], ans: '… could walk normally / finished her studies / got married.',
        hint: { en: 'What happened to Sajida after the surgery?', da: 'شنو وقع ل Sajida من بعد العملية؟' }, steps: [['“After the surgery, she could walk normally. She even finished her studies and got married.”', 'Any of the three is accepted.']] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the country (paragraph 3)', ev: [3, 'different parts of _the country_'], opts: ['India', 'Morocco', 'many other countries'], ans: '1. India',
        hint: { en: 'Which country is the text about?', da: 'أشمن بلاد كيهضر عليها النص؟' }, steps: [['the country = India.', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'he (paragraph 4)', ev: [4, 'but _he_ was more worried'], opts: ['Sajida’s father', 'Dr. Nagda', 'Dr. Sarin'], ans: '2. Sajida’s father',
        hint: { en: 'Who was worried about her marriage? Read the clause before.', da: 'شكون كان قلقان على الزواج ديالها؟' }, steps: [['“I told her father … but he was more worried”', 'Dr Nagda is speaking (I); “he” is someone else.']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS WHICH MEAN THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'immediate (paragraph 3)', ev: [3, 'urgent'], opts: ['urgent', 'major', 'sophisticated', 'local'], ans: '1. urgent',
        hint: { en: 'Hundreds of villagers are in … need of help.', da: 'Hundreds of villagers are in … need of help.' }, steps: [['“in urgent need of help”', 'urgent = immediate.']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'operation (paragraph 4)', ev: [4, 'surgery'], opts: ['surgery', 'treatment', 'invitation', 'deformity'], ans: '2. surgery',
        hint: { en: 'After the …, she could walk.', da: 'After the …, she could walk.' }, steps: [['“After the surgery, she could walk normally.”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE PHRASAL VERBS FROM THE LISTS. (2 pts)', rule: 'vocab', items: [
      { id: 'LA1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Lina is my best friend; I can always ______ her.', opts: ['rely on', 'look into', 'take after'], ans: '1. rely on',
        hint: { en: 'Trust / depend on a friend.', da: 'تثق فصاحبتك.' }, steps: [['rely on = depend on, trust.', '']] },
      { id: 'LA2', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'The boys got scared and ______ when the dog started barking.', opts: ['ran away', 'ran into', 'made up'], ans: '2. ran away',
        hint: { en: 'Scared → escape.', da: 'خافو ← هربو.' }, steps: [['run away = escape.', '']] }
    ] },
    { id: 'LB', head: 'B. JOIN THE PAIRS OF SENTENCES WITH THE LINKING WORDS GIVEN. (2 pts)', rule: 'rewrite', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'Samira is a hard working student. Her brother Tariq is lazy. (whereas)',
        opts: ['Samira is a hard working student, whereas her brother Tariq is lazy.', 'Samira is a hard working student whereas of her lazy brother Tariq.', 'Whereas Samira is a hard working student, but her brother is lazy.'],
        ans: 'Samira is a hard working student, whereas her brother Tariq is lazy / Whereas Samira is …, her brother is … / … etc.', hint: { en: 'whereas + clause (contrast).', da: 'whereas + جملة (تضاد).' }, steps: [['clause, whereas + clause.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'Neil couldn’t attend the wedding party. He was ill. (because of)',
        opts: ['Neil couldn’t attend the wedding party because of his illness.', 'Neil couldn’t attend the wedding party because of he was ill.', 'Neil couldn’t attend the wedding party because of ill.'],
        ans: 'Neil couldn’t attend the wedding party because of his illness / Because of his illness, Neil … / … etc.', hint: { en: 'because of + noun.', da: 'because of + اسم.' }, steps: [['he was ill → his illness (noun).', '']] }
    ] },
    { id: 'LC', head: 'C. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Did you read the (advertise) ______ for that summer job at Plaza Hotel?', opts: ['advertisement', 'advertise', 'advertiser', 'advertising'], ans: 'advertisement / ad / advert',
        hint: { en: 'the + noun (a thing you read).', da: 'the + اسم (حاجة كتقراها).' }, steps: [['advertise → advertisement.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Teachers have to be (tolerance) ______ and patient with their students.', opts: ['tolerant', 'tolerance', 'tolerate', 'tolerantly'], ans: 'tolerant',
        hint: { en: 'be + adjective + and patient.', da: 'be + صفة + and patient.' }, steps: [['tolerance → tolerant.', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Salima (graduate) ______ from university four years ago, …', opts: ['graduated', 'has graduated', 'had graduated'], ans: 'graduated',
        hint: { en: '“four years ago”', da: '“four years ago”' }, steps: [['ago → past simple.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: '… but she (not/find) ______ a job yet.', opts: ['hasn’t found', 'didn’t find', 'won’t find'], ans: 'hasn’t (has not) found',
        hint: { en: '“yet”', da: '“yet”' }, steps: [['yet → present perfect.', '']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THESE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Robert edited the magazine in two days only.\nThe magazine …',
        opts: ['The magazine was edited in two days only.', 'The magazine edited in two days only.', 'The magazine has edit in two days only.'], ans: 'The magazine was edited in two days only.',
        hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['edited → was edited (by Robert).', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'The kids didn’t go to the seaside. They didn’t get their parents’ permission.\nIf the kids had got their parents’ permission, they …',
        opts: ['… they would have gone to the seaside.', '… they will go to the seaside.', '… they wouldn’t have gone to the seaside.'], ans: 'If the kids had got their parents’ permission, they would/could have gone…',
        hint: { en: '3rd conditional, opposite of the fact.', da: '3rd conditional، عكس الواقع.' }, steps: [['didn’t go → would / could have gone.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“You should return the books in two weeks’ time.”\nThe librarian told me …',
        opts: ['The librarian told me to return the books in two weeks’ time.', 'The librarian told me you should return the books.', 'The librarian told me returning the books in two weeks.'], ans: '… to return the books. / … that I should return the books …',
        hint: { en: 'tell + person + to + verb.', da: 'tell + الشخص + to + فعل.' }, steps: [['told me to return … / that I should return …', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION TO ITS APPROPRIATE FUNCTION. (4 pts)', rule: 'func', list: 'a. apologising · b. making a request · c. expressing lack of understanding · d. expressing opinion · e. complaining', items: [
      { id: 'LF1', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“For me, skiing is an exciting sport.”', opts: pick(FN, [3, 0, 1, 2, 4]), ans: 'd. (expressing an opinion)', hint: { en: 'For me, …', da: 'For me, …' }, steps: [['For me = in my opinion.', '']] },
      { id: 'LF2', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“Could you help me with my English project, please?”', opts: pick(FN, [1, 0, 2, 3, 4]), ans: 'b. (making a request)', hint: { en: 'Could you …, please?', da: 'Could you …, please?' }, steps: [['= making a request.', '']] },
      { id: 'LF3', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I’m really sorry for not attending the meeting yesterday.”', opts: pick(FN, [0, 1, 2, 3, 4]), ans: 'a. (apologising)', hint: { en: 'sorry for + -ing', da: 'sorry for + -ing' }, steps: [['= apologising.', '']] },
      { id: 'LF4', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I am afraid I didn’t get your point.”', opts: pick(FN, [2, 0, 1, 3, 4]), ans: 'c. (expressing lack of understanding)',
        flag: 'Corrected: the book writes “e.”, but on the paper “expressing lack of understanding” is c (e is complaining).',
        hint: { en: 'didn’t get your point = didn’t understand.', da: 'didn’t get your point = ما فهمتش.' }, steps: [['= expressing lack of understanding.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the paragraph using the information given.\nUniversity of Al Quaraouiyine — Founder: Fatima El-Fihriya · Date of foundation: 859 AD · Location: Fez / Morocco · Subjects of study: Islamic studies, philosophy, mathematics, astronomy and languages · Open to male and female students between 13 and 30\nAl Quaraouiyine is the oldest university in the world …',
        models: ['Al Quaraouiyine is the oldest university in the world. It was started by Fatima El-Fihriya in 859 AD. It is in Fez, Morocco. Students can learn Islamic studies, philosophy, mathematics, astronomy and languages. Boys and girls from 13 to 30 years old can study there.',
                 'Al Quaraouiyine is the oldest university in the world. It was founded by Fatima El-Fihriya in 859 AD, and it is located in the city of Fez, Morocco. At this university, students study many subjects such as Islamic studies, philosophy, mathematics, astronomy and different languages. Moreover, it is open to both male and female students whose ages range from 13 to 30.'],
        hint: { en: 'Turn each note into a sentence. Use the passive for history: It was founded by … in …', da: 'حول كل معلومة لجملة. استعمل المبني للمجهول: It was founded by … in …' },
        steps: [['Use ALL the notes: founder, date, place, subjects, students.', 'Missing information loses relevance marks.'], ['Join them with and, Moreover, such as.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Write an article to be published in ‘Health and Welfare’ magazine explaining what young people should do and shouldn’t do to stay healthy.',
        models: ['How Can Young People Stay Healthy?\nYoung people should eat healthy food like vegetables, fruit, fish and bread. They should drink a lot of water every day. They also need to do sports such as football, basketball, or jogging. Sleeping early and having enough rest is very important too.\nOn the other hand, young people shouldn’t eat too much fast food or sweets. They shouldn’t drink fizzy drinks every day. They also shouldn’t spend long hours on phones or computers. Smoking and drugs are very dangerous and must be avoided.\nIf young people follow these rules, they will have a strong body and a happy life.',
                 'Healthy Habits for Young People\nToday, many young people want to live a healthy life, but they don’t always know how. To stay healthy, young people should eat balanced meals that include vegetables, fruit, meat and cereals. In addition, they should drink plenty of water and play sports regularly. Sports such as football, swimming or cycling keep the body active and the mind relaxed. Furthermore, going to bed early and getting enough sleep help students concentrate better at school.\nHowever, there are things young people should avoid. For example, they shouldn’t eat too much junk food like pizza, burgers and chips. They should also stay away from smoking, alcohol and drugs because these destroy their health. Spending too much time on phones, computers or watching TV can also make them lazy and tired.\nIn short, by choosing good habits and avoiding bad ones, young people can build a healthy body and enjoy a better future.'],
        hint: { en: 'Two blocks: what to DO (should) and what NOT to do (shouldn’t).', da: 'جوج أجزاء: شنو خاصهم يديرو (should) وشنو ما خاصهمش (shouldn’t).' },
        steps: [['Title + introduction.', ''], ['Block 1: should … / Block 2: shouldn’t …', 'On the other hand / However opens the second block.'], ['Conclusion.', '']] }
    ] }
  ]
};
})();
