/* Bac English · Human Sciences · 2025 · Normale. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['Apologizing', 'Complaining', 'Giving advice', 'Making a request', 'Asking for opinion'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
window.EXAMS['hum-2025-n'] = {
  track: 'hum', year: 2025, session: 'Normale',
  title: 'Volunteering with the High Atlas Foundation',
  text: [
    { p: 0, t: 'The High Atlas Foundation (HAF) along with other local cooperatives such as Mogador Cooperative and Mejji Association continue promoting economic growth and sustainable agricultural development in Morocco, with the support of volunteers such as Bill Nichol.' },
    { p: 1, t: 'Bill served as a volunteer to the High Atlas Foundation (HAF) for two weeks in January 2020. His primary duty was technical, rather than agricultural. Bill’s mission was to help the farmers of tree nurseries in Morocco to enhance their tree planting project, which was financed by Ecosia, a German organization that finances reforestation around the world. The project, which is implemented by HAF, aims at planting 150.000 seeds of almond, carob, olive, and walnut trees at the nurseries of the High Atlas region. Farmers needed help on how to manage the finances of their planting project.' },
    { p: 2, t: 'Bill’s volunteering period in the High Atlas region was at the right time as it was during the planting season in the area. Farmers wanted to know the expected financial gains from their tree plantings. One benefit of Bill’s visit to the farmers is that he shared with _them_ his financial and business skills. The trainings he organized helped the farmers share their specialized skills with each other. Similarly, Bill offered guidance to the farmers about how to maximize their financial gains from the nurseries.' },
    { p: 3, t: 'During his work in Morocco, Bill spent another two weeks in Essaouira helping two other cooperatives: Mogador and Mejji. With his support, _they_ developed a strategy to boost their web presence. The strategy aims to improve these cooperatives’ online stores. This will allow them to sell more of their Argan products on the internet, which will increase their income. Bill and another local volunteer, Anass, also contributed to building the skills of the technical staff who will update and maintain the websites for the two cooperatives.' },
    { p: 4, t: 'Anass visited the cooperatives and collected information about their products. He asked the members about how they want to show their products online, who will buy the products, and the prices they are considering. This information helped Anass design the online platform better. He suggested to the associations to include their food certificates in the product packages. This will improve their product’s value and increase its price and sales.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'A1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'HAF provided the financial support needed for planting 150.000 tree seeds.', tf: false, ev: [1, 'which was financed by Ecosia'],
        opts: ['Their tree planting project was financed by Ecosia, a German organization that finances reforestation around the world.', 'The project, which is implemented by HAF, aims at planting 150.000 seeds.', 'Farmers needed help on how to manage the finances of their planting project.'],
        ans: 'False – The tree planting initiative was funded by Ecosia, not HAF. (Paragraph 1)',
        hint: { en: 'Who financed it? HAF only implements it.', da: 'شكون موّل؟ HAF غير كتنفذ.' },
        steps: [['“which was financed by Ecosia”', 'HAF implements the project; Ecosia pays for it.'], ['False.', '']] },
      { id: 'A2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'One of Bill’s roles in Morocco was to help farmers make more money from their projects.', tf: true, ev: [2, 'Bill offered guidance to the farmers about how to maximize their financial gains from the nurseries.'],
        opts: ['Bill offered guidance to the farmers about how to maximize their financial gains from the nurseries.', 'Bill’s volunteering period was at the right time as it was during the planting season.', 'His primary duty was technical, rather than agricultural.'],
        ans: 'True – Bill helped farmers increase their financial returns. (Paragraph 2)',
        hint: { en: 'make more money = maximize their financial gains.', da: 'make more money = maximize their financial gains.' }, steps: [['“how to maximize their financial gains”', ''], ['True.', '']] },
      { id: 'A3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Bill and Anass worked together to develop the digital skills of the technicians of Mogador and Mejji.', tf: true, ev: [3, 'Bill and another local volunteer, Anass, also contributed to building the skills of the technical staff who will update and maintain the websites'],
        opts: ['Bill and Anass contributed to building the skills of the technical staff who will update and maintain the websites.', 'Anass visited the cooperatives and collected information about their products.', 'With his support, they developed a strategy to boost their web presence.'],
        ans: 'True – Bill and Anass trained technical staff on how to manage websites. (Paragraph 3)',
        hint: { en: 'Last sentence of paragraph 3.', da: 'آخر جملة فالفقرة 3.' }, steps: [['“building the skills of the technical staff who will update and maintain the websites”', 'websites = digital skills.'], ['True.', '']] }
    ] },
    { id: 'B', head: 'B. ANSWER THESE QUESTIONS. (4 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How long was Bill’s total volunteering period in Morocco?', ev: [3, 'Bill spent another two weeks in Essaouira'],
        opts: ['Four weeks (two in High Atlas and two in Essaouira)', 'Two weeks in the High Atlas region only', 'One month and a half in Essaouira'], ans: 'Four weeks (Two in High Atlas and two in Essaouira)',
        hint: { en: '“total”: add the two periods (paragraphs 1 and 3).', da: '“total”: جمع جوج ديال المدات (الفقرة 1 و 3).' },
        steps: [['Paragraph 1: “for two weeks”. Paragraph 3: “another two weeks in Essaouira”.', '“another” = add it.'], ['2 + 2 = four weeks.', '']] },
      { id: 'B2', kind: 'pick2', pts: 1, lesson: 'Comprehension questions', q: 'List two ways Mejji and Mogador cooperatives benefited from their web presence.', ev: [3, 'This will allow them to sell more of their Argan products on the internet, which will increase their income.'],
        opts: ['Sell more products online', 'Increase their income', 'Plant more argan trees', 'Get money from Ecosia'], ans: 'a. Sell more products online / b. Increase their income',
        hint: { en: 'Find “This will allow them …” in paragraph 3.', da: 'قلب على “This will allow them …” فالفقرة 3.' }, steps: [['“sell more of their Argan products on the internet, which will increase their income.”', '']] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What’s the role of the technical staff in Mejji and Mogador associations?', ev: [3, 'who will update and maintain the websites for the two cooperatives.'],
        opts: ['To update and manage the websites of the cooperatives', 'To plant almond and olive trees in the nurseries', 'To set the prices of the argan products'], ans: 'To update and manage the websites of the cooperatives',
        hint: { en: '“the technical staff who will …”', da: '“the technical staff who will …”' }, steps: [['“update and maintain the websites”', '']] },
      { id: 'B4', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did the information Anass obtained from the associations help him?', ev: [4, 'This information helped Anass design the online platform better.'],
        opts: ['It helped him improve the design of the online platforms', 'It helped him find new target customers in Germany', 'It helped him get food certificates from the state'], ans: 'It helped him improve the design of the online platforms',
        hint: { en: '“This information helped Anass …”', da: '“This information helped Anass …”' }, steps: [['“design the online platform better.”', '']] }
    ] },
    { id: 'C', head: 'C. COMPLETE THE FOLLOWING SENTENCES WITH INFORMATION FROM THE TEXT. (3 pts)', rule: 'comp', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'The farmers were able to share their expertise with each other thanks to …', ev: [2, 'The trainings he organized helped the farmers share their specialized skills with each other.'],
        opts: ['the trainings Bill organized', 'the money Ecosia gave them', 'the websites Anass designed'], ans: 'the trainings Bill organized',
        flag: 'Corrected: the book answers “their skills and experiences”, which completes a reworded question; the original paper asks “thanks to …”, so the answer is the trainings Bill organized.',
        hint: { en: 'expertise = specialized skills. Find “share … with each other”.', da: 'expertise = specialized skills.' }, steps: [['“The trainings he organized helped the farmers share their specialized skills with each other.”', '']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Bill’s volunteering came at the right time in the High Atlas because …', ev: [2, 'it was during the planting season in the area.'],
        opts: ['it was during the planting season in the area', 'it was during the long summer holidays in July', 'it was just before the argan harvest in Essaouira'], ans: 'it coincided perfectly with the planting season',
        hint: { en: '“at the right time as …”', da: '“at the right time as …”' }, steps: [['as = because: “it was during the planting season”.', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'One of Anass’s recommendations to the associations is …', ev: [4, 'He suggested to the associations to include their food certificates in the product packages.'],
        opts: ['to include their food certificates in the product packages', 'to plant 150.000 seeds of argan trees next year', 'to lower the prices of all their argan products'], ans: 'adding food certificates to the product packaging',
        hint: { en: 'recommendation = suggestion. Find “suggested”.', da: 'recommendation = suggestion.' }, steps: [['“He suggested to the associations to include their food certificates in the product packages.”', '']] }
    ] },
    { id: 'D', head: 'D. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'improve (paragraph 1)', ev: [1, 'enhance'], opts: ['enhance', 'finance', 'manage', 'implement'], ans: 'enhance',
        hint: { en: '… their tree planting project', da: '… their tree planting project' }, steps: [['“to enhance their tree planting project”', 'enhance = improve.']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'assistance (paragraph 2)', ev: [2, 'guidance'], opts: ['guidance', 'benefit', 'season', 'skills'], ans: 'guidance',
        flag: 'Corrected: the book answers “support”, which is not in paragraph 2; in the original paper the word in paragraph 2 is “guidance” (“Bill offered guidance to the farmers”).',
        hint: { en: 'Bill offered ______ to the farmers.', da: 'Bill offered ______ to the farmers.' }, steps: [['guidance = assistance, help.', '']] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'them (paragraph 2)', ev: [2, 'he shared with _them_'], opts: ['farmers', 'trainings', 'nurseries'], ans: 'farmers',
        hint: { en: 'Who received his skills?', da: 'شكون اللي خدا المهارات ديالو؟' }, steps: [['“Bill’s visit to the farmers … he shared with them”', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'they (paragraph 3)', ev: [3, 'With his support, _they_ developed'], opts: ['Mogador and Mejji cooperatives', 'the farmers in the High Atlas', 'the technical staff'], ans: '2.   Mogador and Mejjî cooperatives',
        hint: { en: 'Who did Bill help in Essaouira?', da: 'شكون عاون Bill ف Essaouira؟' }, steps: [['“helping two other cooperatives: Mogador and Mejji. With his support, they …”', '']] }
    ] },
    { id: 'F', head: 'F. CHOOSE THE BEST ANSWER. (1 pt)', rule: 'main', items: [
      { id: 'F1', key: 'a', kind: 'mcq', pts: 1, paper: true, lesson: 'Writer’s purpose', q: 'The main purpose of the writer is to:',
        opts: ['inform the reader about how Bill helps farmers in Morocco.', 'explain how farmers grow plants in the Atlas region.', 'tell about how Ecosia helps local cooperatives grow plants.'],
        ans: 'The best answer is:            a. inform the reader about how Bill helps farmers in Morocco.',
        hint: { en: 'Who is in every paragraph?', da: 'شكون كاين فكل فقرة؟' }, steps: [['Bill’s volunteering is the topic of the whole text.', 'Ecosia is named once; planting techniques are not explained.']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. PUT THE WORDS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'wf', items: [
      { id: 'LA1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'We should work together to improve the (safe) ______ and security of people in our football stadiums …', opts: ['safety', 'safe', 'safely', 'saving'], ans: '1.  safety',
        hint: { en: 'the + noun + and security.', da: 'the + اسم + and security.' }, steps: [['safe → safety.', '“and security” is a noun too.']] },
      { id: 'LA2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: '… and create more (enjoy) ______ moments for the audience.', opts: ['enjoyable', 'enjoy', 'enjoyment', 'enjoyably'], ans: '2. enjoyable',
        hint: { en: 'more + adjective + moments.', da: 'more + صفة + moments.' }, steps: [['enjoy → enjoyable (-able).', '']] }
    ] },
    { id: 'LB', head: 'B. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'environmental – equity – emigrating – contribution – preserving', items: [
      { id: 'LB1', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'In the last few years, ______ organizations have spent a lot of money on projects …', opts: ['environmental', 'equity', 'emigrating', 'contribution', 'preserving'], ans: '1.  environmental',
        hint: { en: 'An adjective before “organizations”; the topic is animals.', da: 'صفة قبل “organizations”؛ الموضوع هو الحيوانات.' }, steps: [['environmental organizations.', '']] },
      { id: 'LB2', po: [4, 2, 1, 3, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: '… projects which aim at ______ endangered animals worldwide.', opts: ['preserving', 'emigrating', 'equity', 'contribution', 'environmental'], ans: '2. preserving',
        hint: { en: 'aim at + -ing: protect animals.', da: 'aim at + -ing: حماية الحيوانات.' }, steps: [['aim at + -ing; preserve = protect.', '']] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE BLANKS WITH THE CORRECT WORDS FROM THE LISTS. (3 pts)', rule: 'rel', items: [
      { id: 'LC1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'The company ______ produces electric cars is expanding globally.', opts: ['which', 'where', 'whose'], ans: '1.  which',
        hint: { en: 'A thing + a verb.', da: 'حاجة + فعل.' }, steps: [['thing as subject → which.', '']] },
      { id: 'LC2', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Modals', q: '“Sir, ______ you like to have a drink?”', opts: ['would', 'can', 'will'], ans: '2. would',
        hint: { en: 'A polite offer: ______ you like …?', da: 'عرض مؤدب: ______ you like …?' }, steps: [['Would you like …? = a polite offer.', '']] },
      { id: 'LC3', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'The idea of ______ this club is really exciting.', opts: ['joining', 'to join', 'join'], ans: '3. joining',
        hint: { en: 'of + ?', da: 'of + ؟' }, steps: [['preposition + -ing.', '']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES AS INDICATED. (4 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“We will create more green spaces in the city,” said the president.\nThe president said that …',
        opts: ['The president said that they would create more green spaces in the city.', 'The president said that we will create more green spaces in the city.', 'The president said that they would created more green spaces in the city.'],
        ans: 'The president said that they would create more green spaces in the city.', hint: { en: 'we → they; will → would.', da: 'we ← they؛ will ← would.' }, steps: [['Backshift + pronoun change.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Businesses have invested millions of dollars in clean energies.\nMillions of dollars …',
        opts: ['Millions of dollars have been invested in clean energies.', 'Millions of dollars have invested in clean energies.', 'Millions of dollars has been investing in clean energies.'],
        ans: 'Millions of dollars have been invested in clean energies.', hint: { en: 'have been + V3.', da: 'have been + V3.' }, steps: [['present perfect passive.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'Many students didn’t attend the event. Consequently, we cancelled the activities.\nBecause …',
        opts: ['Because many students didn’t attend the event, we cancelled the activities.', 'Because we cancelled the activities, many students didn’t attend.', 'Because many students didn’t attend the event, so we cancelled them.'],
        ans: 'Because many students didn’t attend the event, we cancelled the activities.', hint: { en: 'Because + the cause (before “Consequently”).', da: 'Because + السبب (قبل “Consequently”).' }, steps: [['Cause → Because; drop Consequently.', 'Never because … so.']] },
      { id: 'LD4', kind: 'mcq', pts: 1, lesson: 'Wishes', q: 'Unfortunately, I didn’t go on the school trip with my friends.\nI wish …',
        opts: ['I wish I had gone on the school trip with my friends.', 'I wish I went on the school trip with my friends.', 'I wish I didn’t go on the school trip with my friends.'],
        ans: 'I wish I had gone on the school trip with my friends.', hint: { en: 'Past regret → wish + had + V3.', da: 'ندم على الماضي ← wish + had + V3.' }, steps: [['didn’t go → had gone.', '']] }
    ] },
    { id: 'LE', head: 'E. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. Apologizing · b. Complaining · c. Giving advice · d. Making a request · e. Asking for opinion', items: [
      { id: 'LE1', key: 'c', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“You should revise your writing before handing it in to your teacher.”', opts: fn([2, 0, 1, 3, 4]), ans: '1-c (Giving advice)', hint: { en: 'You should …', da: 'You should …' }, steps: [['= giving advice.', '']] },
      { id: 'LE2', key: 'd', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Do you mind if I use your notebook for a while?”', opts: fn([3, 0, 1, 2, 4]), ans: '2-d (Making a request)', hint: { en: 'Do you mind if I …?', da: 'Do you mind if I …?' }, steps: [['= making a request.', '']] },
      { id: 'LE3', key: 'b', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I hate to say this, but you need to mute your mobile.”', opts: fn([1, 0, 2, 3, 4]), ans: '3-b (Complaining)', hint: { en: 'I hate to say this, but …', da: 'I hate to say this, but …' }, steps: [['= complaining.', '']] },
      { id: 'LE4', key: 'a', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I’m sorry I couldn’t call you yesterday. I was at work.”', opts: fn([0, 1, 2, 3, 4]), ans: '4-a (Apologizing)', hint: { en: 'I’m sorry I couldn’t …', da: 'I’m sorry I couldn’t …' }, steps: [['= apologizing.', '']] }
    ] },
    { id: 'LF', head: 'F. COMPLETE THE FOLLOWING EXCHANGES APPROPRIATELY. (2 pts)', rule: 'func2', items: [
      { id: 'LF1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Bader: My son has just graduated from the medical school!\nLee: (Responds) ______', opts: ['Congratulations! That’s amazing news.', 'Oh no! I’m so sorry to hear that.', 'Never mind. It’s not your fault.'], ans: 'Lee: Congratulations! That’s amazing news.',
        hint: { en: 'Good news → congratulate.', da: 'خبر مزيان ← هني.' }, steps: [['Congratulations! / That’s great news!', '']] },
      { id: 'LF2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Hanane: What do you think of online shopping?\nMeriem: (Responds) ______', opts: ['I think it’s very convenient, but it has some risks.', 'Yes, please. I’d love to come shopping with you.', 'Sorry, I can’t lend you any money for shopping.'], ans: 'Meriem: I think it’s very convenient, but it has some risks.',
        hint: { en: 'Asked for an opinion → give one.', da: 'سولوك على رأيك ← عطيه.' }, steps: [['I think … / In my opinion …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nSpending time offline away from phones and screens has many benefits. First, …',
        models: ['Spending time offline away from phones and screens has many benefits. First, it helps us focus more on the real world and enjoy quality time with family and friends. Without screens, we can talk, laugh, and share moments without distractions. It also improves our mental health by reducing stress, anxiety, and eye strain. Moreover, being offline gives us a chance to read, play sports, or explore hobbies we often ignore. It increases our productivity and creativity. In short, disconnecting from devices helps us reconnect with ourselves and the people around us.',
                 'Spending time offline away from phones and screens has many benefits. First, when we are not using devices, we can go for walks, hike in the mountains, or simply enjoy the fresh air outside. It also improves our sleep because the light from screens can affect our ability to rest. Another benefit is that it gives us time to reflect, think deeply, and set personal goals. We become more aware of our thoughts and feelings. In addition, being offline helps us avoid negative content and online arguments that can affect our mood. Overall, taking a break from screens creates peace of mind and balance in life.'],
        hint: { en: 'Benefits: family time, mental health, sleep, hobbies, less stress.', da: 'الفوائد: وقت مع العائلة، الصحة النفسية، النعاس، الهوايات، ضغط أقل.' },
        steps: [['Keep the start; benefit 1 after “First,”.', ''], ['More benefits with also, Moreover, In addition; conclude with In short / Overall.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · informal email', task: 2,
        q: 'TASK 2: (6 pts) Dear Jannah, I want to start a YouTube channel to connect with teenagers. However, I don’t know what I should talk about in my channel. Can you please help me? What content do you think I should share with teenagers? What topics are interesting for them? — Aniss\nWrite an e-mail to Aniss in which you suggest the topics or content he should share in his channel. Explain why your suggestions are important.',
        models: ['Dear Aniss,\nThank you for your email! I think starting a YouTube channel for teenagers is a great idea. Teenagers like content that is both fun and useful, so I suggest you focus on topics such as motivation, study tips, mental health, and how to deal with peer pressure.\nYou can also create videos about hobbies, games, fashion, or even short stories and skits. Teenagers love entertainment, but they also enjoy learning life skills in a simple way. You might include interviews with young people or Q&A sessions to make your channel more interactive.\nThese topics are important because they help teenagers feel understood and supported. I’m sure if you stay honest and creative, your channel will be a big success!\nBest of luck,'],
        hint: { en: 'Suggest 3–4 topics (I suggest / You can / You might) and explain why each matters.', da: 'اقترح 3–4 ديال المواضيع (I suggest / You can / You might) وشرح علاش مهمين.' },
        steps: [['Opening: thanks + your opinion of the idea.', ''], ['Topics with suggestion language + reasons (because …).', 'Both parts are asked: topics AND why.'], ['Closing: encouragement. Do not sign.', '']] }
    ] }
  ]
};
})();
