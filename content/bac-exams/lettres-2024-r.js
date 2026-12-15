/* Bac English · Human Sciences · 2024 · Rattrapage. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['Complaining', 'Making a request', 'Asking for advice', 'Agreeing', 'Accepting an apology'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
window.EXAMS['lettres-2024-r'] = {
  track: 'lettres', year: 2024, session: 'Rattrapage',
  title: 'Diyaa, a Syrian Shoemaker in Casablanca',
  text: [
    { p: 1, t: 'Making shoes is a craft handed down from father to son in Syria. Diyaa and his family had been making shoes for decades before the war obliged them to leave their home in Damascus. Now, _they_ are settled in Morocco and Diyaa is a successful business model.' },
    { p: 2, t: 'When he arrived in Morocco, Diyaa settled with his family on the outskirts of Casablanca, but he started his shoe-making workshop in a small street of the city. He started from nothing, working long hours to make sandals and shoes. "At the beginning, I worked for 18 to 20 hours a day and lived 20 km away from Casablanca. Each day, I had a two-hour ride to get to work,” he says.' },
    { p: 3, t: 'Gradually, Diyaa’s hard work gave good results. His determination to succeed allowed him to have more customers and orders. With the help of a grant from the refugee organization UNHCR, he bought his first sewing machine and other shoe-making tools. “In the beginning, I worked alone. Then I received the first sewing machine as part of a UNHCR support for refugees. It was a real motivation for me. Today, I employ four Moroccan workers. Moroccans have always inspired confidence in me. As an employer, I feel reassured working hand in hand with them,” he says.' },
    { p: 4, t: 'In recognition of his efforts and contribution to his host country, Diyaa was awarded a prize by the Moroccan association MASPSE. “The prize was a surprise for me. I never thought my hard work and perseverance would be recognized in a foreign country. I came here with empty pockets,” he said. “Thanks to my work, my family and I are able to progress. Whenever I had difficulties, my wife would tell me to never give up, to go forward and to get up every time I fell down,” he continued.' },
    { p: 5, t: 'Diyaa not only employs young Moroccans from a poor neighborhood, but he also helped other Syrians to open their own shoe-making workshop nearby. He has also opened a second shop in Casablanca. He’s really a model by his entrepreneurial spirit. Previously, Diyaa had no car. With a small income, he could afford little. Today, he finds Morocco comfortable. He can provide for his family and is renting an apartment closer to his work.' },
    { p: 6, t: 'In recent years, thousands of refugees have not only found safety in Morocco, but also a space where they can manifest their creativity and entrepreneurial skills. “People _here_ do not consider us as refugees but as citizens,” says Diyaa. “In Morocco, I have never felt like a foreigner.”' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'A1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Making shoes is a modern industry in Syria.', tf: false, ev: [1, 'Making shoes is a craft handed down from father to son in Syria.'],
        opts: ['Making shoes is a craft handed down from father to son in Syria.', 'Diyaa and his family had been making shoes for decades.', 'Now, they are settled in Morocco and Diyaa is a successful business model.'],
        ans: 'False. Making shoes is a traditional craft, not a modern industry.',
        hint: { en: 'modern ≠ handed down from father to son.', da: 'modern ≠ متوارث من الأب للولد.' }, steps: [['A craft handed down from father to son = traditional, not modern.', ''], ['False.', '']] },
      { id: 'A2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Diyaa started his shoe-making workshop in a big street in Casablanca.', tf: false, ev: [2, 'he started his shoe-making workshop in a small street of the city.'],
        opts: ['He started his shoe-making workshop in a small street of the city.', 'Diyaa settled with his family on the outskirts of Casablanca.', 'He has also opened a second shop in Casablanca.'],
        ans: 'False. He started his workshop in a small street in Casablanca.',
        hint: { en: 'big or small? Paragraph 2.', da: 'كبير ولا صغير؟ الفقرة 2.' }, steps: [['“in a small street of the city”', ''], ['False.', '']] },
      { id: 'A3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'When Diyaa arrived in Morocco, he had no money with him.', tf: true, ev: [4, 'I came here with empty pockets,'],
        opts: ['I came here with empty pockets.', 'He started from nothing, working long hours to make sandals and shoes.', 'With a small income, he could afford little.'],
        ans: 'True. \u201cI came here with empty pockets.\u201d',
        hint: { en: '“no money” = an expression with “pockets”.', da: '“no money” = تعبير فيه “pockets”.' }, steps: [['“I came here with empty pockets” = with no money.', ''], ['True.', '']] }
    ] },
    { id: 'B', head: 'B. CHOOSE THE RIGHT ANSWER. (2 pts)', rule: 'main', items: [
      { id: 'B1', key: 'c', kind: 'mcq', pts: 1, paper: true, lesson: 'Comprehension questions', q: 'Diyaa and his family settled in Morocco because…', ev: [1, 'before the war obliged them to leave their home in Damascus.'],
        opts: ['they were obliged to leave their country.', 'they wanted to have a business in Morocco.', 'Diyaa wanted his children to study in Morocco.'], ans: '1. c. they were obliged to leave their country.',
        hint: { en: 'Why did they leave Syria?', da: 'علاش خرجو من سوريا؟' }, steps: [['“the war obliged them to leave their home in Damascus.”', '']] },
      { id: 'B2', key: 'b', kind: 'mcq', pts: 1, paper: true, lesson: 'Comprehension questions', q: 'The grant which Diyaa received from UNHCR helped him to…', ev: [3, 'he bought his first sewing machine and other shoe-making tools.'],
        opts: ['buy necessary equipment for his workshop.', 'start his own shoe-making workshop.', 'open a second workshop in Casablanca.'], ans: '2. b. buy necessary equipment for his workshop.',
        hint: { en: 'Find “grant” in paragraph 3.', da: 'قلب على “grant” فالفقرة 3.' }, steps: [['“With the help of a grant … he bought his first sewing machine and other shoe-making tools.”', 'machine + tools = equipment. He had already started his workshop.']] }
    ] },
    { id: 'C', head: 'C. ANSWER THE FOLLOWING QUESTIONS. (2 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How long did it take Diyaa to get to work when he first started his workshop?', ev: [2, 'Each day, I had a two-hour ride to get to work,'],
        opts: ['It took him two hours.', 'It took him 20 minutes.', 'It took him 18 hours.'], ans: '1. It took him two hours.',
        hint: { en: '“How long … to get to work” = the ride.', da: '“How long … to get to work” = مدة الطريق.' }, steps: [['“a two-hour ride to get to work”', '18–20 hours is his working time; 20 km is the distance.']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did Diyaa help other Syrians in Morocco?', ev: [5, 'he also helped other Syrians to open their own shoe-making workshop nearby.'],
        opts: ['He helped them open their own shoe-making workshop.', 'He gave them a sewing machine from UNHCR.', 'He found them apartments near Casablanca.'], ans: '2. He helped them open their own shoe-making workshop.',
        hint: { en: 'Find “other Syrians” in paragraph 5.', da: 'قلب على “other Syrians” فالفقرة 5.' }, steps: [['“helped other Syrians to open their own shoe-making workshop nearby.”', '']] }
    ] },
    { id: 'D', head: 'D. COMPLETE THE SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Diyaa was given a prize by a Moroccan association thanks to …', ev: [4, 'In recognition of his efforts and contribution to his host country'],
        opts: ['his efforts and contribution to his host country.', 'his wife’s help and his children’s studies.', 'the sewing machine he got from UNHCR.'], ans: '1. ... his efforts and contribution to his host country.',
        hint: { en: '“In recognition of …” gives the reason.', da: '“In recognition of …” كتعطي السبب.' }, steps: [['“In recognition of his efforts and contribution to his host country, Diyaa was awarded a prize”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'At the beginning of his work in Morocco, Diyaa couldn’t have a car because …', ev: [5, 'With a small income, he could afford little.'],
        opts: ['he had a small income.', 'he lived too close to his work.', 'he didn’t have a driving licence.'], ans: '2. ... he had a small income.',
        hint: { en: '“Previously, Diyaa had no car.” What comes next?', da: '“Previously, Diyaa had no car.” شنو جا من بعد؟' }, steps: [['“With a small income, he could afford little.”', 'could afford little = could not buy much.']] }
    ] },
    { id: 'E', head: 'E. PICK OUT FROM THE TEXT SENTENCES OR PHRASES WHICH SHOW THAT (2 pts)', rule: 'pick', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'Diyaa trusts his Moroccan workers. (paragraph 3)', ev: [3, 'Moroccans have always inspired confidence in me.'],
        opts: ['“Moroccans have always inspired confidence in me.”', '“Today, I employ four Moroccan workers.”', '“It was a real motivation for me.”'], ans: '1. "Moroccans have always inspired confidence in me."',
        hint: { en: 'trust = confidence.', da: 'trust = confidence.' }, steps: [['“Moroccans have always inspired confidence in me.”', 'Employing them does not show trust; confidence does.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'Diyaa is satisfied with his life in Morocco. (paragraph 5)', ev: [5, 'Today, he finds Morocco comfortable.'],
        opts: ['“Today, he finds Morocco comfortable.”', '“Previously, Diyaa had no car.”', '“He has also opened a second shop.”'], ans: '2. "Today, he finds Morocco comfortable."',
        hint: { en: 'satisfied = finds it comfortable.', da: 'satisfied = مرتاح.' }, steps: [['“Today, he finds Morocco comfortable.”', '']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'clients (paragraph 3)', ev: [3, 'customers'], opts: ['customers', 'orders', 'workers', 'tools'], ans: '1. customers',
        hint: { en: 'more … and orders', da: 'more … and orders' }, steps: [['clients = customers.', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'show (paragraph 6)', ev: [6, 'manifest'], opts: ['manifest', 'found', 'consider', 'felt'], ans: '2.   manifest',
        hint: { en: 'a space where they can … their creativity', da: 'a space where they can … their creativity' }, steps: [['manifest = show.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'they (paragraph 1)', ev: [1, 'Now, _they_ are settled in Morocco'], opts: ['Diyaa and his family', 'shoes', 'Moroccan workers'], ans: '1. Diyaa and his family',
        hint: { en: 'Who left Damascus?', da: 'شكون اللي خرج من دمشق؟' }, steps: [['“Diyaa and his family … Now, they are settled in Morocco”', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'here (paragraph 6)', ev: [6, 'People _here_ do not consider us'], opts: ['Morocco', 'Syria', 'Damascus'], ans: '2. Morocco',
        hint: { en: 'Where is Diyaa now?', da: 'فين كاين Diyaa دابا؟' }, steps: [['here = Morocco (“In Morocco, I have never felt like a foreigner”).', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'I ______ this app when I was looking for apps to use in learning English.', opts: ['came across', 'came up', 'came into'], ans: '1. came across',
        hint: { en: 'Find by chance.', da: 'لقا بالصدفة.' }, steps: [['come across = find by chance.', '']] },
      { id: 'LA2', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Modals', q: 'Teenagers ______ play electronic games too much; they need some time to relax and read.', opts: ['shouldn’t', 'couldn’t', 'can’t'], ans: '2. shouldn\'t',
        hint: { en: 'Advice: it is not a good idea.', da: 'نصيحة: ماشي فكرة مزيانة.' }, steps: [['shouldn’t = negative advice.', '']] }
    ] },
    { id: 'LB', head: 'B. GIVE THE CORRECT FORM OF THE WORDS IN BRACKETS. (1 pt)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'The internet provides young people with (attract) ______ employment opportunities.', opts: ['attractive', 'attraction', 'attract', 'attractively'], ans: '1.  attractive',
        hint: { en: '______ employment opportunities: adjective.', da: '______ employment opportunities: صفة.' }, steps: [['attract → attractive.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'I can’t participate in this competition because I don’t have (member) ______ in the club organizing it.', opts: ['membership', 'member', 'members', 'membered'], ans: '2.  membership',
        hint: { en: 'have + noun (the state of being a member).', da: 'have + اسم (العضوية).' }, steps: [['member → membership (-ship).', '']] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'damage - infrastructure - protection - skills - reaction', items: [
      { id: 'LC1', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Child ______ should be a priority for all world countries. Providing food, health care and good education is necessary for every child to grow.', opts: ['protection', 'damage', 'infrastructure', 'skills', 'reaction'], ans: '1.  protection',
        hint: { en: 'Child ______: keeping children safe.', da: 'Child ______: حماية الأطفال.' }, steps: [['child protection.', '']] },
      { id: 'LC2', po: [0, 2, 1, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'The local people are doing great work to protect forests from the ______ caused by pollution.', opts: ['damage', 'protection', 'infrastructure', 'skills', 'reaction'], ans: '2.  damage',
        hint: { en: 'the ______ caused by pollution.', da: 'the ______ caused by pollution.' }, steps: [['damage caused by …', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (3 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'I promise (organize) ______ a party for all my friends when I finish the exam.', opts: ['to organize', 'organizing', 'organized'], ans: '1. to organize',
        hint: { en: 'promise + ?', da: 'promise + ؟' }, steps: [['promise + to + verb.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Wassim and I are in the same class. We (meet) ______ each other before we started school.', opts: ['had met', 'have met', 'meet'], ans: '2.  had met',
        hint: { en: 'Before another past action (started).', da: 'قبل حدث آخر فالماضي (started).' }, steps: [['earlier past → past perfect.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'Because students have a lot of exams, they should stop (play) ______ games.', opts: ['playing', 'to play', 'play'], ans: '3.  playing',
        hint: { en: 'stop + -ing = no longer do it.', da: 'stop + -ing = يبطلو اللعب.' }, steps: [['stop playing = no longer play.', 'stop to play = stop in order to play (another meaning).']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“You should use artificial intelligence in your projects,” said the teacher.\nThe teacher advised her students …',
        opts: ['The teacher advised her students to use artificial intelligence in their projects.', 'The teacher advised her students to use artificial intelligence in your projects.', 'The teacher advised her students using artificial intelligence in their projects.'], ans: 'The teacher advised her students to use artificial intelligence in their projects.',
        hint: { en: 'advise + students + to; your → their.', da: 'advise + students + to؛ your ← their.' }, steps: [['advised her students to use … in their projects.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Our association conducted a survey about the needs of young people.\nA survey …',
        opts: ['A survey was conducted by our association about the needs of young people.', 'A survey conducted by our association about the needs of young people.', 'A survey has conducting by our association about the needs of young people.'], ans: 'A survey was conducted by our association about the needs of young people.',
        hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['conducted → was conducted by our association.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'Bob is not free. He will not come to the party.\nIf Bob were free, …',
        opts: ['If Bob were free, he would come to the party.', 'If Bob were free, he will come to the party.', 'If Bob were free, he wouldn’t come to the party.'], ans: 'If Bob were free, he would come to the party.',
        hint: { en: '2nd conditional: would + verb.', da: '2nd conditional: would + فعل.' }, steps: [['If + were → would + verb; opposite of the fact.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION TO ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. Complaining · b. Making a request · c. Asking for advice · d. Agreeing · e. Accepting an apology', items: [
      { id: 'LF1', key: 'e', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“It’s perfectly alright. I know you didn’t do it on purpose.”', opts: fn([4, 0, 1, 2, 3]), ans: '1.  e (Accepting an apology)', hint: { en: 'It’s alright … not on purpose', da: 'It’s alright … not on purpose' }, steps: [['= accepting an apology.', '']] },
      { id: 'LF2', key: 'b', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Could you please show me the way to the train station?”', opts: fn([1, 0, 2, 3, 4]), ans: '2.   b (Making a request)', hint: { en: 'Could you please …?', da: 'Could you please …?' }, steps: [['= making a request.', '']] },
      { id: 'LF3', key: 'c', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Should I contact the boss about this problem?”', opts: fn([2, 0, 1, 3, 4]), ans: '3.   c (Asking for advice)', hint: { en: 'Should I …?', da: 'Should I …?' }, steps: [['= asking for advice.', '']] },
      { id: 'LF4', key: 'a', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“We’re working and I think you’re being too noisy!”', opts: fn([0, 1, 2, 3, 4]), ans: '4.  a (Complaining)', hint: { en: 'too noisy', da: 'too noisy' }, steps: [['= complaining.', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Bader: The development of smartphones will make a huge difference in our shopping habits.\nYou: (Respond) ______', opts: ['Yes, I agree. Shopping will be much easier.', 'Sorry, I didn’t do it on purpose.', 'Could you lend me your smartphone?'],
        ans: 'You: “Yes, I agree. Shopping will be much easier.”)', hint: { en: 'An opinion → agree / disagree.', da: 'رأي ← وافق / ارفض.' }, steps: [['Yes, I agree. …', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Sam: You didn’t come to my graduation ceremony.\nYou: (Respond) ______', opts: ['I’m sorry. I had an emergency that day.', 'Congratulations on your graduation!', 'Yes, I’d love to come with you.'],
        ans: 'You: “I’m sorry. I had an emergency that day.”)', hint: { en: 'Sam is upset → apologise + give a reason.', da: 'Sam زعفان ← اعتذر + عطي السبب.' }, steps: [['I’m sorry. + reason.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Choose a job and complete the following paragraph about the qualities and skills you need to be successful in that job.\nTo be a successful … you should have many qualities and skills. First, …',
        models: ['To be a successful nurse, you should have many qualities and skills. First, you need to be kind and patient because you work with sick and injured people. You must also be responsible and organized to follow the doctor’s instructions and take care of patients properly. Good communication skills are also important to talk to patients and their families. In addition, you should be able to work under pressure and stay calm in emergencies. A successful nurse is always ready to help and never gives up easily.',
                 'To be a successful teacher, you should have many qualities and skills. First, you need to be patient and understanding because students learn at different speeds. A good teacher should also be well-organized and prepared for every lesson. Communication skills are very important to explain ideas clearly and interact with students. You must also be creative to make learning fun and interesting. In addition, a teacher should be responsible and a good listener. Most importantly, you should love teaching and care about your students’ progress. All these qualities help a teacher become successful and respected.'],
        hint: { en: 'Name a job, then 3–4 qualities, each with why (because …).', da: 'سمي خدمة، و 3–4 ديال الصفات مع علاش (because …).' },
        steps: [['Fill the job; First, you need to be … because …', ''], ['More qualities with also, In addition, Most importantly.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Today, many young people want to become influencers on social media.\nWrite a short article to be published in your school magazine about the reasons why young people want to become influencers.',
        models: ['Why Do Young People Want to Become Influencers?\nIn today’s digital world, many young people dream of becoming social media influencers. This trend is growing fast as more platforms like TikTok, Instagram, and YouTube become part of daily life. But what are the reasons behind this strong desire?\nOne of the main reasons is popularity. Many teenagers and young adults want to be famous and admired by others. Social media gives them the chance to reach thousands, even millions, of followers. Another reason is money. Successful influencers can earn a good income by promoting products, working with brands, or getting sponsorships. In addition, being an influencer looks fun and creative. They travel, try new products, meet celebrities, and share exciting parts of their lives. Finally, some young people enjoy using their voice to inspire or educate others on topics like health, beauty, or social issues.\nTo sum up, becoming an influencer is attractive to many young people because it brings fame, income, and fun experiences. While it may seem easy, it actually requires creativity, effort, and responsibility. Social media is changing the way young people see their future careers.'],
        hint: { en: 'Reasons: fame, money, fun and creativity, inspiring others.', da: 'الأسباب: الشهرة، الفلوس، المتعة والإبداع، إلهام الناس.' },
        steps: [['Title + introduction with a question.', ''], ['One of the main reasons … / Another reason … / In addition … / Finally …', ''], ['To sum up, …', '']] }
    ] }
  ]
};
})();
