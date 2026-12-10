/* Bac English · Human Sciences · 2025 · Rattrapage. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['Expressing good news', 'Expressing certainty', 'Expressing regret', 'Disagreeing', 'Asking for advice'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
function cell(id, q, ev, opts, ans, en, da) { return { id: id, kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: q, ev: ev, opts: opts, ans: ans, hint: { en: en, da: da }, steps: [['“' + ev[1] + '”', '']] }; }
window.EXAMS['hum-2025-r'] = {
  track: 'hum', year: 2025, session: 'Rattrapage',
  title: 'Thijs Slegers and the Power of Football',
  text: [
    { p: 1, t: 'Thijs Slegers is a Dutch journalist who went from a successful career as a football journalist at Voetbal International magazine to become the spokesperson of PSV Eindhoven football club in 2015. Before his death, Slegers managed to unite around 40,000 donors around one cause: helping people who need blood and stem cell.' },
    { p: 2, t: 'At the end of 2020, Slegers was diagnosed with severe leukaemia, or blood cancer, and had to adapt his responsibilities at the club to undergo medical treatment. After two years of treatment, in February 2023, Slegers announced in a public statement that his disease was incurable. “The doctors can do nothing more for me,” he said on a social media platform.' },
    { p: 3, t: 'Despite sharing _this sad news_ with the world, Slegers did not lose his sense of humor, asking fans for recommendations of TV series to watch. He also didn’t forget to think of other people who are suffering from leukemia. Slegers made a special request at the end of his media announcement: “If you really want to make me happy, register as a blood or cell donor. I can’t receive any more help, but other cancer patients can! This will make me really satisfied.”' },
    { p: 4, t: 'The reaction of clubs, journalists, fans and the entire football world was one of total support and solidarity with Slegers, but _he_ never imagined what would happen with his request. In less than one day, Matchis Foundation, which administers blood and cell donations in the Netherlands, received around 400 new donors who responded to Slegers’ request. A week later, registrations went up to 5000.' },
    { p: 5, t: 'In the meantime, PSV’s sponsors decided to give up all their advertising space in the stadium during the match between PSV and Groningen to send messages of support and help in Slegers’ appeal for more blood and cell donors. In addition, the match paused in the 12th minute to celebrate and thank Slegers with applause, cellphone lights and banners.' },
    { p: 6, t: '“I am very happy about this. It’s very special that people come together to do something like this. I think it’s a wonderful example of the power of football,” said Slegers. “We are living in uncertain times filled with conflicts. The power of football brings people together to cross borders, unite and celebrate together,” added Slegers.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE BEST TITLE FOR THE TEXT. (1 pt)', rule: 'title', items: [
      { id: 'A1', key: 'a', kind: 'mcq', pts: 1, paper: true, lesson: 'Best title', q: 'The best title is:', opts: ['How Football Unites the World', 'The Suffering of Sick People in Netherlands', 'The Life of a Famous Football Player'],
        ans: 'The best title is: a. How Football Unites the World',
        hint: { en: 'Was Slegers a player? What does the end of the text say about football?', da: 'واش Slegers كان لاعب؟ شنو كيقول آخر النص على الكورة؟' },
        steps: [['Slegers was a journalist and spokesperson, not a player.', ''], ['Paragraphs 4–6: the football world united behind him; “The power of football brings people together”.', ''], ['How Football Unites the World.', '']] }
    ] },
    { id: 'B', head: 'B. COMPLETE THE CHART WITH THE RIGHT INFORMATION FROM THE TEXT. (2 pts)', rule: 'chart', items: [
      cell('B1', '2015 → …', [1, 'to become the spokesperson of PSV Eindhoven football club in 2015'], ['Slegers became spokesperson of PSV Eindhoven', 'Slegers was diagnosed with leukaemia', 'Slegers started as a football journalist'], 'Slegers became spokesperson of PSV Eindhoven', 'Find “2015” in paragraph 1.', 'قلب على “2015” فالفقرة 1.'),
      cell('B2', '2023 → …', [2, 'in February 2023, Slegers announced in a public statement that his disease was incurable'], ['He announced that his disease was incurable', 'He started his medical treatment', 'He registered as a blood donor'], 'He announced that his disease was incurable', 'Find “2023” in paragraph 2.', 'قلب على “2023” فالفقرة 2.'),
      cell('B3', '… → The number of donors registered after one week of Slegers’ request', [4, 'A week later, registrations went up to 5000.'], ['5000', '400', '40,000'], '5000', '“after one week” = “A week later”.', '“after one week” = “A week later”.'),
      cell('B4', '12th minute → …', [5, 'the match paused in the 12th minute to celebrate and thank Slegers'], ['Time when PSV fans celebrated and thanked Slegers', 'Time when PSV scored against Groningen', 'Time when the sponsors gave up advertising'], 'Time when PSV fans celebrated and thanked Slegers', 'Find “12th minute” in paragraph 5.', 'قلب على “12th minute” فالفقرة 5.')
    ] },
    { id: 'C', head: 'C. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'C1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Slegers started his career as the spokesperson of PSV Eindhoven.', tf: false, ev: [1, 'went from a successful career as a football journalist at Voetbal International magazine'],
        opts: ['Thijs Slegers went from a successful career as a football journalist at Voetbal International magazine to become the spokesperson.', 'Before his death, Slegers managed to unite around 40,000 donors around one cause.', 'Slegers had to adapt his responsibilities at the club to undergo medical treatment.'],
        ans: 'False. He started as a football journalist at Voetbal International.',
        hint: { en: '“went from … to …”: what was first?', da: '“went from … to …”: شنو كان اللول؟' }, steps: [['from X to Y: X came first = football journalist.', ''], ['False.', '']] },
      { id: 'C2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Although Slegers was sick, he still wanted to have fun.', tf: true, ev: [3, 'Slegers did not lose his sense of humor, asking fans for recommendations of TV series to watch.'],
        opts: ['Slegers did not lose his sense of humor, asking fans for recommendations of TV series to watch.', 'He also didn’t forget to think of other people who are suffering from leukemia.', '“The doctors can do nothing more for me,” he said on a social media platform.'],
        ans: 'True. He asked fans for TV series recommendations.',
        hint: { en: 'Find “sense of humor” in paragraph 3.', da: 'قلب على “sense of humor” فالفقرة 3.' }, steps: [['“did not lose his sense of humor, asking fans for recommendations of TV series”', ''], ['True.', '']] },
      { id: 'C3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Following Slegers’ request, almost 400 people contributed to blood donation on the first day.', tf: true, ev: [4, 'In less than one day, Matchis Foundation, which administers blood and cell donations in the Netherlands, received around 400 new donors'],
        opts: ['In less than one day, Matchis Foundation received around 400 new donors who responded to Slegers’ request.', 'A week later, registrations went up to 5000.', 'Slegers managed to unite around 40,000 donors around one cause.'],
        ans: 'True. Matchis Foundation received around 400 new donors on the first day.',
        hint: { en: '“first day” = “less than one day”.', da: '“first day” = “less than one day”.' }, steps: [['“In less than one day … around 400 new donors”', ''], ['True.', '']] }
    ] },
    { id: 'D', head: 'D. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What illness did Slegers suffer from?', ev: [2, 'Slegers was diagnosed with severe leukaemia, or blood cancer'],
        opts: ['He suffered from severe leukemia (blood cancer).', 'He suffered from a serious heart disease.', 'He suffered from a bad football injury.'], ans: 'He suffered from severe leukemia (blood cancer).',
        hint: { en: 'Find “diagnosed”.', da: 'قلب على “diagnosed”.' }, steps: [['“diagnosed with severe leukaemia, or blood cancer”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did PSV sponsors respond to Slegers’ request?', ev: [5, 'PSV’s sponsors decided to give up all their advertising space in the stadium'],
        opts: ['They gave up advertising space in the stadium to support his appeal.', 'They paid for all his medical treatment in the Netherlands.', 'They stopped the match against Groningen for one hour.'],
        ans: 'They gave up advertising space in the stadium to support his appeal.',
        hint: { en: 'Find “sponsors” in paragraph 5.', da: 'قلب على “sponsors” فالفقرة 5.' }, steps: [['“PSV’s sponsors decided to give up all their advertising space … to send messages of support”', '']] },
      { id: 'D3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'According to Slegers, what is the power of football?', ev: [6, 'The power of football brings people together to cross borders, unite and celebrate together,'],
        opts: ['It brings people together to cross borders, unite and celebrate.', 'It makes clubs, players and sponsors much richer every year.', 'It helps doctors and scientists find a cure for leukemia.'],
        ans: 'It brings people together to cross borders, unite and celebrate.',
        hint: { en: 'Last quote of the text.', da: 'آخر كلام فالنص.' }, steps: [['“The power of football brings people together to cross borders, unite and celebrate together”', '']] }
    ] },
    { id: 'E', head: 'E. COMPLETE THE SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'To undergo medical treatment, Slegers …', ev: [2, 'had to adapt his responsibilities at the club to undergo medical treatment.'],
        opts: ['adapted his responsibilities at the club.', 'left the Netherlands for good.', 'stopped writing for the magazine.'], ans: '… adapted his responsibilities at the club.',
        hint: { en: 'Find “to undergo medical treatment”.', da: 'قلب على “to undergo medical treatment”.' }, steps: [['“had to adapt his responsibilities at the club to undergo medical treatment.”', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'To help other people who are also suffering, Slegers …', ev: [3, 'register as a blood or cell donor.'],
        opts: ['asked fans to register as blood or cell donors.', 'gave all his money to cancer hospitals.', 'asked doctors to try a new treatment.'], ans: '… asked fans to register as blood or cell donors.',
        hint: { en: 'Read his special request in paragraph 3.', da: 'قرا الطلب الخاص ديالو فالفقرة 3.' }, steps: [['“If you really want to make me happy, register as a blood or cell donor.”', '']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'duties (paragraph 2)', ev: [2, 'responsibilities'], opts: ['responsibilities', 'treatment', 'statement', 'platform'], ans: '1. responsibilities',
        hint: { en: 'adapt his … at the club', da: 'adapt his … at the club' }, steps: [['duties = responsibilities.', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'contributors (paragraph 4)', ev: [4, 'donors'], opts: ['donors', 'fans', 'journalists', 'clubs'], ans: '2.   donors',
        hint: { en: 'People who give blood.', da: 'الناس اللي كيتبرعو بالدم.' }, steps: [['donors = people who give = contributors.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'this sad news (paragraph 3)', ev: [3, 'Despite sharing _this sad news_'], opts: ['his disease was incurable', 'he lost his job at PSV', 'the match was paused'], ans: '1. his disease was incurable',
        hint: { en: 'What sad news did he announce at the end of paragraph 2?', da: 'شنو الخبر الحزين اللي أعلن فآخر الفقرة 2؟' }, steps: [['“Slegers announced … that his disease was incurable.”', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'he (paragraph 4)', ev: [4, 'but _he_ never imagined'], opts: ['Slegers', 'a journalist', 'a fan'], ans: '2.   Slegers',
        hint: { en: 'Whose request was it?', da: 'الطلب ديال من؟' }, steps: [['“he never imagined what would happen with his request” = Slegers.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'innovative – gender – creation – technology – traditional', items: [
      { id: 'LA1', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Besides ______ equality, there are other women issues which are important in our society.', opts: ['gender', 'innovative', 'creation', 'technology', 'traditional'], ans: '1.  gender',
        hint: { en: '______ equality: men and women.', da: '______ equality: الرجال والنساء.' }, steps: [['gender equality.', '']] },
      { id: 'LA2', po: [0, 1, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Modern technologies help young people to be ______ and develop new skills.', opts: ['innovative', 'gender', 'creation', 'technology', 'traditional'], ans: '2. innovative',
        hint: { en: 'be + adjective: creative.', da: 'be + صفة: مبدعين.' }, steps: [['be innovative = have new ideas.', '']] }
    ] },
    { id: 'LB', head: 'B. CORRECT THE UNDERLINED MISTAKES IN THE SENTENCES. (2 pts)', rule: 'err', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'Rob, _whom_ father is an engineer, is also a programmer.', opts: ['whose', 'who', 'which'], ans: '1.  whose',
        hint: { en: '______ father = his father: possession.', da: '______ father = باباه: الملكية.' }, steps: [['A noun right after the gap (father) → whose.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive', q: 'It’s exciting to _hearing_ that Peter has graduated from his language school.', opts: ['hear', 'heard', 'hears'], ans: '2. hear',
        hint: { en: 'to + base verb.', da: 'to + الفعل فالمصدر.' }, steps: [['It’s exciting to + infinitive.', '']] }
    ] },
    { id: 'LC', head: 'C. PUT THE WORDS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'wf', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'Sports projects make a direct (contribute) ______ to employment and social cohesion.', opts: ['contribution', 'contribute', 'contributor', 'contributing'], ans: '1.  contribution',
        hint: { en: 'make a direct + noun.', da: 'make a direct + اسم.' }, steps: [['make a contribution to.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Word formation', q: 'They also make our country economically (sustainability) ______.', opts: ['sustainable', 'sustainability', 'sustain', 'sustainably'], ans: '2. sustainable',
        hint: { en: 'make + object + adjective.', da: 'make + مفعول + صفة.' }, steps: [['economically (adverb) + adjective: sustainable.', '']] }
    ] },
    { id: 'LD', head: 'D. PUT THE VERBS IN BRACKETS IN THE CORRECT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Jeff: Have you ever been to Marrakesh?\nRick: Yes, I have. I (go) ______ there last spring.', opts: ['went', 'have gone', 'had gone'], ans: '1.  went',
        hint: { en: '“last spring”', da: '“last spring”' }, steps: [['last spring → past simple.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By 2050, engineers (develop) ______ more sophisticated AI tools.', opts: ['will have developed', 'have developed', 'developed'], ans: '2. will have developed',
        hint: { en: 'By + future year.', da: 'By + سنة فالمستقبل.' }, steps: [['future perfect.', '']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES AS INDICATED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Our school published the second issue of the magazine last month.\nThe second issue of the magazine …',
        opts: ['The second issue of the magazine was published last month.', 'The second issue of the magazine published last month.', 'The second issue of the magazine has publishing last month.'], ans: 'The second issue of the magazine was published last month. (1 pt)',
        hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['published (past) → was published.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“We will help farmers in all regions of the country,” said the minister.\nThe minister said …',
        opts: ['The minister said that they would help farmers in all regions of the country.', 'The minister said that we will help farmers in all regions of the country.', 'The minister said that they will helped farmers in all regions.'], ans: 'The minister said that they would help farmers in all regions of the country. (1 pt)',
        hint: { en: 'we → they; will → would.', da: 'we ← they؛ will ← would.' }, steps: [['Backshift + pronouns.', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Concession', q: 'It was raining heavily. Nevertheless, we played the match.\nAlthough …',
        opts: ['Although it was raining heavily, we played the match.', 'Although it was raining heavily, but we played the match.', 'Although we played the match, it was raining heavily.'], ans: 'Although it was raining heavily, we played the match.',
        hint: { en: 'Although + the obstacle, result.', da: 'Although + العائق، النتيجة.' }, steps: [['Drop Nevertheless; Although + first sentence.', 'Never although + but.']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. Expressing good news · b. Expressing certainty · c. Expressing regret · d. Disagreeing · e. Asking for advice', items: [
      { id: 'LF1', key: 'c', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“If only I had saved more money! I could have afforded the trip to Spain.”', opts: fn([2, 0, 1, 3, 4]), ans: '1-c (Expressing regret)', hint: { en: 'If only + had + V3', da: 'If only + had + V3' }, steps: [['= expressing regret.', '']] },
      { id: 'LF2', key: 'e', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Can you please tell me how to deal with this problem?”', opts: fn([4, 0, 1, 2, 3]), ans: '2-e (Asking for advice)', hint: { en: 'how to deal with this problem?', da: 'how to deal with this problem?' }, steps: [['= asking for advice.', '']] },
      { id: 'LF3', key: 'd', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I see what you mean, but I think processed food is unhealthy.”', opts: fn([3, 0, 1, 2, 4]), ans: '3-d (Disagreeing)', hint: { en: 'I see what you mean, but …', da: 'I see what you mean, but …' }, steps: [['polite disagreeing.', '']] },
      { id: 'LF4', key: 'b', kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Artificial Intelligence definitely helps a lot today.”', opts: fn([1, 0, 2, 3, 4]), ans: '4-b (Expressing certainty)', hint: { en: 'definitely', da: 'definitely' }, steps: [['definitely = expressing certainty.', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES APPROPRIATELY. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Yassine: I think inflation is a serious economic problem.\nMalak: (Asks for clarification) ______', opts: ['What do you mean by inflation?', 'I totally agree with you.', 'Congratulations on your success!'], ans: 'Malak: What do you mean by inflation? / What does inflation mean?',
        hint: { en: 'Ask what a word means.', da: 'سول شنو كتعني الكلمة.' }, steps: [['What do you mean by …? / What does … mean?', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Suzie: (Apologizes to Nora for not completing the project on time) ______\nNora: No worries dear, we still have two days to finish it.', opts: ['I’m really sorry, Nora, for not completing the project on time.', 'Thank you, Nora, for completing the project on time.', 'Could you complete the project for me, Nora, please?'],
        ans: 'Suzie: I’m really sorry, Nora, for not completing the project on time.', hint: { en: 'sorry for + not + -ing.', da: 'sorry for + not + -ing.' }, steps: [['I’m really sorry for not completing …', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nI help my parents at home in different ways. First, …',
        models: ['I help my parents at home in different ways. First, I clean my room and make my bed every morning. Second, I sometimes wash the dishes after lunch or dinner. Then, I go shopping with my mother when she needs something from the market. Finally, I also take care of my younger brother by helping him with his homework.',
                 'I help my parents at home in many ways. First, I sometimes cook simple meals like omelettes or pasta. Second, I water the plants in our garden and keep the balcony clean. Then, I also help my father by carrying the shopping bags when he comes back from the souk. Finally, I do the laundry with my mother and fold the clean clothes.'],
        hint: { en: 'Habits → present simple + frequency words (every morning, sometimes).', da: 'عادات ← present simple + كلمات التكرار (every morning, sometimes).' },
        steps: [['Keep the start; one task after each linker.', ''], ['First, Second, Then, Finally.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · email (advice)', task: 2,
        q: 'TASK 2: (6 pts) Write a reply to the following email which is sent by a parent to a school advisor.\nDear advisor, Our son refuses to do his homework or revise his lessons. Once he gets back from school, he starts playing games or watching TV. What do you think we should do so that he would spend more time on his schoolwork? What do you suggest? — Amine’s parents.',
        models: ['Dear Parents,\nThank you for your email. I understand your concern about Amine. To help him do his homework and revise his lessons, I suggest that you set a clear study timetable for him every day.\nFirst, ask him to finish his homework before playing games or watching TV. Second, you can encourage him by giving small rewards when he completes his tasks. Moreover, try to create a quiet place at home where he can concentrate better. Finally, it is important to talk to him kindly and explain how studying will help him succeed in his exams and achieve his future goals.\nBest regards,\nThe Advisor'],
        hint: { en: 'You are the advisor: polite advice (I suggest that …, you can …, try to …).', da: 'نتا هو المستشار: نصائح بأدب (I suggest that …, you can …, try to …).' },
        steps: [['Opening: thanks + show you understand.', ''], ['3–4 pieces of advice with linkers.', ''], ['Closing: Best regards,', 'Do not write your name.']] }
    ] }
  ]
};
})();
