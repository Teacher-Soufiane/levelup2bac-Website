/* Bac English · Human Sciences · 2024 · Normale. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
function half(id, q, ev, opts, ans, lesson, en, da) { return { id: id, kind: 'mcq', pts: 0.5, lesson: lesson, q: q, ev: ev, opts: opts, ans: ans, hint: { en: en, da: da }, steps: [['“' + ev[1] + '”', '']] }; }
var PARAS = ['1', '2', '3', '4', '5'];
window.EXAMS['hum-2024-n'] = {
  track: 'hum', year: 2024, session: 'Normale',
  title: 'Chefchaouen, the Blue Pearl',
  text: [
    { p: 1, t: 'Located in the north-west of Morocco, Chefchaouen, also known as Chaouen, attracts more and more local and foreign visitors throughout the year. The city was founded in 1471, and it has more than 42,700 inhabitants. Because of its bright blue colors, Chefchaouen is called the \'Blue Pearl\'.' },
    { p: 2, t: 'The blue pearl of Morocco is one of the biggest tourist destinations in the world. In 2018, the city won the trophy for the best African city. A year later, it ranked 9th for having the most beautiful streets in the world. The French brand Louis Vuitton chose Chefchaouen to advertise their new Spring-Summer 2020 collection. These events celebrate the great success of the city as a renowned touristic and cultural capital.' },
    { p: 3, t: 'Chefchaouen has always been one of the country\'s most photographed cities. Thanks to its attractive scenery, tourists who visit this city are hoping for the best selfie. With more than 620,000 posts on Instagram with the hashtag #Chefchaouen, the city is now the most instagrammable city in Morocco. Influencers crowd in the city on a daily basis just to get a nice shot for their social media presence. They are more interested in the selfie than the city itself.' },
    { p: 4, t: 'Because of this big and harmful tourism in the city, Fodor, a travel magazine, adds the city to the list of places ‘harmed by Instagram’. However, locals tell a different story. For _them_, the city’s being famous on Instagram has created more business opportunities. Riads are renovated, more hotels have opened, and restaurants are receiving more clients. Hamza, a creative inhabitant of the Medina, for example, has turned his house into a museum. “All these people come and put photos of my house on Instagram, YouTube and Facebook. _It_ is famous now. I have been able to have a business of my own because of it,” says Hamza. To better serve tourists, some locals have learned English and others have even tried Chinese because the city is becoming so popular in Asia.' },
    { p: 5, t: 'If you ever plan to visit Chaouen, do your best to preserve the city’s beauty. When you see shoes near the door, kindly take off yours before entering the room. When you take pictures, you need to respect the inhabitants’ privacy, otherwise expect a non-welcoming smile. Please ask for permission if you want to take pictures inside the house. This is the best way to have a good relationship with the population.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. FILL IN THE CHART WITH INFORMATION FROM THE TEXT. (1.5 pts)', rule: 'chart', items: [
      half('A1', '1471 → …', [1, 'The city was founded in 1471'], ['Chefchaouen was founded.', 'Chefchaouen won a trophy.', 'Chefchaouen was painted blue.'], 'Chefchaouen was founded.', 'Chart / figures', 'Find “1471” in paragraph 1.', 'قلب على “1471” فالفقرة 1.'),
      half('A2', '2018 → …', [2, 'In 2018, the city won the trophy for the best African city.'], ['Chefchaouen won the trophy for the best African city.', 'Chefchaouen was ranked 9th for its beautiful streets.', 'Louis Vuitton advertised its new collection there.'], 'Chefchaouen won the trophy for the best African city.', 'Chart / figures', 'Find “2018” in paragraph 2.', 'قلب على “2018” فالفقرة 2.'),
      half('A3', '… → Chefchaouen was ranked 9th for its beautiful streets.', [2, 'A year later, it ranked 9th'], ['2019', '2018', '2020'], '2019', 'Chart / figures', '“A year later” than 2018.', '“A year later” من 2018.')
    ] },
    { id: 'B', head: 'B. MATCH EACH MAIN IDEA TO THE CORRESPONDING PARAGRAPH. (1.5 pts)', rule: 'paras', items: [
      half('B1', 'International recognition of Chefchaouen as a touristic and cultural city → paragraph …', [2, 'These events celebrate the great success of the city as a renowned touristic and cultural capital.'], ['2', '1', '3'], '2', 'Main ideas of paragraphs', 'Prizes, rankings and a famous brand: which paragraph?', 'جوائز، ترتيب، ماركة مشهورة: أشمن فقرة؟'),
      half('B2', 'Rules to respect when you visit Chefchaouen → paragraph …', [5, 'Please ask for permission if you want to take pictures inside the house.'], ['5', '4', '1'], '5', 'Main ideas of paragraphs', 'Where are the instructions to visitors (take off your shoes, ask for permission)?', 'فين كاينين التعليمات للزوار؟'),
      half('B3', 'Opportunities that tourism offers to local people → paragraph …', [4, 'has created more business opportunities.'], ['4', '3', '2'], '4', 'Main ideas of paragraphs', 'Where do locals open businesses and hotels?', 'فين السكان كيحلو مشاريع وفنادق؟')
    ] },
    { id: 'C', head: 'C. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'C1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Chefchaouen is visited by tourists mostly in Spring.', tf: false, ev: [1, 'attracts more and more local and foreign visitors throughout the year.'],
        opts: ['Chefchaouen attracts more and more local and foreign visitors throughout the year.', 'Louis Vuitton chose Chefchaouen to advertise their new Spring-Summer 2020 collection.', 'Influencers crowd in the city on a daily basis.'],
        ans: 'False – It attracts visitors throughout the year. (para.1)',
        hint: { en: 'When do visitors come? Paragraph 1.', da: 'فوقاش كيجيو الزوار؟ الفقرة 1.' }, steps: [['“throughout the year” = all year, not only in spring.', 'The “Spring-Summer collection” is a trap.'], ['False.', '']] },
      { id: 'C2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Chefchaouen is the Moroccan city with the greatest number of pictures on Instagram.', tf: true, ev: [3, 'the city is now the most instagrammable city in Morocco.'],
        opts: ['With more than 620,000 posts on Instagram, the city is now the most instagrammable city in Morocco.', 'Chefchaouen has always been one of the country\'s most photographed cities.', 'Tourists who visit this city are hoping for the best selfie.'],
        ans: 'True – Chefchaouen is now the most instagrammable city in Morocco. (para.3)',
        hint: { en: '“on Instagram”: find “instagrammable”.', da: '“on Instagram”: قلب على “instagrammable”.' }, steps: [['“the most instagrammable city in Morocco”', '“one of the most photographed” is not “the most”.'], ['True.', '']] },
      { id: 'C3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Influencers visit Chefchaouen because they love the city.', tf: false, ev: [3, 'They are more interested in the selfie than the city itself.'],
        opts: ['They are more interested in the selfie than the city itself.', 'Influencers crowd in the city on a daily basis just to get a nice shot.', 'Thanks to its attractive scenery, tourists are hoping for the best selfie.'],
        ans: 'False – They are more interested in the selfie than the city itself. (para.3)',
        hint: { en: 'Last sentence of paragraph 3.', da: 'آخر جملة فالفقرة 3.' }, steps: [['“more interested in the selfie than the city itself.”', ''], ['False.', '']] }
    ] },
    { id: 'D', head: 'D. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What did Louis Vuitton brand do in Chefchaouen?', ev: [2, 'The French brand Louis Vuitton chose Chefchaouen to advertise their new Spring-Summer 2020 collection.'],
        opts: ['Louis Vuitton used Chefchaouen to advertise their Spring-Summer 2020 collection.', 'Louis Vuitton opened a big new shop in the Medina of Chefchaouen in 2020.', 'Louis Vuitton gave Chefchaouen the trophy for the best African city.'],
        ans: 'Louis Vuitton used Chefchaouen to advertise their Spring-Summer 2020 collection.',
        hint: { en: 'Find “Louis Vuitton” in paragraph 2.', da: 'قلب على “Louis Vuitton” فالفقرة 2.' }, steps: [['“chose Chefchaouen to advertise their new Spring-Summer 2020 collection.”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why does Fodor magazine add Chefchaouen to its list of cities?', ev: [4, 'Because of this big and harmful tourism in the city'],
        opts: ['Because of harmful tourism caused by Instagram.', 'Because of its beautiful blue streets.', 'Because it won the best African city trophy.'],
        ans: 'Because of harmful tourism caused by Instagram.',
        hint: { en: 'The list is “places harmed by Instagram”. Why?', da: 'اللائحة هي “places harmed by Instagram”. علاش؟' }, steps: [['“Because of this big and harmful tourism in the city, Fodor … adds the city to the list of places ‘harmed by Instagram’”', '']] },
      { id: 'D3', kind: 'pick2', pts: 1, lesson: 'Comprehension questions', q: 'List two ways local people have benefited from the city’s being famous.', ev: [4, 'Riads are renovated, more hotels have opened, and restaurants are receiving more clients.'],
        opts: ['Riads and hotels were renovated or opened.', 'Locals created businesses and learned new languages.', 'Locals won prizes on Instagram.', 'Locals moved to Asia to work.'],
        ans: 'a. Riads and hotels were renovated or opened. / b. Locals created businesses and learned new languages.',
        hint: { en: 'Paragraph 4: “business opportunities”.', da: 'الفقرة 4: “business opportunities”.' }, steps: [['Riads renovated, hotels opened, restaurants receive clients; Hamza’s museum; learning English and Chinese.', 'Any two ways are accepted.']] }
    ] },
    { id: 'E', head: 'E. COMPLETE THE SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Hamza has become able to have his own business thanks to …', ev: [4, 'All these people come and put photos of my house on Instagram, YouTube and Facebook.'],
        opts: ['the popularity of his house on Instagram and other platforms.', 'the money he got from the French brand Louis Vuitton.', 'the new hotel he opened in the north-west of Morocco.'],
        ans: '... the popularity of his house on Instagram and other platforms.',
        hint: { en: 'Read Hamza’s words: “because of it”.', da: 'قرا كلام Hamza: “because of it”.' }, steps: [['“It is famous now. I have been able to have a business of my own because of it”', 'it = his famous house.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Locals are learning Chinese because …', ev: [4, 'because the city is becoming so popular in Asia.'],
        opts: ['the city is becoming popular in Asia.', 'Chinese is taught in all schools.', 'Hamza’s museum is in China.'], ans: '... the city is becoming popular in Asia.',
        hint: { en: 'End of paragraph 4.', da: 'آخر الفقرة 4.' }, steps: [['“because the city is becoming so popular in Asia.”', '']] }
    ] },
    { id: 'F', head: 'F. CHOOSE THE RIGHT MEANING OF EACH WORD ACCORDING TO THE TEXT. (2 pts)', rule: 'syn', items: [
      { id: 'F1', key: 'a', kind: 'mcq', pts: 1, paper: true, lesson: 'Words in context', q: 'renowned (paragraph 2) means:', ev: [2, 'renowned'], opts: ['famous', 'old', 'amazing'], ans: '1.   a. famous',
        hint: { en: 'Prizes and rankings = known everywhere.', da: 'جوائز وترتيب = معروفة فكل بلاصة.' }, steps: [['a renowned capital = a famous capital.', '']] },
      { id: 'F2', key: 'c', kind: 'mcq', pts: 1, paper: true, lesson: 'Words in context', q: 'renovated (paragraph 4) means:', ev: [4, 'renovated'], opts: ['made new', 'destroyed', 'invented'], ans: '2.   c. made new',
        hint: { en: 're- = again; nov- = new.', da: 're- = من جديد؛ nov- = جديد.' }, steps: [['Riads are renovated = repaired and made new.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'them (paragraph 4)', ev: [4, 'For _them_'], opts: ['locals', 'tourists', 'influencers'], ans: '1.   them → locals',
        hint: { en: '“However, locals tell a different story. For them, …”', da: '“However, locals tell a different story. For them, …”' }, steps: [['them = locals.', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'it (paragraph 4)', ev: [4, '_It_ is famous now.'], opts: ['Hamza’s house', 'Instagram', 'the Medina'], ans: '2.   it → Hamza’s house',
        hint: { en: 'What is famous now? Read the sentence before.', da: 'شنو اللي ولى مشهور؟ قرا الجملة اللي قبل.' }, steps: [['“put photos of my house … It is famous now.”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LISTS. (3 pts)', rule: 'rel', items: [
      { id: 'LA1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Because her mother is old and sick, Jalila has to ______ her all the time.', opts: ['look after', 'look for', 'look up'], ans: '1.  look after',
        hint: { en: 'Take care of.', da: 'تهتم بـ.' }, steps: [['look after = take care of.', '']] },
      { id: 'LA2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Modals', q: 'You ______ see a doctor if you still don’t feel well.', opts: ['should', 'would', 'will'], ans: '2.  should',
        hint: { en: 'Advice.', da: 'نصيحة.' }, steps: [['should = advice.', '']] },
      { id: 'LA3', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'My friend Anir, ______ is a vegetarian, doesn’t eat meat.', opts: ['who', 'which', 'whom'], ans: '3.  who',
        hint: { en: 'A person + a verb.', da: 'شخص + فعل.' }, steps: [['person as subject → who.', '']] }
    ] },
    { id: 'LB', head: 'B. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'social - renewable - artificial - heritage - disasters', items: [
      { id: 'LB1', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Because of wars and natural ______, the number of people who need help has increased.', opts: ['disasters', 'social', 'renewable', 'artificial', 'heritage'], ans: '1.  disasters',
        hint: { en: 'natural ______: floods, earthquakes.', da: 'natural ______: فيضانات، زلازل.' }, steps: [['natural disasters.', '']] },
      { id: 'LB2', po: [2, 0, 3, 4, 1], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'The use of ______ energies will help in reducing gas emissions.', opts: ['renewable', 'disasters', 'social', 'artificial', 'heritage'], ans: '2.  renewable',
        hint: { en: 'Clean energies: solar, wind.', da: 'طاقات نظيفة: الشمس، الريح.' }, steps: [['renewable energies.', '']] }
    ] },
    { id: 'LC', head: 'C. PUT THE WORDS IN BRACKETS IN THE CORRECT FORM. (1 pt)', rule: 'wf', items: [
      { id: 'LC1', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'You cannot have a (health) ______ life-style without exercising and eating balanced food.', opts: ['healthy', 'health', 'healthily', 'healthier'], ans: '1.   healthy',
        hint: { en: 'a ______ lifestyle: adjective.', da: 'a ______ lifestyle: صفة.' }, steps: [['health → healthy.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'The (perform) ______ of our national football team was outstanding in the last World Cup.', opts: ['performance', 'perform', 'performer', 'performed'], ans: '2.  performance',
        hint: { en: 'The + noun + of.', da: 'The + اسم + of.' }, steps: [['perform → performance.', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'It’s always important to avoid (judge) ______ people based on their cultures.', opts: ['judging', 'to judge', 'judge'], ans: '1.   Judging',
        hint: { en: 'avoid + ?', da: 'avoid + ؟' }, steps: [['avoid + -ing.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By 2050, scientists (discover) ______ other ways to explore space.', opts: ['will have discovered', 'have discovered', 'discovered'], ans: '2.  will have discovered',
        hint: { en: 'By + future year.', da: 'By + سنة فالمستقبل.' }, steps: [['future perfect.', '']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES AS SUGGESTED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“We should protect forests,” said an ecologist.\nAn ecologist advised people …',
        opts: ['An ecologist advised people to protect forests.', 'An ecologist advised people that we should protect forests.', 'An ecologist advised people protecting forests.'], ans: 'An ecologist advised people to protect forests.',
        hint: { en: 'advise + people + to + verb.', da: 'advise + people + to + فعل.' }, steps: [['advised people to protect forests.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'I may get up early tomorrow. I will have enough time to finish my work.\nIf …',
        opts: ['If I get up early tomorrow, I will have enough time to finish my work.', 'If I will get up early tomorrow, I have enough time to finish my work.', 'If I got up early tomorrow, I will have enough time to finish my work.'], ans: 'If I get up early tomorrow, I will have enough time to finish my work.',
        hint: { en: 'A real possibility → first conditional.', da: 'احتمال حقيقي ← first conditional.' }, steps: [['If + present simple, will + verb.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'We should re-use bags to protect the environment.\nTo protect the environment, bags …',
        opts: ['To protect the environment, bags should be re-used.', 'To protect the environment, bags should re-use.', 'To protect the environment, bags should be re-using.'], ans: 'To protect the environment, bags should be re-used.',
        hint: { en: 'should + be + V3.', da: 'should + be + V3.' }, steps: [['modal passive: should be reused.', '']] }
    ] },
    { id: 'LF', head: 'F. CHOOSE THE MOST APPROPRIATE RESPONSE. (2 pts)', rule: 'func', items: [
      { id: 'LF1', key: 'b', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Bob: Please accept my apologies for not sending you the file earlier.\nSimon: ______', opts: ['I can understand that.', 'I suppose you’re right.', 'Yes, I’d love to.'], ans: '1.   b. I can understand that.',
        hint: { en: 'Accept the apology.', da: 'قبل الاعتذار.' }, steps: [['Accepting an apology: I can understand that.', '']] },
      { id: 'LF2', key: 'a', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Leila: I think there’s no difference between an Apple and a Samsung phone. They do the same functions.\nHind: ______', opts: ['I can’t agree more.', 'Yes, let’s.', 'Why not?'], ans: '2.   a. I can’t agree more.',
        hint: { en: 'An opinion → agree.', da: 'رأي ← وافق.' }, steps: [['I can’t agree more = I totally agree.', '“Yes, let’s” answers a suggestion.']] }
    ] },
    { id: 'LG', head: 'G. WHAT WOULD YOU SAY IN THE FOLLOWING SITUATIONS? (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Mourad: The use of artificial intelligence in education has many potential problems.\nZaid: ______', opts: ['Yes, but it can also offer many advantages like personalized learning.', 'Thank you so much for helping me with my homework yesterday.', 'I’m sorry to hear that. I hope you feel better very soon.'],
        ans: 'Zaid: Yes, but it can also offer many advantages like personalized learning.', hint: { en: 'Reply to an opinion (partly agree / disagree).', da: 'جاوب على رأي (وافق جزئيا / ارفض).' }, steps: [['Yes, but … = polite partial disagreement.', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Adil: I’m sorry, but there is a problem with the tablet I bought here yesterday.\nShop assistant: ______', opts: ['I’m sorry to hear that. Let me check it for you or offer a replacement.', 'Congratulations on your new tablet! I hope you enjoy using it.', 'That’s not our problem. You should be more careful next time.'],
        ans: 'Shop assistant: I\'m sorry to hear that. Let me check it for you or offer a replacement.', hint: { en: 'A complaint → apologise + offer a solution.', da: 'شكاية ← اعتذر + اقترح حل.' }, steps: [['I’m sorry … Let me …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nI do many things that make me happy. The first thing …',
        models: ['I do many things that make me happy. The first thing is spending time with my family, especially during weekends. We usually have lunch together and play games. I also enjoy listening to music when I feel tired or stressed. It helps me relax and feel better. Another activity that makes me happy is reading books. I love stories that take me to different places and times. Finally, I feel happy when I help others, like assisting my classmates or doing something nice for my neighbors. These small things bring me joy and make my life better.'],
        hint: { en: 'Activities + why they make you happy: family, music, reading, helping others.', da: 'أنشطة + علاش كتفرحك: العائلة، الموسيقى، القراءة، مساعدة الناس.' },
        steps: [['The first thing is + -ing …', ''], ['Another activity … / I also enjoy … / Finally, …', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · informal email', task: 2,
        q: 'TASK 2: (6 pts) Write a reply to the following email. Julia has sent you an e-mail about how she wants her country to look like and the changes she wants to see 20 years from now. This is the end of her e-mail:\n“… This is how I want my country to be like 20 years from now. What about you? How do you want your country to be like in different domains in the future?” — Julia',
        models: ['Hi Julia,\nThank you for your email. I enjoyed reading about your dreams for your country’s future. In my case, I hope that my country will become more developed in many areas.\nFirst, I would like to see great improvements in education. I hope all children will have access to good schools, books, and technology. In terms of health, I wish hospitals will be well-equipped and free for everyone.\nAs for the environment, I want my country to be cleaner, with more green spaces and less pollution. I also hope we use more renewable energy like solar and wind power.\nFinally, I dream that people will live in peace and have better jobs and living conditions. I believe that with effort, we can achieve all this.\nLooking forward to hearing from you again.\nBest wishes,'],
        hint: { en: '“different domains”: education, health, environment, jobs. Future hopes: I hope … will, I would like to see …', da: '“different domains”: التعليم، الصحة، البيئة، الشغل. I hope … will, I would like to see …' },
        steps: [['Greeting + thanks.', ''], ['One domain per paragraph with future language.', ''], ['Closing. Do not sign.', '']] }
    ] }
  ]
};
})();
