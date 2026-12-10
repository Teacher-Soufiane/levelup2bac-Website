/* Bac English · Human Sciences · 2023 · Rattrapage. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
function half(id, q, ev, opts, ans, lesson, en, da) { return { id: id, kind: 'mcq', pts: 0.5, lesson: lesson, q: q, ev: ev, opts: opts, ans: ans, hint: { en: en, da: da }, steps: [['“' + ev[1] + '”', '']] }; }
var BANK = ['equity', 'global', 'backgrounds', 'advances', 'healthy', 'ethnic'];
function bank(first) { return [first].concat(BANK.filter(function (w) { return w !== first; })); }
window.EXAMS['hum-2023-r'] = {
  track: 'hum', year: 2023, session: 'Rattrapage',
  title: 'Ghanim Al-Muftah',
  text: [
    { p: 1, t: 'Ghanim Al-Muftah, who appeared at the last World Cup opening ceremony, was born in 2002 with a rare disease known as Caudal Regression Syndrome. This disease affects the lower parts of the body. However, rather than allowing this handicap to impact his life, he decided to overcome obstacles with positivity. Before being born, many doctors urged his mother to have an abortion. But she decided to have the child. After his birth, doctors thought he wouldn’t live more than 15 years, but he outlived it. As he grew up, all the people expected him to use a wheelchair, but he challenged _them_ and insisted on moving around on his hands.' },
    { p: 2, t: 'Ghanim lives a normal life. So, at the age of seven, he played football with his school friends, with shoes on his hands instead of his feet. He also learned to swim and do judo. Later on, he took up scuba diving, ice-hockey and mountain climbing. His dream is to climb Mount Everest. He believes that everyone has the right to dream and have ambitions.' },
    { p: 3, t: 'At first, it was difficult for him to integrate into the school community because of bullying from his classmates. Moreover, many schools refused to admit him. But his encouraging mom managed to change his classmates’ views about him. “Without my mom’s support, my education will be at stake,” Ghanim said. Now he is doing his bachelor’s degree in political sciences. His ambition is to work as a diplomat and later be the prime minister of Qatar.' },
    { p: 4, t: 'As an influencer, Ghanim is actually followed by millions all over his social media platforms. _The young man_ has become so popular, with more than 3.4 M followers on Instagram and 1.4 M subscribers on YouTube. He was also named Ambassador of Peace in 2014. On March 18th in 2015, he won a youth award at the Arab Social Media Influencer Summit for the popularity of his Instagram account. He also won the Social Entrepreneur of the Year award in 2022.' },
    { p: 5, t: 'At the football World Cup opening ceremony, Ghanim shared the stage with the renowned Hollywood actor Morgan Freeman. Spectators wowed at his beautiful message. "We sent out the call; everyone is welcome. This is an invitation to the whole world. With tolerance and respect, we can live together in one big home," he said. To this invitation, Freeman replied: "What unites us here, in this moment, is so much greater than what divides us. How can we make it last longer than just today?”' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. MATCH THE SUBTITLES WITH THE RIGHT PARAGRAPHS. (1.5 pts)', rule: 'paras', items: [
      half('A1', 'A. social media and awards → paragraph …', [4, 'As an influencer, Ghanim is actually followed by millions'], ['4', '5', '2'], 'A.4 (social media and awards)', 'Main ideas of paragraphs', 'Instagram, YouTube, prizes: which paragraph?', 'Instagram، YouTube، جوائز: أشمن فقرة؟'),
      half('A2', 'B. Ghanim’s birth → paragraph …', [1, 'was born in 2002 with a rare disease'], ['1', '2', '3'], 'B.1 (Ghanim’s birth)', 'Main ideas of paragraphs', 'Where is “born”?', 'فين كاينة “born”؟'),
      half('A3', 'C. Ghanim’s education → paragraph …', [3, 'Now he is doing his bachelor’s degree in political sciences.'], ['3', '2', '4'], 'C.3 (Ghanim’s education)', 'Main ideas of paragraphs', 'School, bachelor’s degree: which paragraph?', 'المدرسة والإجازة: أشمن فقرة؟')
    ] },
    { id: 'B', head: 'B. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (2 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Ghanim’s mom followed the doctor’s advice.', tf: false, ev: [1, 'But she decided to have the child.'],
        opts: ['Before being born, many doctors urged his mother to have an abortion. But she decided to have the child.', 'After his birth, doctors thought he wouldn’t live more than 15 years.', 'His encouraging mom managed to change his classmates’ views about him.'],
        ans: '1. F. ...she decided to have the child.', hint: { en: 'What did doctors advise, and what did she do?', da: 'شنو نصحو الأطباء وشنو دارت هي؟' }, steps: [['Doctors: abortion. She: “But she decided to have the child.”', ''], ['False.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Ghanim uses a wheelchair to move around.', tf: false, ev: [1, 'insisted on moving around on his hands.'],
        opts: ['All the people expected him to use a wheelchair, but he challenged them and insisted on moving around on his hands.', 'This disease affects the lower parts of the body.', 'He decided to overcome obstacles with positivity.'],
        ans: '2. F… moving around on his hands.', hint: { en: 'People expected a wheelchair. What did he do?', da: 'الناس توقعو كرسي متحرك. شنو دار هو؟' }, steps: [['“insisted on moving around on his hands.”', ''], ['False.', '']] }
    ] },
    { id: 'C', head: 'C. ANSWER THE FOLLOWING QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How did Ghanim play football with his friends?', ev: [2, 'with shoes on his hands instead of his feet.'],
        opts: ['With shoes on his hands instead of his feet.', 'In a wheelchair with his school friends.', 'Only as a goalkeeper sitting on the ground.'], ans: '1. …with shoes on his hands instead of his feet.',
        hint: { en: 'Find “football” in paragraph 2.', da: 'قلب على “football” فالفقرة 2.' }, steps: [['“with shoes on his hands instead of his feet.”', '']] },
      { id: 'C2', kind: 'pick2', pts: 1, lesson: 'Comprehension questions', q: 'List two challenges Ghanim faced in his schooling.', ev: [3, 'because of bullying from his classmates. Moreover, many schools refused to admit him.'],
        opts: ['Bullying from his classmates', 'Many schools refused to admit him', 'His mom did not support him', 'He failed his bachelor’s degree'],
        ans: '2. …bullying from his classmates / many schools refused to admit him / difficulty to integrate (accept any two of these) (0.5 pt each)',
        hint: { en: 'Paragraph 3, first two sentences.', da: 'الفقرة 3، أول جوج جمل.' }, steps: [['bullying / schools refused to admit him / difficulty to integrate.', 'Any two.']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Why was Ghanim given an award at the Arab Social Media Influencer Summit?', ev: [4, 'for the popularity of his Instagram account.'],
        opts: ['For the popularity of his Instagram account.', 'For climbing Mount Everest.', 'For his speech with Morgan Freeman.'], ans: '3. for the popularity of his Instagram account.',
        hint: { en: 'Find “Summit” in paragraph 4.', da: 'قلب على “Summit” فالفقرة 4.' }, steps: [['“won a youth award … for the popularity of his Instagram account.”', '']] }
    ] },
    { id: 'D', head: 'D. FILL IN THIS CHART WITH INFORMATION FROM THE TEXT. (1.5 pts)', rule: 'chart', items: [
      half('D1', '2014 → …', [4, 'He was also named Ambassador of Peace in 2014.'], ['Ghanim was nominated the Ambassador of Peace.', 'Ghanim won a youth award on Instagram.', 'Ghanim started his bachelor’s degree.'], 'Ghanim was nominated the Ambassador of Peace.', 'Chart / figures', 'Find “2014”.', 'قلب على “2014”.'),
      half('D2', '1.4 → …', [4, '1.4 M subscribers on YouTube'], ['The number of subscribers to Ghanim’s YouTube channel', 'The number of Ghanim’s followers on Instagram', 'The number of people at the opening ceremony'], 'The number of subscribers to Ghanim’ s YouTube channel', 'Chart / figures', '1.4 M on which platform?', '1.4 M فأشمن منصة؟'),
      half('D3', '2022 → …', [4, 'He also won the Social Entrepreneur of the Year award in 2022.'], ['Ghanim won the award of the Social Entrepreneur of the Year.', 'Ghanim shared the stage with Morgan Freeman in Qatar.', 'Ghanim was named Ambassador of Peace by the UN.'], 'Ghanim won the award of the Social Entrepreneur of the Year.', 'Chart / figures', 'Find “2022” in paragraph 4 (not paragraph 1).', 'قلب على “2022” فالفقرة 4.')
    ] },
    { id: 'E', head: 'E. COMPLETE THESE SENTENCES WITH IDEAS FROM THE TEXT. (3 pts)', rule: 'comp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Swimming and playing ice-hockey are …', ev: [2, 'He also learned to swim and do judo. Later on, he took up scuba diving, ice-hockey and mountain climbing.'],
        opts: ['examples of sports Ghanim practises.', 'Ghanim’s jobs as a diplomat.', 'the awards Ghanim won in 2022.'], ans: '1.examples of sports Ghanim practises',
        hint: { en: 'What are they? Look at the list in paragraph 2.', da: 'شنو هوما؟ شوف اللائحة فالفقرة 2.' }, steps: [['They are examples of sports he practises.', 'Name the category of the examples.']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Climbing Mount Everest and becoming a prime minister are …', ev: [2, 'His dream is to climb Mount Everest.'],
        opts: ['Ghanim’s dreams / ambitions.', 'Ghanim’s past achievements.', 'examples of his school subjects.'], ans: '2. Ghanim’s dreams/ambitions.',
        hint: { en: '“His dream is …” / “His ambition is …”', da: '“His dream is …” / “His ambition is …”' }, steps: [['dream (paragraph 2) + ambition (paragraph 3).', '']] },
      { id: 'E3', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'In their World Cup speech, Freeman and Ghanim showed the importance of …', ev: [5, 'With tolerance and respect, we can live together in one big home,'],
        opts: ['tolerance, coexistence and respect.', 'money, fame and millions of followers on social media.', 'sport, health and modern medicine in Qatar.'], ans: '3. tolerance, coexistence and respect. (accept any of these)',
        hint: { en: 'Read Ghanim’s message in paragraph 5.', da: 'قرا رسالة Ghanim فالفقرة 5.' }, steps: [['“With tolerance and respect, we can live together in one big home”', '']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'accept (paragraph 3)', ev: [3, 'admit'], opts: ['admit', 'integrate', 'change', 'refuse'], ans: '1. admit',
        hint: { en: 'many schools refused to … him', da: 'many schools refused to … him' }, steps: [['admit = accept (a student).', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'famous (paragraph 5)', ev: [5, 'renowned'], opts: ['renowned', 'beautiful', 'whole', 'greater'], ans: '2.renowned',
        hint: { en: 'the … Hollywood actor', da: 'the … Hollywood actor' }, steps: [['renowned = famous.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'them (paragraph 1)', ev: [1, 'he challenged _them_'], opts: ['(all) the people', 'doctors', 'his parents'], ans: '1. (all) the people',
        hint: { en: 'Who expected him to use a wheelchair?', da: 'شكون توقع يستعمل كرسي متحرك؟' }, steps: [['“all the people expected him … but he challenged them”', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'The young man (paragraph 4)', ev: [4, '_The young man_ has become so popular'], opts: ['Ghanim', 'Morgan Freeman', 'a follower'], ans: '2. Ghanim',
        hint: { en: 'Who is popular on Instagram?', da: 'شكون مشهور ف Instagram؟' }, steps: [['The young man = Ghanim.', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE CORRECT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'advances - equity - healthy - global - ethnic - backgrounds', items: [
      { id: 'LA1', po: [3, 0, 4, 1, 5, 2], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'Our society has made significant progress in gender ______.', opts: bank('equity'), ans: '1. equity', hint: { en: 'gender ______ = fairness between men and women.', da: 'gender ______ = الإنصاف بين الرجال والنساء.' }, steps: [['gender equity.', '']] },
      { id: 'LA2', po: [3, 1, 4, 0, 5, 2], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'The Covid-19 pandemic caused a ______ education crisis.', opts: bank('global'), ans: '2. global', hint: { en: 'A crisis all over the world.', da: 'أزمة فالعالم كامل.' }, steps: [['a global crisis.', '']] },
      { id: 'LA3', po: [3, 1, 4, 2, 5, 0], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'Children from disadvantaged ______ drop out of school earlier.', opts: bank('backgrounds'), ans: '3. backgrounds', hint: { en: 'disadvantaged + plural noun.', da: 'disadvantaged + اسم جمع.' }, steps: [['disadvantaged backgrounds = poor families.', '']] },
      { id: 'LA4', po: [0, 1, 4, 2, 5, 3], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'Medicine has developed greatly thanks to ______ in science and technology.', opts: bank('advances'), ans: '4. advances', hint: { en: 'thanks to + noun: progress.', da: 'thanks to + اسم: التقدم.' }, steps: [['advances in science = progress.', '']] }
    ] },
    { id: 'LB', head: 'B. PUT THE WORDS IN BRACKETS IN THE CORRECT FORM. (1 pt)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'The production of electric cars will contribute to the (eliminate) ______ of the use of fossil fuels in the future.', opts: ['elimination', 'eliminate', 'eliminated', 'eliminating'], ans: '1.elimination',
        hint: { en: 'the + noun + of.', da: 'the + اسم + of.' }, steps: [['eliminate → elimination.', '']] },
      { id: 'LB2', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'Artificial intelligence is evolving (rapid) ______.', opts: ['rapidly', 'rapid', 'rapidity', 'rapids'], ans: '2. rapidly',
        hint: { en: 'Describes the verb “evolving”.', da: 'كتوصف الفعل “evolving”.' }, steps: [['verb + adverb (-ly).', '']] }
    ] },
    { id: 'LC', head: 'C. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'tense', items: [
      { id: 'LC1', kind: 'mcq', pts: 0.5, lesson: 'Gerund / infinitive', q: 'I enjoy (go) ______ to the malls on the weekend.', opts: ['going', 'to go', 'go'], ans: '1. going', hint: { en: 'enjoy + ?', da: 'enjoy + ؟' }, steps: [['enjoy + -ing.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 0.5, lesson: 'Gerund / infinitive', q: 'I use my mobile phone (send) ______ messages to my friends.', opts: ['to send', 'sending', 'send'], ans: '2.to send', hint: { en: 'Purpose: use X to + verb.', da: 'الهدف: use X to + فعل.' }, steps: [['to + verb = purpose.', '']] },
      { id: 'LC3', kind: 'mcq', pts: 0.5, lesson: 'Tenses', q: 'Bill (start) ______ his diet four months before he joined the gym last summer.', opts: ['had started', 'has started', 'starts'], ans: '3. had started/started', hint: { en: 'Before another past action.', da: 'قبل حدث آخر فالماضي.' }, steps: [['past perfect (past simple also accepted with “before”).', '']] },
      { id: 'LC4', kind: 'mcq', pts: 0.5, lesson: 'Wishes', q: 'I’m tired of travelling. My job requires going from one city to another every week. I wish I (can/change) ______ it.', opts: ['could change', 'can change', 'could have changed'], ans: '4.could change', hint: { en: 'A present wish → past form.', da: 'أمنية فالحاضر ← شكل الماضي.' }, steps: [['wish + could + verb (present situation).', '']] }
    ] },
    { id: 'LD', head: 'D. REWRITE THE SENTENCES AS SUGGESTED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LD1', kind: 'mcq', pts: 1, lesson: 'Cause & effect', q: 'The plane crashed because the weather was bad.\nBecause of …',
        opts: ['Because of the bad weather, the plane crashed.', 'Because of the weather was bad, the plane crashed.', 'Because of the plane crashed, the weather was bad.'], ans: '1… (the) bad weather/the fact that the weather was bad, the plane crashed.',
        hint: { en: 'Because of + noun.', da: 'Because of + اسم.' }, steps: [['the weather was bad → the bad weather.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'I missed the application deadline as I was not notified in advance.\nIf …',
        opts: ['If I had been notified in advance, I would not have missed the deadline.', 'If I was notified in advance, I will not miss the deadline.', 'If I hadn’t been notified in advance, I would have missed it.'],
        ans: '2. If I had been notified in advance, I would not have missed my application / would have applied/submitted my application..', hint: { en: 'Past facts → 3rd conditional.', da: 'وقائع فالماضي ← 3rd conditional.' }, steps: [['was not notified → had been notified; missed → would not have missed.', '']] },
      { id: 'LD3', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'The manager fired two workers for not respecting the rules.\nTwo workers …',
        opts: ['Two workers were fired (by the manager) for not respecting the rules.', 'Two workers fired by the manager for not respecting the rules.', 'Two workers was fired by the manager for not respecting the rules.'], ans: '3…were fired (by the manager).',
        hint: { en: 'Plural + past passive.', da: 'جمع + past passive.' }, steps: [['were fired.', '']] }
    ] },
    { id: 'LE', head: 'E. FILL IN THE GAPS WITH THE RIGHT WORDS FROM THE LISTS. (3 pts)', rule: 'rel', items: [
      { id: 'LE1', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'More responsibilities should be given to young people ______ show leadership skills.', opts: ['who', 'whose', 'which'], ans: '1. who', hint: { en: 'People + a verb.', da: 'ناس + فعل.' }, steps: [['who.', '']] },
      { id: 'LE2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'The police refused to ______ the crime committed last week.', opts: ['look into', 'look after', 'look down'], ans: '2. look into', hint: { en: 'Investigate.', da: 'يحقق فـ.' }, steps: [['look into = investigate.', '']] },
      { id: 'LE3', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Concession', q: 'The special effects in the movie were horrible. ______, we enjoyed it a lot.', opts: ['Nevertheless', 'Despite', 'Moreover'], ans: '3. Nevertheless', hint: { en: 'Contrast at the start of a sentence + comma.', da: 'تضاد فبداية الجملة + فاصلة.' }, steps: [['Nevertheless, = however.', 'Despite needs a noun; Moreover adds.']] }
    ] },
    { id: 'LF', head: 'F. CHOOSE THE APPROPRIATE RESPONSE. (2 pts)', rule: 'func', items: [
      { id: 'LF1', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Iliass: A lot of buildings were destroyed by the earthquake in Turkey.\nAli: ______', opts: ['Sorry to hear that!', 'Interesting!', 'Glad to hear that!'], ans: '1. b. (Sorry to hear that!)', hint: { en: 'Bad news.', da: 'خبر خايب.' }, steps: [['Responding to bad news.', '']] },
      { id: 'LF2', po: [0, 1, 2], kind: 'mcq', pts: 1, paper: true, lesson: 'Functions', q: 'Aicha: I bought this mobile from your store but it keeps freezing all the time.\nShop assistant: ______', opts: ['What do you think we should do?', 'I agree.', 'Absolutely.'], ans: '2. a. (What do you think we should do?)', hint: { en: 'A complaint → offer a solution.', da: 'شكاية ← اقتراح حل.' }, steps: [['Responding to a complaint.', '']] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES APPROPRIATELY. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'You: Can I borrow your car for two days?\nYour friend: ______', opts: ['Yes, of course. You can.', 'I totally agree with you.', 'Sorry to hear that!'], ans: '1. Your friend: Yes, of course. / For sure. Yes, you can. / I’m sorry I need it these days. / I’m sorry you can’t.',
        hint: { en: 'A request → accept or refuse.', da: 'طلب ← قبل ولا ارفض.' }, steps: [['Yes, of course. / I’m sorry, I need it these days.', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'Sam: I think it’s not good for parents to argue in front of their kids.\nNada: ______', opts: ['I totally agree with you. It could affect the kids’ personality negatively.', 'Thank you so much for inviting me and my family to your house last weekend.', 'Yes, of course. You can borrow my car for two days if you need it.'],
        ans: '2.  Nada: I totally agree with you. It could affect the kids personality negatively.', hint: { en: 'An opinion → agree / disagree + reason.', da: 'رأي ← وافق / ارفض + سبب.' }, steps: [['I totally agree with you. + reason.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nNowadays, some people prefer to work from home for many reasons. First, …',
        models: ['Nowadays, some people prefer to work from home for many reasons. First, working from home allows individuals to have a flexible schedule. They can choose the hours that suit them best, which can lead to better work-life balance. Second, it eliminates the need for commuting to the office, saving time and reducing stress. Third, people often find that working in a comfortable and familiar environment boosts their productivity. Overall, the option to work from home offers convenience and personalized work arrangements.'],
        hint: { en: 'Reasons: flexible hours, no transport, comfort, family time.', da: 'أسباب: ساعات مرنة، بلا تنقل، الراحة، الوقت مع العائلة.' },
        steps: [['Keep the start; reason 1 after “First,”.', ''], ['Second, Third, Overall.', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        q: 'TASK 2: (6 pts) Write an article about the rules you have in your school. Which rules do you like and which ones you don’t? (Example of rules: Students mustn’t use their mobiles in the classroom.)',
        models: ['Navigating School Rules: What Works and What Doesn\'t\nSchool rules are a part of our daily life, shaping our experiences and interactions within the educational environment. Let\'s take a closer look at some rules in my school, exploring what works well and what might be a bit challenging.\nOne rule that I appreciate is the ban on using mobile phones in the classroom. This ensures that everyone focuses on the lesson, and it reduces distractions. It helps create a more engaging learning environment, and I find that I can understand the topics better when there are fewer interruptions.\nOn the other hand, there\'s a rule about not wearing hats in the classroom that I find a bit puzzling. I understand the importance of respecting the learning space, but sometimes a hat can be helpful, especially on a bad hair day or when the sunlight is streaming through the windows. It\'s a rule I don\'t quite get, but I try to follow it.\nAnother rule that I appreciate is the emphasis on punctuality. Being on time for classes helps everyone start the day smoothly, and it sets a positive tone. It\'s a simple rule, but it makes a big difference in maintaining a structured and organized school day.\nHowever, the rule about not chewing gum in class seems a bit strict. I understand the importance of not making a mess, but sometimes chewing gum helps me stay focused. It\'s a rule I might not completely agree with, but I try to follow it to avoid any trouble.\nIn conclusion, school rules play a crucial role in maintaining order and creating a positive learning environment. While some rules might seem a bit challenging, it\'s essential to understand the reasons behind them. Overall, a balance between structure and flexibility can contribute to a harmonious school experience.'],
        hint: { en: 'Two blocks: rules you like (+ why), rules you don’t like (+ why). Rules use must / mustn’t / have to.', da: 'جوج أجزاء: القوانين اللي كتعجبك (+ علاش)، واللي ما كتعجبكش (+ علاش).' },
        steps: [['Title + introduction.', ''], ['Rules I like … / On the other hand, rules I don’t like …', ''], ['Conclusion.', '']] }
    ] }
  ]
};
})();
