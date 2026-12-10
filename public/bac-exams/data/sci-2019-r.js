/* Bac English · Scientific & technical streams · 2019 · Rattrapage. Source: Bac Exams\Sciences.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var IDEAS = ['Robots will replace humans in many jobs.', 'Activists are worried about the future of artificial intelligence.', 'Robots may develop self thinking abilities.', 'Sophia looks like a human.'];
var FN = ['apologizing', 'asking for advice', 'asking for clarification', 'making a request'];
function pick(list, order) { return order.map(function (i) { return list[i]; }); }
window.EXAMS['sci-2019-r'] = {
  track: 'sci', year: 2019, session: 'Rattrapage',
  title: 'Sophia the Robot',
  text: [
    { p: 1, t: 'Sophia smiles, blinks her eyes and tells a joke. You might think she was a human. You would only know she was a robot when you saw the cables at the back of her head. _The humanoid robot_ was created by Hanson Robotics. Sophia has artificial intelligence (AI). Her brain is a computer made of electronic components. She spoke in Geneva to people meeting at a conference to discuss how artificial intelligence can be used to help humans.' },
    { p: 2, t: 'Over the years, machines and robots have changed how things are made. Fewer human workers are now needed to make things like cars or other products. David Hanson who made Sophia is a scientist. He agreed that fewer people will be needed for some types of work and that AI can be helpful. For example, it can help in health care and education in areas where there are not enough doctors and teachers. Robots can treat people who are sick and can teach with the knowledge of a computer.' },
    { p: 3, t: 'Still, there are fears that humans could lose control of the robots. Salil Shetty is the leader of Amnesty International, a group that works to protect human rights in 150 countries. At the conference, he warned that technology must be used only for good reasons. He said that artificial intelligence is still a mystery. Shetty is worried about using artificial intelligence as a weapon, or “killer robots”.' },
    { p: 4, t: 'Right now, Sophia does not really understand what she is. But Hanson said robots might be able to think for _themselves_ in the future. This could be dangerous. One day robots might realize that they do not like working for humans. Hanson said we must learn how "to make the machines care for us." Bill Gates and Elon Musk, along with other experts, have supported the use of AI on condition that it benefits rather than destroys humanity.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. MATCH EACH PARAGRAPH WITH ITS CORRESPONDING IDEA. The first one is given (1. d). (3 pts)', rule: 'paras', items: [
      { id: 'A2', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'Paragraph 2 → …', ev: [2, 'Fewer human workers are now needed to make things like cars or other products.'],
        opts: pick(IDEAS, [0, 1, 2]), ans: '2. b',
        hint: { en: 'Paragraph 2: fewer human workers are needed.', da: 'الفقرة 2: خاص عدد أقل من العمال.' },
        steps: [['Key sentence: “Fewer human workers are now needed …”', 'Fewer workers needed = robots replace humans.'], ['2 → b. Robots will replace humans in many jobs.', '']] },
      { id: 'A3', key: 'a', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'Paragraph 3 → …', ev: [3, 'Still, there are fears that humans could lose control of the robots.'],
        opts: pick(IDEAS, [1, 0, 2]), ans: '3. a', paper: true,
        hint: { en: 'Paragraph 3: who is worried? Amnesty International = activists.', da: 'الفقرة 3: شكون قلقان؟ Amnesty International = ناشطين.' },
        steps: [['“there are fears … Shetty is worried about …”', 'Amnesty International protects human rights: activists.'], ['3 → a. Activists are worried about the future of artificial intelligence.', '']] },
      { id: 'A4', kind: 'mcq', pts: 1, lesson: 'Main ideas of paragraphs', q: 'Paragraph 4 → …', ev: [4, 'robots might be able to think for _themselves_ in the future.'],
        opts: pick(IDEAS, [2, 0, 1]), ans: '4. c',
        hint: { en: '“think for themselves” = self thinking.', da: '“think for themselves” = التفكير الذاتي.' },
        steps: [['“robots might be able to think for themselves in the future”', ''], ['4 → c. Robots may develop self thinking abilities.', '']] }
    ] },
    { id: 'B', head: 'B. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'B1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'The Geneva conference was about the possible benefits of artificial intelligence.', tf: true,
        ev: [1, 'to discuss how artificial intelligence can be used to help humans.'],
        opts: ['She spoke in Geneva to people meeting at a conference to discuss how artificial intelligence can be used to help humans.', 'Shetty is worried about using artificial intelligence as a weapon.', 'Over the years, machines and robots have changed how things are made.'],
        ans: 'T: …how artificial intelligence can be used to help humans.',
        hint: { en: 'Find “Geneva” and read what the conference was for.', da: 'قلب على “Geneva” وقرا علاش كان المؤتمر.' },
        steps: [['“a conference to discuss how artificial intelligence can be used to help humans.”', 'help humans = benefits.'], ['True.', '']] },
      { id: 'B2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Shetty wants technology to be used for the good of humanity.', tf: true,
        ev: [3, 'he warned that technology must be used only for good reasons.'],
        opts: ['At the conference, he warned that technology must be used only for good reasons.', 'He said that artificial intelligence is still a mystery.', 'Still, there are fears that humans could lose control of the robots.'],
        ans: 'T: …used only for good reasons.',
        hint: { en: 'What did Shetty warn about? Paragraph 3.', da: 'شنو حذر منو Shetty؟ الفقرة 3.' },
        steps: [['“technology must be used only for good reasons.”', ''], ['True.', '']] },
      { id: 'B3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Sophia is aware that she is a robot.', tf: false,
        ev: [4, 'Right now, Sophia does not really understand what she is.'],
        opts: ['Right now, Sophia does not really understand what she is.', 'You would only know she was a robot when you saw the cables at the back of her head.', 'Her brain is a computer made of electronic components.'],
        ans: 'F: Sophia does not really understand what she is.',
        hint: { en: '“aware” = understands. First sentence of paragraph 4.', da: '“aware” = فاهمة. أول جملة فالفقرة 4.' },
        steps: [['“Sophia does not really understand what she is.”', 'not understand = not aware.'], ['False.', '“You would only know she was a robot” is about US knowing, not her.']] }
    ] },
    { id: 'C', head: 'C. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Who designed Sophia?', ev: [1, '_The humanoid robot_ was created by Hanson Robotics.'],
        opts: ['Hanson Robotics / David Hanson.', 'Salil Shetty.', 'Bill Gates and Elon Musk.'], ans: 'Hanson Robotics /David Hanson.',
        hint: { en: '“designed” = “created / made”.', da: '“designed” = “created / made”.' }, steps: [['“created by Hanson Robotics” / “David Hanson who made Sophia”', '']] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How can robots help in health care?', ev: [2, 'Robots can treat people who are sick'],
        opts: ['Robots can treat people who are sick.', 'Robots can build hospitals in poor areas.', 'Robots can protect human rights.'], ans: 'Robots can treat people who are sick.',
        hint: { en: 'End of paragraph 2.', da: 'آخر الفقرة 2.' }, steps: [['“Robots can treat people who are sick”', '']] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What does Bill Gates think about artificial intelligence?', ev: [4, 'have supported the use of AI on condition that it benefits rather than destroys humanity.'],
        opts: ['He supports the use of AI (on condition that it benefits rather than destroys humanity).', 'He thinks AI is a mystery and must be stopped because it may destroy humanity.', 'He thinks robots should replace all doctors and teachers in poor areas.'],
        ans: 'He supports the use of AI (on condition that it benefits rather than destroys humanity).',
        hint: { en: 'Last sentence of the text.', da: 'آخر جملة فالنص.' }, steps: [['“Bill Gates … have supported the use of AI on condition that it benefits rather than destroys humanity.”', 'on condition that = only if.']] }
    ] },
    { id: 'D', head: 'D. PICK OUT FROM THE TEXT AN EXPRESSION OR A SENTENCE WHICH SHOWS THAT (2 pts)', rule: 'pick', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'we don’t know everything about artificial intelligence', ev: [3, 'artificial intelligence is still a mystery.'],
        opts: ['artificial intelligence is still a mystery.', 'there are fears that humans could lose control of the robots.', 'Her brain is a computer made of electronic components.'],
        ans: 'artificial intelligence is still a mystery.', hint: { en: 'a mystery = something we don’t understand.', da: 'a mystery = حاجة ما فاهمينهاش.' }, steps: [['“He said that artificial intelligence is still a mystery.”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Pick out', q: 'robots may one day become independent', ev: [4, 'robots might be able to think for _themselves_ in the future.'],
        opts: ['robots might be able to think for themselves in the future.', 'Robots can treat people who are sick and can teach.', 'Sophia does not really understand what she is right now.'],
        ans: 'robots might be able to think for themselves in the future.', hint: { en: 'independent = think for themselves.', da: 'independent = يفكرو براسهم.' }, steps: [['“robots might be able to think for themselves in the future.”', '']] }
    ] },
    { id: 'E', head: 'E. FIND IN THE TEXT THE OPPOSITE OF: (2 pts)', rule: 'opp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'natural (paragraph 1) ≠ …', ev: [1, 'artificial'],
        opts: ['artificial', 'electronic', 'humanoid', 'human'], ans: '1. artificial',
        hint: { en: 'An adjective in paragraph 1 that means made by people.', da: 'صفة فالفقرة 1 معناها مصنوع من طرف الإنسان.' }, steps: [['natural ≠ artificial.', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'safe (paragraph 4) ≠ …', ev: [4, 'dangerous'],
        opts: ['dangerous', 'able', 'humanity', 'right'], ans: '2. dangerous',
        hint: { en: '“This could be …”', da: '“This could be …”' }, steps: [['“This could be dangerous.”', 'safe ≠ dangerous.']] }
    ] },
    { id: 'F', head: 'F. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'The humanoid robot (paragraph 1)', ev: [1, '_The humanoid robot_ was created'],
        opts: ['Sophia', 'David Hanson', 'a computer'], ans: '1. Sofia', hint: { en: 'Which robot is the text about?', da: 'أشمن روبو كيهضر عليه النص؟' }, steps: [['The humanoid robot = Sophia.', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'themselves (paragraph 4)', ev: [4, 'think for _themselves_'],
        opts: ['robots', 'humans', 'experts'], ans: '2. robots', hint: { en: 'themselves = the same subject as the sentence.', da: 'themselves = نفس فاعل الجملة.' }, steps: [['“robots might be able to think for themselves”', 'A reflexive pronoun refers to the subject.']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'placement - reader - service - management - centre', items: [
      { id: 'LA1', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Note taking and time ______ are necessary skills for university students.', opts: ['management', 'placement', 'reader', 'service', 'centre'], ans: '1. management',
        hint: { en: 'time ______ = organising your time.', da: 'time ______ = تنظيم الوقت.' }, steps: [['time management.', '']] },
      { id: 'LA2', po: [2, 3, 0, 1, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary', q: 'Helping old people in hospitals is part of community ______.', opts: ['service', 'management', 'placement', 'reader', 'centre'], ans: '2. service',
        hint: { en: 'Volunteer work = community …', da: 'العمل التطوعي = community …' }, steps: [['community service.', '']] }
    ] },
    { id: 'LB', head: 'B. REPLACE THE UNDERLINED WORDS WITH APPROPRIATE PHRASAL VERBS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'called for - came back - found out - went through - left behind', items: [
      { id: 'LB1', po: [1, 3, 2, 0, 4], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'Suzan _suffered from_ a terrible experience when her husband died in the factory fire.', opts: ['went through', 'called for', 'found out', 'came back', 'left behind'], ans: '1. went through',
        hint: { en: 'go through = experience something difficult.', da: 'go through = عاش تجربة صعيبة.' }, steps: [['suffered from (past) → went through.', 'Keep the past tense.']] },
      { id: 'LB2', po: [2, 0, 3, 1, 4], kind: 'mcq', pts: 1, lesson: 'Phrasal verbs', q: 'The kids were sleeping when their father _returned_ home.', opts: ['came back', 'went through', 'called for', 'found out', 'left behind'], ans: '2. came back',
        hint: { en: 'return = come …', da: 'return = come …' }, steps: [['returned → came back.', '']] }
    ] },
    { id: 'LC', head: 'C. PUT THE VERBS IN BRACKETS IN THE RIGHT TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'By the end of this century, machines (replace) ______ workers in many jobs.', opts: ['will have replaced', 'have replaced', 'replaced'], ans: '1. will have replaced',
        hint: { en: 'By the end of + future time.', da: 'By the end of + وقت فالمستقبل.' }, steps: [['future perfect: will have + V3.', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'Where (you/spend) ______ your next summer vacation?', opts: ['will you spend', 'did you spend', 'have you spent'], ans: '2. will you spend/ are you going to spend/are you spending',
        hint: { en: '“next summer” = future question.', da: '“next summer” = سؤال فالمستقبل.' }, steps: [['Future question: will you spend / are you going to spend.', '']] }
    ] },
    { id: 'LD', head: 'D. FILL IN THE GAPS WITH THE APPROPRIATE WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LD1', po: [1, 2, 0], kind: 'mcq', pts: 1, lesson: 'Relative pronouns', q: 'I downloaded the video ______ gained millions of likes on YouTube.', opts: ['which', 'whom', 'whose'], ans: '1. which',
        hint: { en: 'A thing + a verb (gained).', da: 'حاجة + فعل (gained).' }, steps: [['thing as subject → which.', '']] },
      { id: 'LD2', po: [1, 0, 2], kind: 'mcq', pts: 1, lesson: 'Modals', q: 'I’ll email you the questionnaire to fill in online; you ______ print it.', opts: ['needn’t', 'can’t', 'wouldn’t'], ans: '2. needn’t',
        hint: { en: 'Online → printing is not necessary.', da: 'أونلاين ← الطباعة ماشي ضرورية.' }, steps: [['needn’t = it is not necessary.', '']] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES BEGINNING WITH THE WORDS GIVEN. (3 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Conditionals', q: 'The employees stopped working because they didn’t get their salaries.\nThe employees wouldn’t have stopped working if …',
        opts: ['… if they had got their salaries.', '… if they got their salaries.', '… if they hadn’t got their salaries.'], ans: '. . . they had got their salaries.',
        hint: { en: '3rd conditional: if + had + V3; change negative to positive.', da: '3rd conditional: if + had + V3؛ بدل النفي للإثبات.' }, steps: [['didn’t get → had got.', '']] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: '“Let’s take a selfie with our star!”\nFouad suggested …',
        opts: ['Fouad suggested taking a selfie with their star.', 'Fouad suggested to take a selfie with their star.', 'Fouad suggested let’s take a selfie with our star.'], ans: '2. . .taking . . ./that we take. . .',
        hint: { en: 'suggest + -ing / that + clause.', da: 'suggest + -ing / that + جملة.' }, steps: [['suggested taking … / suggested that we take …', '']] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'Our school collected donations for a charity association.\nDonations …',
        opts: ['Donations were collected for a charity association by our school.', 'Donations was collected for a charity association by our school.', 'Donations collected for a charity association by our school.'], ans: '3. Donations were collected. . .',
        hint: { en: 'Plural + past simple passive.', da: 'جمع + past simple passive.' }, steps: [['donations → were collected.', '']] }
    ] },
    { id: 'LF', head: 'F. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. apologizing · b. asking for advice · c. asking for clarification · d. making a request', items: [
      { id: 'LF1', po: [1, 2, 0, 3], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“What do you mean by Virtual Reality?”', opts: pick(FN, [2, 0, 1, 3]), ans: '1. c (asking for clarification)', hint: { en: 'What do you mean by …?', da: 'What do you mean by …?' }, steps: [['= asking for clarification.', '']] },
      { id: 'LF2', po: [1, 2, 3, 0], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Would you please send me the application form?”', opts: pick(FN, [3, 0, 1, 2]), ans: '2. d (making a request)', hint: { en: 'Would you please …?', da: 'Would you please …?' }, steps: [['= making a request.', '']] },
      { id: 'LF3', po: [0, 1, 2, 3], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“I’m really sorry; it’s all my fault.”', opts: pick(FN, [0, 1, 2, 3]), ans: '3. a (apologizing)', hint: { en: 'sorry + my fault', da: 'sorry + my fault' }, steps: [['= apologizing.', '']] },
      { id: 'LF4', po: [1, 0, 2, 3], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '“Do you think I should call them now?”', opts: pick(FN, [1, 0, 2, 3]), ans: '4. b (asking for advice)', hint: { en: 'Do you think I should …?', da: 'Do you think I should …?' }, steps: [['= asking for advice.', '']] }
    ] },
    { id: 'LG', head: 'G. WRITE APPROPRIATE RESPONSES TO THE FOLLOWING SITUATIONS. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: What do you think of wearing the school uniform?\nB: ______', opts: ['I think it’s a good idea. I really like it.', 'I’m really sorry. It’s all my fault.', 'Yes, of course. Here you are, take it.'],
        ans: '1. I think it’s a good idea. I really like it.', hint: { en: 'Asked for your opinion → give it.', da: 'سولوك على رأيك ← عطيه.' }, steps: [['Giving an opinion: I think … / In my opinion …', '']] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: I’m sorry to say it; your room service is not that good!\nB: ______', opts: ['We’re sorry to hear that. How can we make it up to you?', 'Thank you so much! We are glad you enjoyed it.', 'Never mind, it doesn’t matter at all to us.'],
        ans: '2. We’re sorry to hear that. How can we make it up to you?', hint: { en: 'A complaint → apologise and offer to fix it.', da: 'شكاية ← اعتذر واقترح الحل.' }, steps: [['Responding to a complaint: We’re sorry … How can we make it up to you?', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph about the person you like most.\nThe person I like most is …',
        models: ['The person I like most is my mother. First, she is very kind and helpful. She always takes care of me when I am sick, and she gives me good advice. In addition, she is very patient and never gets angry easily. For example, when I make a mistake at school, she explains what I should do instead of getting angry. Moreover, she is very hardworking. She wakes up early every day to prepare food and help my family. That is why I love and respect her very much.',
                 'The person I like most is my father. First, he is very kind and generous. He always helps me with my homework and gives me good advice. In addition, he is very patient and never gets angry quickly. For example, when I make a mistake, he explains what I should do to improve. Moreover, he is very hardworking. He wakes up early every day to work and support our family. That is why I love and respect him very much.'],
        hint: { en: 'Name the person, then 3 qualities, each with an example.', da: 'سمي الشخص، ومن بعد 3 ديال الصفات مع مثال لكل وحدة.' },
        steps: [['The person I like most is my …', ''], ['Qualities (kind, patient, hardworking) + examples with linkers.', ''], ['That is why I love and respect …', '']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · article', task: 2,
        models: ['The Day I Volunteered\nVolunteering has been an incredible journey for me, allowing me to contribute positively to our community. Recently, I joined a local initiative to clean up our neighborhood park. We gathered as a team and picked up litter, painted benches, and planted flowers. It felt amazing to see the park transform into a cleaner, more welcoming space for everyone.\nThis experience taught me the importance of teamwork and responsibility. I realized how small actions, like picking up trash, can make a big difference in creating a better environment. Moreover, working alongside other volunteers helped me build new friendships and develop a sense of unity within our community.\nVolunteering also provided me with a sense of fulfillment. Seeing the smiles on people\'s faces as they enjoyed the revitalized park warmed my heart. Additionally, this experience taught me valuable life skills, such as time management and leadership, which I believe will be beneficial in my future endeavors.\nOverall, engaging in voluntary work has been an enriching experience, allowing me to make a meaningful impact while growing as an individual. I encourage everyone to embrace volunteering as it not only helps our community but also nurtures personal growth and empathy.'],
        q: 'TASK 2: (6 pts) Many young people participate in voluntary work as an act of good citizenship.\nWrite an article for your school magazine about your experience in voluntary work. What did you do? How did you help the community? How did you benefit from this experience?',
        flag: 'The model in the book for this task is about travelling (“How Travelling Can Be Beneficial to Young People”), not voluntary work. The model shown is the book’s model for the same task in Human Sciences 2019 Rattrapage.',
        hint: { en: 'Answer the 3 questions in the past: what you did, how you helped, what you gained.', da: 'جاوب على 3 ديال الأسئلة فالماضي: شنو درتي، كيفاش عاونتي، شنو ربحتي.' },
        steps: [['Title + introduction (voluntary work = good citizenship).', ''], ['Paragraph per question: What did you do? How did you help? How did you benefit?', 'Past tenses: it is your experience.'], ['Conclusion: encourage others.', '']] }
    ] }
  ]
};
})();
