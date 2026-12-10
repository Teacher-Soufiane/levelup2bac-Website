/* Bac English · Human Sciences · 2019 · Normale. Source: Bac Exams\Human Sciences streams.docx. ans = teacher's correction word for word. */
window.EXAMS = window.EXAMS || {};
(function () {
var FN = ['suggesting', 'expressing lack of understanding', 'expressing regret', 'complaining', 'making a request'];
function fn(order) { return order.map(function (i) { return FN[i]; }); }
var BANK = ['resources', 'gender', 'children', 'skilled', 'machines', 'sustainable', 'population'];
function bank(first) { return [first].concat(BANK.filter(function (w) { return w !== first; }).slice(0, 4)); }
function half(id, q, ev, opts, ans, en, da) { return { id: id, kind: 'mcq', pts: 0.5, lesson: 'Chart / figures', q: q, ev: ev, opts: opts, ans: ans, hint: { en: en, da: da }, steps: [['“' + ev[1] + '”', '']] }; }
window.EXAMS['hum-2019-n'] = {
  track: 'hum', year: 2019, session: 'Normale',
  title: 'Tommy and the Drum Works Project',
  text: [
    { p: 1, t: 'Tommy, aged 15, is studying music and loves composing his own. It’s a real change from a few years ago when he had discipline problems and was excluded from school several times. The Drum Works project has given him space for his creativity and helped him stay out of trouble. Tommy attends the Warren School, where the Drum Works project has been running for the last three years. He’s been involved in the project since he was 12. “I was a real troublemaker,” says Tommy. “But then I got invited to Drum Works, and it really helped me.”' },
    { p: 2, t: 'There are about 100 students in the Drum Works project. They attend their sessions at lunchtime and play music in groups of 20. Each person plays his own preferable instrument. Instead of playing an already prepared music, the young people create their own collaboratively, based on the styles they enjoy.' },
    { p: 3, t: 'Tommy now plays the drums even outside the music sessions. “I used to play the trumpet, but I got bored of it, now I play the drums,” he says. “The project members are really helpful. If you can’t play well, _they_ are not going to judge you for the mistakes; they’ll teach you till you know how to do it. I picked music from the school project, and now I can write my own music. Drum Works has helped me get more inspiring ideas.”' },
    { p: 4, t: 'Susie, a music teacher, remembers the change she saw in Tommy. “His behavior changed gradually. Tommy’s confidence improved as he realized that he’s talented at something,” she says. “His patience and concentration improved too as he was trying to perfect his skills. He spent his lunchtimes in the music department practicing his best tunes. He enjoyed coming to school”. His mum believes that drumming has transformed Tommy. “Without it I’m not sure if he would even still be in school,” she says.' },
    { p: 5, t: 'Tommy enjoyed making progress. He learnt that the only way to improve is to make mistakes and that it’s ok to make _them_. “Managing to go out and play in front of many people is my proudest moment. When I first started drumming, I had to play in front of the class and I was so scared! Now I’m confident with it. The music project has made of me a different person”.' }
  ],
  sections: [
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. CHOOSE THE BEST ANSWER. (1 pt)', rule: 'main', items: [
      { id: 'A1', po: [1, 2, 0], kind: 'mcq', pts: 1, paper: true, lesson: 'Main idea', q: 'This text is about',
        opts: ['how music has changed Tommy’s behavior.', 'how Tommy has created a music project.', 'what teacher Susie thinks about music.'], ans: 'The best answer is c (how music has changed Tommy’s behaviour.)',
        hint: { en: 'Before and after: what changed in Tommy?', da: 'قبل ومن بعد: شنو تبدل ف Tommy؟' }, steps: [['From troublemaker to confident musician: music changed his behavior.', 'Tommy did not create the project; Susie is one paragraph.']] }
    ] },
    { id: 'B', head: 'B. COMPLETE THE CHART WITH THE RIGHT INFORMATION FROM THE TEXT. (2 pts)', rule: 'chart', items: [
      half('B1', '15 → …', [1, 'Tommy, aged 15'], ['Tommy’s age (now)', 'Tommy’s age when he joined', 'The number of students in a group'], 'Tommy’s age (now)', 'Find “aged 15”.', 'قلب على “aged 15”.'),
      half('B2', '… → Tommy’s age when he joined the Drum Works project', [1, 'He’s been involved in the project since he was 12.'], ['12', '15', '20'], '12', 'since he was …', 'since he was …'),
      half('B3', '100 → …', [2, 'There are about 100 students in the Drum Works project.'], ['The number of students in the Drum Works project', 'The number of students in each music group', 'The number of people at Tommy’s first show'], 'The number of students in the Drum Works project',
        'Find “100” in paragraph 2.', 'قلب على “100” فالفقرة 2.'),
      half('B4', '… → The number of students in each music group', [2, 'play music in groups of 20.'], ['20', '100', '12'], '20', 'groups of …', 'groups of …')
    ] },
    { id: 'C', head: 'C. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'C1', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tommy was punished at school because of his bad behavior.', tf: true, ev: [1, 'he had discipline problems and was excluded from school several times.'],
        opts: ['It’s a real change from a few years ago when he had discipline problems and was excluded from school several times.', 'The Drum Works project has given him space for his creativity.', 'Tommy attends the Warren School.'],
        ans: '1. T. He had discipline problems and was excluded from school several times.', hint: { en: 'punished = excluded.', da: 'punished = مطرود.' }, steps: [['“had discipline problems and was excluded from school”', ''], ['True.', '']] },
      { id: 'C2', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Students join their music sessions in the evening.', tf: false, ev: [2, 'They attend their sessions at lunchtime'],
        opts: ['They attend their sessions at lunchtime and play music in groups of 20.', 'There are about 100 students in the Drum Works project.', 'Each person plays his own preferable instrument.'],
        ans: '2. F. They attend their sessions at lunchtime /He spent his lunchtimes in the music department.', hint: { en: 'evening or lunchtime?', da: 'العشية ولا وقت الغداء؟' }, steps: [['“at lunchtime”', ''], ['False.', '']] },
      { id: 'C3', kind: 'tf', pts: 1, lesson: 'True / False', q: 'Tommy is now able to compose his own music.', tf: true, ev: [3, 'now I can write my own music.'],
        opts: ['I picked music from the school project, and now I can write my own music.', 'I used to play the trumpet, but I got bored of it.', 'Tommy now plays the drums even outside the music sessions.'],
        ans: '3. T. “…now I can write my own music…”', hint: { en: 'compose = write music.', da: 'compose = يكتب الموسيقى.' }, steps: [['“now I can write my own music.”', ''], ['True.', '']] }
    ] },
    { id: 'D', head: 'D. ANSWER THESE QUESTIONS. (3 pts)', rule: 'q', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'Where did the Drum Works project start?', ev: [1, 'Tommy attends the Warren School, where the Drum Works project has been running for the last three years.'],
        opts: ['In the Warren School.', 'In a music club in London.', 'In Tommy’s house.'], ans: '1. In the Warren School.', hint: { en: 'Find “where the Drum Works project”.', da: 'قلب على “where the Drum Works project”.' }, steps: [['“the Warren School, where the Drum Works project has been running”', '']] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'What is the first musical instrument Tommy played?', ev: [3, 'I used to play the trumpet'],
        opts: ['The trumpet.', 'The drums.', 'The guitar.'], ans: '2. The trumpet.', hint: { en: '“used to” = in the past.', da: '“used to” = فالماضي.' }, steps: [['“I used to play the trumpet … now I play the drums”', '']] },
      { id: 'D3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions', q: 'How do the members of the Drum Works project help each other?', ev: [3, 'they’ll teach you till you know how to do it.'],
        opts: ['If you can’t play well, they’ll teach you how to do it.', 'They buy instruments for each other at lunchtime.', 'They judge each other’s mistakes in front of the class.'], ans: '3. If you can’t play well (they’re not going to judge you for the mistake), they’ll teach you …how to do it.',
        hint: { en: '“The project members are really helpful.” How?', da: '“The project members are really helpful.” كيفاش؟' }, steps: [['“If you can’t play well, they are not going to judge you …; they’ll teach you till you know how to do it.”', '']] }
    ] },
    { id: 'E', head: 'E. COMPLETE THESE SENTENCES WITH INFORMATION FROM THE TEXT. (2 pts)', rule: 'comp', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Tommy’s mum believes that without the Drum Works project, Tommy …', ev: [4, 'Without it I’m not sure if he would even still be in school,'],
        opts: ['wouldn’t even still be in school.', 'would play the trumpet.', 'would be a music teacher.'], ans: '1 … wouldn’t even still be in school…', hint: { en: 'Read his mum’s words.', da: 'قرا كلام ماماه.' }, steps: [['“Without it I’m not sure if he would even still be in school”', '']] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Sentence completion', q: 'Tommy feels very proud when …', ev: [5, 'Managing to go out and play in front of many people is my proudest moment.'],
        opts: ['he plays in front of many people.', 'his teacher gives him a good mark in music.', 'he plays the trumpet alone at home.'], ans: '2 …he manages to (go out and) play in front of many people.', hint: { en: 'Find “proudest”.', da: 'قلب على “proudest”.' }, steps: [['“Managing to go out and play in front of many people is my proudest moment.”', '']] }
    ] },
    { id: 'F', head: 'F. FIND IN THE TEXT WORDS OR PHRASES THAT MEAN THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'F1', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'favorite (paragraph 2)', ev: [2, 'preferable'], opts: ['preferable', 'prepared', 'own', 'collaboratively'], ans: '1. preferable', hint: { en: 'his own … instrument', da: 'his own … instrument' }, steps: [['preferable = favorite (here).', '']] },
      { id: 'F2', kind: 'mcq', pts: 1, lesson: 'Words in context', q: 'gifted (paragraph 4)', ev: [4, 'talented'], opts: ['talented', 'confident', 'patient', 'transformed'], ans: '2. talented', hint: { en: 'he’s … at something', da: 'he’s … at something' }, steps: [['talented = gifted.', '']] }
    ] },
    { id: 'G', head: 'G. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'G1', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'they (paragraph 3)', ev: [3, '_they_ are not going to judge you'], opts: ['(project) members', 'the drums', 'Tommy’s teachers'], ans: '1. (project) members', hint: { en: 'Read the sentence before.', da: 'قرا الجملة اللي قبل.' }, steps: [['“The project members are really helpful. If you can’t play well, they …”', '']] },
      { id: 'G2', kind: 'mcq', pts: 1, lesson: 'Reference words', q: 'them (paragraph 5)', ev: [5, 'it’s ok to make _them_'], opts: ['mistakes', 'people', 'drums'], ans: '2. mistakes', hint: { en: 'What is it OK to make?', da: 'شنو عادي نديروه؟' }, steps: [['“the only way to improve is to make mistakes and that it’s ok to make them.”', '']] }
    ] },
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. PUT THE VERBS IN BRACKETS IN THE CORRECT FORM OR TENSE. (2 pts)', rule: 'tense', items: [
      { id: 'LA1', kind: 'mcq', pts: 1, lesson: 'Tenses', q: 'When Meg joined us, we (already/agree) ______ on the date of the meeting.', opts: ['had already agreed', 'have already agreed', 'already agree'], ans: '1. had already agreed/', hint: { en: 'Before she joined.', da: 'قبل ما تجي.' }, steps: [['past perfect.', '']] },
      { id: 'LA2', kind: 'mcq', pts: 1, lesson: 'Reported speech', q: 'The police officer ordered the driver (stop) ______ and get out of the car.', opts: ['to stop', 'stopping', 'stop'], ans: '2. to stop', hint: { en: 'order + person + to + verb.', da: 'order + الشخص + to + فعل.' }, steps: [['ordered the driver to stop.', '']] }
    ] },
    { id: 'LB', head: 'B. TICK THE CORRECT SENTENCE. (2 pts)', rule: 'err', items: [
      { id: 'LB1', key: 'a', kind: 'mcq', pts: 1, paper: true, lesson: 'Conditionals', q: 'Which sentence is correct?', opts: ['If I had known Jamal before, we would have traveled together last summer.', 'If I know Jamal before, we would have traveled together last summer.'], ans: '1.a',
        hint: { en: 'would have traveled → which if-clause?', da: 'would have traveled ← أشمن if-clause؟' }, steps: [['3rd conditional: If + had + V3, would have + V3.', '']] },
      { id: 'LB2', key: 'a', kind: 'mcq', pts: 1, paper: true, lesson: 'Relative pronouns', q: 'Which sentence is correct?', opts: ['Do you know any good restaurant where I could have local food?', 'Do you know any good restaurant when I could have local food?'], ans: '2.a',
        hint: { en: 'A restaurant is a place.', da: 'المطعم مكان.' }, steps: [['place → where.', '']] }
    ] },
    { id: 'LC', head: 'C. REWRITE THE SENTENCES AS INDICATED. (3 pts)', rule: 'rewrite', items: [
      { id: 'LC1', kind: 'mcq', pts: 1, lesson: 'Purpose', q: 'Rick joined a language school; he wanted to learn Chinese.\nIn order to …', opts: ['In order to learn Chinese, Rick joined a language school.', 'In order to he learns Chinese, Rick joined a school.', 'In order to learning Chinese, Rick joined a school.'], ans: '1. In order to learn Chinese, Rick joined a language school.', hint: { en: 'In order to + base verb.', da: 'In order to + الفعل.' }, steps: [['In order to learn Chinese, …', '']] },
      { id: 'LC2', kind: 'mcq', pts: 1, lesson: 'Wishes', q: 'I’d love to attend the concert but unfortunately I can’t get a ticket.\nI wish …', opts: ['I wish I could get a ticket.', 'I wish I can get a ticket.', 'I wish I couldn’t get a ticket.'], ans: '2. I wish I could get a ticket/I wish I could attend the concert.', hint: { en: 'Present wish: can → could.', da: 'أمنية فالحاضر: can ← could.' }, steps: [['I wish I could …', '']] },
      { id: 'LC3', kind: 'mcq', pts: 1, lesson: 'Passive', q: 'They cancelled the party because of the rain.\nThe party …', opts: ['The party was cancelled because of the rain.', 'The party cancelled because of the rain.', 'The party has cancelling because of the rain.'], ans: '3. The party was cancelled...', hint: { en: 'was + V3.', da: 'was + V3.' }, steps: [['was cancelled.', '']] }
    ] },
    { id: 'LD', head: 'D. WRITE THE CORRECT FORM OF THE WORDS IN BRACKETS. (1 pt)', rule: 'wf', items: [
      { id: 'LD1', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'This review gives an interesting (describe) ______ of the best movie of the year.', opts: ['description', 'describe', 'descriptive', 'described'], ans: '1. description', hint: { en: 'an interesting + noun.', da: 'an interesting + اسم.' }, steps: [['describe → description.', '']] },
      { id: 'LD2', kind: 'mcq', pts: 0.5, lesson: 'Word formation', q: 'The workers have become more (product) ______ after increasing their salaries.', opts: ['productive', 'product', 'production', 'productively'], ans: '2. productive', hint: { en: 'become more + adjective.', da: 'become more + صفة.' }, steps: [['product → productive.', '']] }
    ] },
    { id: 'LE', head: 'E. FILL IN THE BLANKS WITH THE RIGHT WORDS FROM THE LISTS. (1 pt)', rule: 'vocab', items: [
      { id: 'LE1', po: [0, 1, 2], kind: 'mcq', pts: 0.5, lesson: 'Phrasal verbs', q: 'Latifa ______ one of her Moroccan friends when she was in New York.', opts: ['came across', 'came back', 'came down'], ans: '1. came across', hint: { en: 'Meet by chance.', da: 'لقات بالصدفة.' }, steps: [['come across = meet by chance.', '']] },
      { id: 'LE2', po: [1, 0, 2], kind: 'mcq', pts: 0.5, lesson: 'Phrasal verbs', q: 'We need to ______ early because the train leaves at 6 a.m.', opts: ['wake up', 'stand up', 'take up'], ans: '2. wake up', hint: { en: 'Stop sleeping.', da: 'ناض من النعاس.' }, steps: [['wake up early.', '']] }
    ] },
    { id: 'LF', head: 'F. FILL IN EACH BLANK WITH THE APPROPRIATE WORD FROM THE LIST. (2 pts)', rule: 'vocab', list: 'gender - machines - resources - skilled - sustainable - population - children', items: [
      { id: 'LF1', po: [1, 4, 0, 3, 2], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'Some countries with limited natural ______ face economic and social problems.', opts: bank('resources'), ans: '1. resources', hint: { en: 'natural ______', da: 'natural ______' }, steps: [['natural resources.', '']] },
      { id: 'LF2', po: [0, 4, 1, 3, 2], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'Women activists are still fighting ______ discrimination in the work place.', opts: bank('gender'), ans: '2. gender', hint: { en: '______ discrimination against women.', da: '______ discrimination ضد النساء.' }, steps: [['gender discrimination.', '']] },
      { id: 'LF3', po: [2, 4, 1, 3, 0], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'We should work together to help street ______ with food and shelter.', opts: bank('children'), ans: '3. children', hint: { en: 'street ______ = homeless kids.', da: 'street ______ = أطفال الشوارع.' }, steps: [['street children.', '']] },
      { id: 'LF4', po: [2, 4, 1, 0, 3], kind: 'mcq', pts: 0.5, lesson: 'Vocabulary', q: 'More and more ______ workers are leaving their countries to work abroad.', opts: bank('skilled'), ans: '4. skilled', hint: { en: '______ workers: brain drain.', da: '______ workers: هجرة الأدمغة.' }, steps: [['skilled workers.', '']] }
    ] },
    { id: 'LG', head: 'G. MATCH EACH EXPRESSION WITH ITS APPROPRIATE FUNCTION. (2 pts)', rule: 'func', list: 'a. suggesting · b. expressing lack of understanding · c. expressing regret · d. complaining · e. making a request', items: [
      { id: 'LG1', po: [1, 2, 0, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '‘I shouldn’t have missed my classes.’', opts: fn([2, 0, 1, 3, 4]), ans: '1.c (expressing regret)', hint: { en: 'shouldn’t have + V3', da: 'shouldn’t have + V3' }, steps: [['= expressing regret.', '']] },
      { id: 'LG2', po: [1, 2, 3, 4, 0], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '‘Could you fill in this form for me?’', opts: fn([4, 0, 1, 2, 3]), ans: '2.e (making a request)', hint: { en: 'Could you …?', da: 'Could you …?' }, steps: [['= making a request.', '']] },
      { id: 'LG3', po: [1, 2, 3, 0, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '‘I’m sorry to say this, but the food is too salty.’', opts: fn([3, 0, 1, 2, 4]), ans: '3.d (complaining)', hint: { en: 'too salty', da: 'too salty' }, steps: [['= complaining.', '']] },
      { id: 'LG4', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 0.5, lesson: 'Functions', q: '‘I’m afraid I still can’t get the point.’', opts: fn([1, 0, 2, 3, 4]), ans: '4.b (expressing lack of understanding)', hint: { en: 'can’t get the point', da: 'can’t get the point' }, steps: [['= lack of understanding.', '']] }
    ] },
    { id: 'LH', head: 'H. WRITE APPROPRIATE RESPONSES TO THE FOLLOWING SITUATIONS. (2 pts)', rule: 'func2', items: [
      { id: 'LH1', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: I think that robots will soon replace teachers.\nB: ______', opts: ['That will never happen. Students need human teachers to touch their hearts.', 'Congratulations! I’m so happy to hear that your robot works well.', 'Yes, please. I would love to buy a new robot for my brother.'],
        ans: '2. That will never happen. Students get bored easily and they need human teachers to touch their hearts with a follow-up motivation which robots can’t do.',
        flag: 'In the correction the two answers are in the opposite order (answer 2 is about robots, answer 1 about the Super Cup); they are matched here to the right situations.',
        hint: { en: 'An opinion → agree or disagree + reason.', da: 'رأي ← وافق ولا ارفض + سبب.' }, steps: [['Disagreeing + reason.', '']] },
      { id: 'LH2', kind: 'mcq', pts: 1, lesson: 'Functions', q: 'A: The Super Cup final match will take place in Casablanca. We will certainly watch it.\nB: ______', opts: ['Definitely. I won’t miss that.', 'I’m sorry to hear that.', 'It’s my fault, sorry.'],
        ans: '1. I don’t think so. I have national exams at the same week. / Definitely. I won’t miss that.', hint: { en: 'Agree to watch, or refuse with a reason.', da: 'وافق تتفرج، ولا ارفض مع سبب.' }, steps: [['Definitely. / I don’t think so + reason.', '']] }
    ] },
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · description', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph about your best friend. Describe his/her appearance, personality, interests and hobbies.\nMy best friend’s name is …',
        models: ['My best friend\'s name is Ali. He\'s tall with dark, curly hair and bright brown eyes that always seem full of energy. Ali is really friendly and kind to everyone he meets. He\'s funny too, always making jokes that make everyone laugh. He loves playing football; he\'s on the school team and practices almost every day. Besides football, Ali enjoys reading books about adventures and loves to draw in his free time. He\'s really creative and can draw anything he imagines. Ali also enjoys listening to music, especially rap and pop songs. Overall, he\'s a great friend, always ready to help and make every day fun.',
                 'My best friend\'s name is Fatima. She has beautiful long, brown hair and sparkling green eyes that light up when she smiles. Fatima is really kind-hearted and always there to support everyone around her. She\'s super organized and loves planning things for us to do together. She adores painting; her room is full of colorful artworks she\'s created. In addition to painting, Fatima enjoys reading novels, especially mystery stories that keep her guessing until the end. She also likes playing the guitar and sings beautifully. Fatima is passionate about nature, and we often go hiking together to enjoy the outdoors. To sum up, she\'s an amazing friend, always bringing creativity and joy into everything she does.'],
        hint: { en: 'Four parts: appearance, personality, interests, hobbies.', da: '4 ديال الأجزاء: الشكل، الشخصية، الاهتمامات، الهوايات.' },
        steps: [['Name + appearance (tall, hair, eyes).', ''], ['Personality + hobbies with examples.', 'Cover all four parts asked.']] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · informal email', task: 2,
        q: 'TASK 2: (6 pts) Write a reply to the following email.\n“… I’m tired of Facebook and WhatsApp, and I think I should stop using them. What do you think about this? I really need your advice.” — Your friend, Sue',
        models: ['Hi Sue,\nI hope this email finds you and your family. I understand how you feel about Facebook and WhatsApp. Maybe taking a break from them could be good for you. You could try other things instead, like spending time outdoors or reading books. It\'s important to do what makes you happy. If these apps are making you tired, it might be a good idea to stop using them for a while. But remember, it\'s okay to use them again if you miss them.\nJust do what feels right for you!\nTake care,',
                 'Hey Sue,\nI totally get what you mean about feeling tired of Facebook and WhatsApp. Sometimes, it\'s good to take a break from them. Instead, maybe you could try doing things you really enjoy, like playing sports or going for walks. I find that reading books is super relaxing, too! Also, hanging out with good friends always brings happiness. You could plan fun things together, like picnics or watching movies.\nIt\'s important to do what feels right for you, so if stopping these apps makes you feel better, it might be a good idea.\nTake care,'],
        hint: { en: 'Give your opinion + advice (you could, maybe, it might be a good idea).', da: 'عطي رأيك + نصيحة (you could, maybe, it might be a good idea).' },
        steps: [['Greeting + show you understand.', ''], ['Opinion + advice + alternatives.', ''], ['Closing.', '']] }
    ] }
  ]
};
})();
