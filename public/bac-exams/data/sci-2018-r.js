/* Bac English · Scientific & technical streams · 2018 · Rattrapage. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['responding to good news', 'responding to bad news', 'giving advice', 'complaining', 'asking for clarification'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
window.EXAMS['sci-2018-r'] = {
  track: 'sci', year: 2018, session: 'Rattrapage',
  title: 'Mobile Libraries',
  text: [
    { p: 1, t: 'In 2002, the International Federation of Library Associations and Institutions (IFLA) established a new section called Mobile Libraries with the aim of providing access to information for all residents, particularly in remote and rural areas in different parts of the world.' },
    { p: 2, t: 'In Thailand, a new mobile library called The Floating Library was launched. There are currently two book- boats in use, which offer a collection of over 2,000 books and educational facilities to riverside communities. Another way of implementing access to information in specific areas is the Elephant Libraries, where elephants are used to carry educational materials to 46 remote villages in Thailand. Materials carried by elephants include books, satellite dishes, generators, computers, video and CD players and writing boards. This project was awarded the UNESCO literacy prize for 2002.' },
    { p: 3, t: 'In Norway, a boat called Epos was built specifically to serve as a mobile library to reach rural areas. The book-boat carries approximately 6000 books, and visits 250 small communities twice a year. The book-boat sails from September to April, and each trip consists of 64 days in three regions. Every day _it_ stops at one to four places for about one to two hours. Even in a rich country like Norway the school libraries are not well equipped to meet the children’s needs in today’s modern school. So for many of the students the book-boat is actually their main library.' },
    { p: 4, t: 'In Morocco, the ministry of culture and many non-governmental organisations have also adopted the idea of mobile libraries. Trucks or vans are used to carry different types of books to remote areas in Azilal, Errachidia and other regions. Library on Wheels is the name given to this outstanding service. The mobile library stops either at schools or public squares and provides its services for a period of time before moving to another area. In Essmara, for example, teachers of English started a project to facilitate the sharing of books among schools in _the region_ in 2016. Each school has the list of books, and both students and teachers can request books they would like to read. Three volunteer teachers are in charge of keeping the books and then delivering them to a school whenever they are requested.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'A1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why has the IFLA introduced the project of mobile libraries?',
        ev: [1, 'with the aim of providing access to information for all residents, particularly in remote and rural areas in different parts of the world.'],
        opts: ['To provide access to information for all residents, particularly in remote and rural areas.', 'To win the UNESCO literacy prize and become famous in different parts of the world.', 'To build more school libraries in rich countries like Norway and Thailand.'],
        ans: '. . . to provide access to information for all residents, particularly in remote and rural areas in different parts of the world.',
        hint: { en: '“with the aim of” = the purpose.', da: '“with the aim of” = الهدف.' }, steps: [['“with the aim of providing access to information for all residents …”', 'with the aim of + -ing = to + verb.']] },
      { id: 'A2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Who benefits from The Floating Library in Thailand?', ev: [2, 'to riverside communities.'],
        opts: ['Riverside communities.', '46 remote villages.', 'Students in Norway.'], ans: '. . . riverside communities .',
        hint: { en: 'The Floating Library = book-boats. Who do they serve?', da: 'The Floating Library = قوارب الكتب. شكون كيستافد؟' }, steps: [['“which offer … books and educational facilities to riverside communities.”', 'The 46 villages are served by the ELEPHANT libraries.']] },
      { id: 'A3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How often do communities in Norway benefit from the book-boat?', ev: [3, 'visits 250 small communities twice a year.'],
        opts: ['Twice a year.', 'Every day.', 'Every 64 days.'], ans: '. . . twice a year .',
        hint: { en: '“How often” = frequency.', da: '“How often” = شحال من مرة.' }, steps: [['“visits 250 small communities twice a year.”', '']] }
    ] },
    { id: 'B', head: 'B. ARE THESE SENTENCES TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Epos transports passengers to remote areas.', tf: false, ev: [3, 'a boat called Epos was built specifically to serve as a mobile library to reach rural areas.'],
        opts: ['In Norway, a boat called Epos was built specifically to serve as a mobile library to reach rural areas.', 'The book-boat sails from September to April.', 'Every day it stops at one to four places for about one to two hours.'],
        ans: 'F: about 6.000) books/specifically to serve as a mobile library',
        hint: { en: 'What does Epos carry: people or books?', da: 'شنو كيهز Epos: ناس ولا كتب؟' }, steps: [['“built specifically to serve as a mobile library” / “carries approximately 6000 books”', ''], ['False.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'School libraries in Norway have all the facilities for children.', tf: false, ev: [3, 'the school libraries are not well equipped to meet the children’s needs'],
        opts: ['Even in a rich country like Norway the school libraries are not well equipped to meet the children’s needs.', 'So for many of the students the book-boat is actually their main library.', 'The book-boat carries approximately 6000 books.'],
        ans: 'F: not well equipped to meet the children’s needs',
        hint: { en: '“all the facilities” = well equipped.', da: '“all the facilities” = مجهزة مزيان.' }, steps: [['“not well equipped to meet the children’s needs”', ''], ['False.', '']] },
      { id: 'B3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'In Essmara, the ministry of culture started a mobile library service.', tf: false, ev: [4, 'In Essmara, for example, teachers of English started a project'],
        opts: ['In Essmara, for example, teachers of English started a project to facilitate the sharing of books.', 'In Morocco, the ministry of culture and many non-governmental organisations have also adopted the idea.', 'Library on Wheels is the name given to this outstanding service.'],
        ans: 'F: teachers of English.',
        hint: { en: 'Who started the project in Essmara?', da: 'شكون بدا المشروع ف Essmara؟' }, steps: [['“In Essmara, for example, teachers of English started a project …”', ''], ['False.', '']] }
    ] },
    { id: 'C', head: 'C. PICK OUT FROM THE TEXT SENTENCES OR PHRASES WHICH SHOW THAT (2 pts)', rule: 'pick', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'the Elephant Libraries was a successful project.', ev: [2, 'This project was awarded the UNESCO literacy prize for 2002.'],
        opts: ['This project was awarded the UNESCO literacy prize for 2002.', 'Elephants are used to carry educational materials to 46 remote villages in Thailand.', 'Materials carried by elephants include books, satellite dishes, generators, computers.'],
        ans: 'This project was awarded the UNESCO literacy prize for 2002.', hint: { en: 'Success = a prize.', da: 'النجاح = جائزة.' }, steps: [['“This project was awarded the UNESCO literacy prize for 2002.”', '']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'civil society is involved in the project of mobile libraries in Morocco.', ev: [4, 'many non-governmental organisations have also adopted the idea of mobile libraries.'],
        opts: ['many non-governmental organisations have also adopted the idea of mobile libraries.', 'Trucks or vans are used to carry different types of books to remote areas.', 'The mobile library stops either at schools or public squares.'],
        ans: 'many non-governmental organisations have also adopted the idea of mobile libraries.', hint: { en: 'civil society = NGOs.', da: 'المجتمع المدني = الجمعيات (NGOs).' }, steps: [['“many non-governmental organisations have also adopted the idea …”', 'NGOs are part of civil society.']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE FOLLOWING SENTENCES. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'To provide access to information, the government in Thailand …', ev: [2, 'a new mobile library called The Floating Library was launched.'],
        opts: ['uses floating libraries / elephant libraries / mobile libraries.', 'builds new school libraries in rich cities like Bangkok.', 'gives UNESCO prizes to riverside communities.'], ans: '. . . uses floating libraries/elephant libraries/mobile libraries.',
        hint: { en: 'Paragraph 2: two kinds of mobile libraries in Thailand.', da: 'الفقرة 2: جوج أنواع ديال المكتبات المتنقلة ف Thailand.' }, steps: [['The Floating Library + the Elephant Libraries.', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The mobile library service in Azilal and Errachidia is called Library on Wheels because …', ev: [4, 'Trucks or vans are used to carry different types of books to remote areas in Azilal, Errachidia and other regions.'],
        opts: ['it uses trucks or vans / it is mobile / uses wheels.', 'it was started by three teachers of English.', 'it always stays in the same public square.'], ans: '. . . because it uses trucks or vans/because it is mobile/uses wheels',
        hint: { en: 'What carries the books in Azilal?', da: 'شنو كيهز الكتب ف Azilal؟' }, steps: [['“Trucks or vans are used to carry different types of books”', 'Trucks and vans have wheels.']] }
    ] },
    { id: 'E', head: 'E. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (3 pts)', rule: 'syn', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'set up (paragraph 1)', ev: [1, 'established'], opts: ['established', 'providing', 'called', 'aim'], ans: '1. established',
        hint: { en: 'A past verb: IFLA … a new section.', da: 'فعل فالماضي: IFLA … a new section.' }, steps: [['“IFLA established a new section”', 'established = set up, created.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'at the present time (paragraph 2)', ev: [2, 'currently'], opts: ['currently', 'specific', 'another', 'launched'], ans: '2. currently',
        hint: { en: 'An adverb: There are … two book-boats in use.', da: 'ظرف: There are … two book-boats in use.' }, steps: [['“There are currently two book-boats in use”', 'currently = now.']] },
      { id: 'E3', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'most important (paragraph 3)', ev: [3, 'main'], opts: ['main', 'rich', 'modern', 'small'], ans: '3. main',
        hint: { en: 'An adjective at the end of paragraph 3.', da: 'صفة فآخر الفقرة 3.' }, steps: [['“their main library”', 'main = most important.']] }
    ] },
    { id: 'F', head: 'F. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'it (paragraph 3)', ev: [3, 'Every day _it_ stops'], opts: ['The book-boat', 'Norway', 'each trip'], ans: '1. The book-boat',
        hint: { en: 'What stops at one to four places?', da: 'شنو اللي كيوقف ف 1 حتى 4 ديال البلايص؟' }, steps: [['“The book-boat sails … Every day it stops …”', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'the region (paragraph 4)', ev: [4, 'among schools in _the region_'], opts: ['Essmara', 'Azilal', 'Errachidia'], ans: '2. Essmara',
        hint: { en: 'The same sentence names a place.', da: 'نفس الجملة فيها اسم مكان.' }, steps: [['“In Essmara, … among schools in the region”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'Sophie is looking forward to ______ her birthday this week.', opts: ['celebrating', 'celebrate', 'celebrated'], ans: '1. celebrating',
        hint: { en: 'look forward to + ? (“to” is a preposition here).', da: 'look forward to + ؟ (“to” هنا حرف جر).' }, steps: [['look forward to + -ing.', 'A classic trap: “to” is not the infinitive here.']] },
      { id: 'LA2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'El Hansali is the athlete ______ won the marathon.', opts: ['who', 'whose', 'whom'], ans: '2. who',
        hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['person as subject → who.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Antonio spent most of his (child) ______ in the countryside.', opts: ['childhood', 'children', 'childish', 'childless'], ans: '1. childhood',
        hint: { en: 'The time when you are a child.', da: 'المرحلة ملي كتكون طفل.' }, steps: [['child → childhood (-hood).', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'The manager will have to make a (decide) ______ about the employees’ salaries.', opts: ['decision', 'decide', 'decisive', 'decided'], ans: '2. decision',
        hint: { en: 'make a + noun.', da: 'make a + اسم.' }, steps: [['decide → decision.', 'make a decision: a collocation.']] }
    ] },
    { id: 'LC', head: 'C. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'Although Salma was worried, she managed to pass the driving test.\nDespite …',
        opts: ['Despite being worried, Salma managed to pass the driving test.', 'Despite Salma was worried, she managed to pass the test.', 'Despite of her worry, Salma managed to pass the driving test.'],
        ans: '. . . her worry/the fact that she was worried/being worried, she managed to . . .', hint: { en: 'Despite + noun / -ing / the fact that.', da: 'Despite + اسم / -ing / the fact that.' }, steps: [['Despite her worry / being worried / the fact that she was worried, …', 'Never “despite of”.']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Can you send me the documents, please?” Rod asked.\nRod asked me …',
        opts: ['Rod asked me to send him the documents.', 'Rod asked me can you send me the documents.', 'Rod asked me sending him the documents.'],
        ans: 'Rod asked me to send him . . ./if I could send him . . .', hint: { en: 'A request → ask + person + to + verb.', da: 'طلب ← ask + الشخص + to + فعل.' }, steps: [['asked me to send him … / asked me if I could send him …', 'me → him (Rod).']] },
      { id: 'LC3', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'Fiona had flu; so she couldn’t attend the meeting.\nIf Fiona hadn’t had flu, …',
        opts: ['…, she could have attended the meeting.', '…, she can attend the meeting.', '…, she couldn’t have attended the meeting.'],
        ans: '. . . ,she could have attended the meeting.', hint: { en: '3rd conditional, change negative to positive.', da: '3rd conditional، بدل النفي للإثبات.' }, steps: [['couldn’t attend → could have attended.', '']] }
    ] },
    { id: 'LD', head: 'D. FILL IN THE GAPS WITH APPROPRIATE WORDS OR EXPRESSIONS FROM THE LISTS. (2 pts)', rule: 'vocab', items: [
      { id: 'LD1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Through ______ education, children learn how to be active members in their community.', opts: ['civic', 'human', 'distant'], ans: '1. civic',
        hint: { en: 'Education about citizenship.', da: 'التربية على المواطنة.' }, steps: [['civic education = learning to be a good citizen.', '']] },
      { id: 'LD2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'The plane couldn’t ______ because of the bad weather.', opts: ['take off', 'take up', 'take after'], ans: '2. take off.',
        hint: { en: 'A plane leaves the ground.', da: 'الطيارة كتطير.' }, steps: [['take off = leave the ground.', 'take after = look like a parent.']] }
    ] },
    { id: 'LE', head: 'E. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LE1', kind: 'mcq', pts: 0.5, lesson: 'Tenses', q: 'Lucas: Hello, Alex. It’s Lucas. You (call) ______ me twice yesterday.', opts: ['called', 'have called', 'call'], ans: 'called',
        hint: { en: 'yesterday', da: 'yesterday' }, steps: [['yesterday → past simple.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 0.5, lesson: 'Gerund / infinitive', q: 'Alex: I just want (inform) ______ you …', opts: ['to inform', 'informing', 'inform'], ans: 'to inform',
        hint: { en: 'want + ?', da: 'want + ؟' }, steps: [['want + to + verb.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 0.5, lesson: 'Passive', q: '… that your application (must/send) ______ before noon tomorrow.', opts: ['must be sent', 'must send', 'must sent'], ans: 'must be sent',
        hint: { en: 'The application does not send itself: passive.', da: 'الطلب ما كيصيفطش راسو: مبني للمجهول.' }, steps: [['modal + be + V3: must be sent.', '']] },
      { id: 'LE4', kind: 'mcq', pts: 0.5, lesson: 'Tenses', q: 'Lucas: Ok, thanks for reminding me. I (email) ______ it tomorrow morning.', opts: ['will email', 'emailed', 'have emailed'], ans: 'shall / ’m going to / will email',
        hint: { en: 'tomorrow morning', da: 'tomorrow morning' }, steps: [['A decision about the future: will / shall / am going to email.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (4 pts)', rule: 'func', list: 'a. responding to good news · b. responding to bad news · c. giving advice · d. complaining · e. asking for clarification', items: [
      { id: 'LF1', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I’m sorry to hear that you’ve lost your job.”', opts: fn([1, 0, 2, 3, 4]), ans: '1. b (responding to bad news)', hint: { en: 'sorry to hear that', da: 'sorry to hear that' }, steps: [['= responding to bad news.', '']] },
      { id: 'LF2', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“You’ve become manager! Great!”', opts: fn([0, 1, 2, 3, 4]), ans: '2. a (responding to good news)', hint: { en: 'Great!', da: 'Great!' }, steps: [['= responding to good news.', '']] },
      { id: 'LF3', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“I’m sorry to say it. The service here is a bit slow.”', opts: fn([3, 0, 1, 2, 4]), ans: '3. d (complaining)', hint: { en: 'The service is slow.', da: 'The service is slow.' }, steps: [['= complaining.', '']] },
      { id: 'LF4', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Functions', q: '“You’d better look for another solution.”', opts: fn([2, 0, 1, 3, 4]), ans: '4. c (giving advice)', hint: { en: 'You’d better …', da: 'You’d better …' }, steps: [['= giving advice.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nMany people choose to learn English for different reasons. First, …',
        models: ['Many people choose to learn English for different reasons. First, it is an international language used in travel and communication. Second, English helps students find good jobs in the future. Finally, many people learn it because they want to watch movies, listen to songs, and use the Internet easily.',
                 'Many people choose to learn English for different reasons. First, English is the language of international communication, so people use it when they travel abroad. Moreover, English is very important for education because most scientific books and websites are written in English. In addition, learning English gives students better chances to find jobs in Morocco and in other countries. For example, many companies in tourism and business prefer workers who can speak English. Finally, people also learn English for fun; they want to understand movies, songs, and social media without translation.'],
        hint: { en: 'Reasons: travel, studies, jobs, entertainment.', da: 'أسباب: السفر، الدراسة، الخدمة، الترفيه.' },
        steps: [['Keep the start; reason 1 after “First,”.', ''], ['More reasons + an example.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · email', task: 2,
        q: 'TASK 2: (6 pts) Write a response to the following email.\nDear students,\nThe school has created different clubs (a sports club, an environment club, an English club, a music club and a drama club); you are invited to join one of them. Please send me an email informing me about your choice and giving reasons.\nYour English teacher.',
        models: ['Dear teacher,\nThank you for your email. I would like to join the English club. First, I want to improve my speaking and writing because English is very important for my future studies. Also, I think the club will help me to learn new vocabulary and practise with my friends. Moreover, I love English songs and movies, so this club will give me more opportunities to enjoy them without translation. Finally, I believe joining the English club will make me more confident and open to the world.\nBest regards,',
                 'Dear teacher,\nThank you for your email. I would like to join the environment club. First, I care a lot about nature and I want to protect it. Second, the club will give me a chance to learn how to recycle and keep my school clean. Also, I believe it is important to plant trees and save water for the future. Finally, joining the environment club will help me work with my classmates to make our school and city more beautiful.\nBest regards,'],
        hint: { en: 'Choose ONE club and give 3–4 reasons. Polite tone: you write to your teacher.', da: 'ختار نادي واحد وعطي 3–4 ديال الأسباب. بأدب: كتكتب للأستاذ.' },
        steps: [['Dear teacher, + thanks + your choice: I would like to join …', ''], ['Reasons with First, Also, Moreover, Finally.', ''], ['Best regards, (no name).', '']] }
    ] }
  ]
};
})();
