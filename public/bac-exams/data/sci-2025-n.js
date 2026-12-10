/* Bac English national exam · Scientific & technical streams · 2025 · Normale (الدورة العادية)
   Source: Bac Exams\Sciences.docx (the teacher's book). "ans" = the teacher's correction, word for word.
   opts: the FIRST option is the right one (the page moves it to a random place each visit).
   ev: [paragraph, exact words in that paragraph] = where the answer is in the text.
   flag: a note for the teacher only (never shown to students). */
window.EXAMS = window.EXAMS || {};
window.EXAMS['sci-2025-n'] = {
  track: 'sci', year: 2025, session: 'Normale',
  title: 'Biodome: Turning Waste into Gas',
  source: 'Adapted',
  text: [
    { p: 1, t: 'Biodome is a Moroccan company that builds plants for the production of cooking gas by recycling waste in farms. The founder, Fatima Zahra Beraich, solves the problem of organic waste in rural areas through recycling. She contributes to the production of energy by turning waste into green energy for farmers.', img: 'img/sci-2025-n-plant.jpg', cap: 'A gas producing plant' },
    { p: 2, t: 'Founded in 2017, Biodome is the result of Fatima Zahra’s love for chemistry and her business skills in solving waste and energy problems. At university, Fatima Zahra studied how waste breaks down naturally and changes into gas.' },
    { p: 3, t: '“I’ve always been interested in waste management,” she says. Before thinking globally, Fatima wanted her waste treatment business to respond to the needs of the local people. In the beginning, she faced many challenges, such as lack of money and technical assistance. With financial support from European Union programs like The Next Society, Fatima Zahra has managed to make her waste treatment technology affordable and more sustainable. “The treated waste has two uses. First, it becomes an agricultural fertilizer, and, second, it produces cooking gas for people,” she explains.' },
    { p: 4, t: 'Biodome is proud to rely 100% on local engineers and workers. With their expertise, they build underground domes to produce gas on farms. They also have bags which turn waste into gas on the ground. The system can generate almost 4 hours of cooking gas per day and make fertilizers that farmers can use in their farms or sell. This helps _them_ both to save money and earn more. The system can process 300 kg to 2 tons of waste each week.', img: 'img/sci-2025-n-dome.jpg', cap: 'An underground dome' },
    { p: 5, t: 'Convincing farmers to try this new technology was not easy. One of the first users of this technology, Zakaria Rachid, saw big results. The money he used to spend on buying fertilizers dropped by 50%, and his farm productivity went up. “I was amazed the first time I turned on my gas stove thanks to the energy produced from waste!” he says. Now, he encourages other farmers to use this system.' },
    { p: 6, t: 'Besides farmers, Biodome works with schools and businesses. _The company_ is also working overseas in countries such as Ivory Coast. “We want to make this technology affordable and easy to use,” Fatima Zahra says. She hopes to see Biodome spread across Africa, helping the environment and the people.' }
  ],
  sections: [
    /* ================= I. COMPREHENSION ================= */
    { part: 'I. COMPREHENSION (15 POINTS)', id: 'A', head: 'A. ARE THESE STATEMENTS TRUE OR FALSE? JUSTIFY. (3 pts)', rule: 'tf', items: [
      { id: 'A1', kind: 'tf', pts: 1, lesson: 'True / False',
        q: 'When she started her company, Fatima Zahra wanted to make her business international.',
        tf: false, ev: [3, 'Before thinking globally, Fatima wanted her waste treatment business to respond to the needs of the local people.'],
        opts: ['Before thinking globally, Fatima wanted her waste treatment business to respond to the needs of the local people.',
               'Besides farmers, Biodome works with schools and businesses. The company is also working overseas in countries such as Ivory Coast.',
               'She hopes to see Biodome spread across Africa, helping the environment and the people.'],
        ans: 'F: At first, Fatima Zahra wanted her business to respond to local people’s needs.',
        hint: { en: 'Key words: “when she started”. Look for what she wanted before thinking globally (paragraph 3).',
                da: 'الكلمات المفتاح: “when she started”. قلب على شنو بغات فالبداية، قبل ما تفكر فالعالم (الفقرة 3).' },
        steps: [
          ['Underline the key words: “when she started” and “international”.', 'The time words decide the answer: the start is not the same as now.'],
          ['Paragraph 3: “Before thinking globally, Fatima wanted her waste treatment business to respond to the needs of the local people.”', '“Before thinking globally” = at the start. “Local” is the opposite of “international”.'],
          ['Local ≠ international, so the statement is False.', 'Paragraph 6 (Ivory Coast, Africa) is about today, so it cannot prove what she wanted at the start.']
        ] },
      { id: 'A2', kind: 'tf', pts: 1, lesson: 'True / False',
        q: 'Biodome business employs local workers.',
        tf: true, ev: [4, 'Biodome is proud to rely 100% on local engineers and workers.'],
        opts: ['Biodome is proud to rely 100% on local engineers and workers.',
               'With their expertise, they build underground domes to produce gas on farms.',
               'Besides farmers, Biodome works with schools and businesses.'],
        ans: 'T: “Biodome is proud to rely 100% on local engineers and workers”.',
        hint: { en: '“Employs local workers”: find a sentence with the word “local” about the people who work for Biodome (paragraph 4).',
                da: '“Employs local workers”: قلب على جملة فيها “local” على الناس اللي كيخدمو مع Biodome (الفقرة 4).' },
        steps: [
          ['Key words: “employs” + “local workers”.', '“Employ” means to give people work. The text may use another verb.'],
          ['Paragraph 4: “Biodome is proud to rely 100% on local engineers and workers.”', '“Rely 100% on local workers” = all its workers are local, so it employs local workers.'],
          ['Same meaning, so the statement is True.', 'For a True statement, the justification is the sentence that says the same thing.']
        ] },
      { id: 'A3', kind: 'tf', pts: 1, lesson: 'True / False',
        q: 'Farmers accepted Biodome’s idea of producing gas from the beginning.',
        tf: false, ev: [5, 'Convincing farmers to try this new technology was not easy.'],
        opts: ['Convincing farmers to try this new technology was not easy.',
               'Now, he encourages other farmers to use this system.',
               'One of the first users of this technology, Zakaria Rachid, saw big results.'],
        ans: 'F: Convincing farmers to use the technology “was not easy”.',
        hint: { en: 'Did farmers say yes quickly? Read the first sentence of paragraph 5.',
                da: 'واش الفلاحة قبلو بسرعة؟ قرا الجملة اللولة فالفقرة 5.' },
        steps: [
          ['Key words: “accepted” + “from the beginning”.', 'If they accepted at once, convincing them would be easy.'],
          ['Paragraph 5: “Convincing farmers to try this new technology was not easy.”', '“Not easy to convince” = they did not accept at first.'],
          ['Opposite meaning, so the statement is False.', '“Now, he encourages other farmers” is about later, not the beginning.']
        ] }
    ] },
    { id: 'B', head: 'B. ANSWER THE FOLLOWING QUESTIONS. (4 pts)', rule: 'q', items: [
      { id: 'B1', kind: 'pick2', pts: 1, lesson: 'Comprehension questions',
        q: 'List two challenges which Fatima Zahra faced when she first started her business.',
        ev: [3, 'In the beginning, she faced many challenges, such as lack of money and technical assistance.'],
        opts: ['Lack of money', 'Lack of technical assistance', 'Lack of local engineers', 'Lack of farms to work on'],
        ans: 'a. Lack of money. / b. Lack of technical assistance',
        hint: { en: 'Look for the word “challenges” in paragraph 3. Two things follow “such as”.',
                da: 'قلب على الكلمة “challenges” فالفقرة 3. مور “such as” كاينين جوج حوايج.' },
        steps: [
          ['The question word is “challenges”. Find the same word in the text.', 'Questions often copy a key word from the text: it takes you to the right line.'],
          ['Paragraph 3: “she faced many challenges, such as lack of money and technical assistance.”', '“Such as” introduces examples: here, two of them.'],
          ['a. lack of money · b. lack of technical assistance', '“Lack of” goes with both nouns: lack of money and (lack of) technical assistance.']
        ] },
      { id: 'B2', kind: 'mcq', pts: 1, lesson: 'Comprehension questions',
        q: 'What helped Fatima Zahra make her waste treatment technology affordable?',
        ev: [3, 'With financial support from European Union programs like The Next Society, Fatima Zahra has managed to make her waste treatment technology affordable and more sustainable.'],
        opts: ['Financial support from European Union programs like The Next Society.',
               'Her love for chemistry and the things she had studied at university in 2017.',
               'The money that the farmers saved by selling their own fertilizers.'],
        ans: 'Financial support from European Union programs like The Next Society helped her make the technology affordable.',
        flag: 'Corrected: the book has only “her make the technology affordable.” (the start of the line is missing); completed from paragraph 3, which matches the original paper.',
        hint: { en: 'Find the word “affordable” in paragraph 3. What comes after “With” at the start of that sentence?',
                da: 'قلب على “affordable” فالفقرة 3. شنو جا مور “With” فبداية ديك الجملة؟' },
        steps: [
          ['Key word: “affordable”. It appears in paragraph 3.', 'Find the question’s rare word in the text first.'],
          ['“With financial support from European Union programs like The Next Society, Fatima Zahra has managed to make her … technology affordable.”', '“With … support” tells us what made it possible: that is the cause.'],
          ['Answer with a full sentence: “Financial support from European Union programs … helped her make the technology affordable.”', 'Use the verb of the question (helped) so your answer matches it.']
        ] },
      { id: 'B3', kind: 'mcq', pts: 1, lesson: 'Comprehension questions',
        q: 'How much waste is treated by Biodome technology each week?',
        ev: [4, 'The system can process 300 kg to 2 tons of waste each week.'],
        opts: ['From 300 kg to 2 tons of waste.', 'About 4 hours of cooking gas a day.', 'Half of the waste on the farm.'],
        ans: 'The system can process 300 kg to 2 tons of waste each week.',
        flag: 'Corrected: this answer is missing from the book’s correction, and the book’s text says “0 kg” (a lost digit). The original paper says 300 kg.',
        hint: { en: '“How much … each week?” asks for a quantity. Find “each week” in paragraph 4.',
                da: '“How much … each week?” كيسول على الكمية. قلب على “each week” فالفقرة 4.' },
        steps: [
          ['“How much” = a quantity (kg, tons…). “Each week” is the time.', 'Numbers in the text are traps: choose the one that matches waste AND week.'],
          ['Paragraph 4: “The system can process 300 kg to 2 tons of waste each week.”', '“Process” = treat. “4 hours” is gas per day, not waste per week.'],
          ['It can treat 300 kg to 2 tons of waste each week.', '']
        ] },
      { id: 'B4', kind: 'mcq', pts: 1, lesson: 'Comprehension questions',
        q: 'What benefits did Zakaria Rachid get from Biodome’s technology?',
        ev: [5, 'The money he used to spend on buying fertilizers dropped by 50%, and his farm productivity went up.'],
        opts: ['He spent 50% less on fertilizers and his farm productivity went up.',
               'He sold cooking gas to schools and his farm became twice as big as before.',
               'He got money from the EU programs and he trained the other farmers.'],
        ans: 'He reduced spending on fertilizers by 50%. / His farm productivity increased.',
        hint: { en: 'Zakaria Rachid is in paragraph 5. Look for two good results.',
                da: 'Zakaria Rachid كاين فالفقرة 5. قلب على جوج نتائج مزيانة.' },
        steps: [
          ['Find the name “Zakaria Rachid”: paragraph 5.', 'Names are the fastest way to the right line.'],
          ['“The money he used to spend on buying fertilizers dropped by 50%, and his farm productivity went up.”', '“Benefits” (plural) = give both results.'],
          ['Say it in your words: he reduced spending on fertilizers by 50%, and his productivity increased.', '“Dropped” → reduced; “went up” → increased.']
        ] }
    ] },
    { id: 'C', head: 'C. COMPLETE THE FOLLOWING SENTENCES WITH INFORMATION FROM THE TEXT. (3 pts)', rule: 'comp', items: [
      { id: 'C1', kind: 'mcq', pts: 1, lesson: 'Sentence completion',
        q: 'Two ways Biodome produces gas are …',
        ev: [4, 'they build underground domes to produce gas on farms. They also have bags which turn waste into gas on the ground.'],
        opts: ['underground domes and bags on the ground.', 'farm fertilizers and gas stoves at home.', 'chemistry studies and her business skills.'],
        ans: '… underground domes and bags on the ground.',
        hint: { en: 'Paragraph 4: two things that make gas. Look for “produce gas” and “turn waste into gas”.',
                da: 'الفقرة 4: جوج حوايج كيصاوبو الغاز. قلب على “produce gas” و “turn waste into gas”.' },
        steps: [
          ['“Two ways … produces gas”: look for two places where gas is made.', 'Sentence completion: the end must fit the start grammatically and match the text.'],
          ['“they build underground domes to produce gas … They also have bags which turn waste into gas on the ground.”', '“Also” adds the second way.'],
          ['… underground domes and bags on the ground.', '']
        ] },
      { id: 'C2', kind: 'mcq', pts: 1, lesson: 'Sentence completion',
        q: 'Farmers earn additional money from recycling waste by …',
        ev: [4, 'make fertilizers that farmers can use in their farms or sell.'],
        opts: ['selling fertilizers.', 'selling cooking gas.', 'training other farmers.'],
        ans: '… selling fertilizers.',
        hint: { en: '“Earn more” is in paragraph 4. What can farmers sell?',
                da: '“Earn more” كاينة فالفقرة 4. شنو يقدرو يبيعو الفلاحة؟' },
        steps: [
          ['“Earn additional money” = “earn more” in paragraph 4.', 'The question uses other words for the same idea (synonyms).'],
          ['“… make fertilizers that farmers can use in their farms or sell. This helps them both to save money and earn more.”', 'Using fertilizers saves money; selling them earns money.'],
          ['After “by” use the -ing form: … selling fertilizers.', 'by + verb-ing explains how.']
        ] },
      { id: 'C3', kind: 'mcq', pts: 1, lesson: 'Sentence completion',
        q: 'Biodome works not only with farms, but also …',
        ev: [6, 'Besides farmers, Biodome works with schools and businesses.'],
        opts: ['with schools and businesses.', 'with engineers from Europe.', 'with hospitals and clinics in Africa.'],
        ans: '… schools and businesses.',
        hint: { en: '“Not only … but also” = besides. Find “Besides” in paragraph 6.',
                da: '“Not only … but also” = besides. قلب على “Besides” فالفقرة 6.' },
        steps: [
          ['“Not only with farms, but also …” asks for the other partners.', '“Besides X” = “not only X”.'],
          ['Paragraph 6: “Besides farmers, Biodome works with schools and businesses.”', ''],
          ['… (with) schools and businesses.', '']
        ] }
    ] },
    { id: 'D', head: 'D. FIND IN THE TEXT WORDS THAT MEAN ALMOST THE SAME AS (2 pts)', rule: 'syn', items: [
      { id: 'D1', kind: 'mcq', pts: 1, lesson: 'Words in context',
        q: 'cheap (paragraph 3)',
        ev: [3, 'affordable'],
        opts: ['affordable', 'sustainable', 'financial', 'local'],
        ans: 'affordable',
        hint: { en: 'Paragraph 3. “Cheap” is an adjective about price: find an adjective that means “not expensive”.',
                da: 'الفقرة 3. “Cheap” صفة على الثمن: قلب على صفة معناها “ماشي غالية”.' },
        steps: [
          ['“Cheap” is an adjective. The answer must be an adjective too.', 'Same meaning AND same type of word.'],
          ['“… make her waste treatment technology affordable …”', 'Affordable = people can pay for it = cheap.'],
          ['cheap = affordable', '“Sustainable” is about the environment, not the price.']
        ] },
      { id: 'D2', kind: 'mcq', pts: 1, lesson: 'Words in context',
        q: 'decreased (paragraph 5)',
        ev: [5, 'dropped'],
        opts: ['dropped', 'went up', 'amazed', 'spend'],
        ans: 'dropped',
        hint: { en: 'Paragraph 5. “Decreased” is a verb in the past: find a past verb that means “went down”.',
                da: 'الفقرة 5. “Decreased” فعل فالماضي: قلب على فعل فالماضي معناه “نقص”.' },
        steps: [
          ['“Decreased” = past verb, meaning “became less”.', 'Keep the same tense: decreased (past) → a past verb.'],
          ['“The money he used to spend on buying fertilizers dropped by 50%”', 'Dropped by 50% = became 50% less.'],
          ['decreased = dropped', '“Went up” is the opposite (increased): a classic trap.']
        ] }
    ] },
    { id: 'E', head: 'E. WHAT DO THE UNDERLINED WORDS IN THE TEXT REFER TO? (2 pts)', rule: 'ref', items: [
      { id: 'E1', kind: 'mcq', pts: 1, lesson: 'Reference words',
        q: 'them (paragraph 4)',
        ev: [4, 'This helps _them_ both to save money and earn more.'],
        opts: ['the farmers', 'the fertilizers', 'the local engineers'],
        ans: 'the farmers',
        hint: { en: '“Them” = people or things (plural). Who saves money and earns more? Read the sentence before.',
                da: '“Them” = ناس ولا حوايج (جمع). شكون اللي كيوفر وكيربح؟ قرا الجملة اللي قبل.' },
        steps: [
          ['“Them” is plural, so it replaces a plural noun that comes before it.', 'Reference words point back to a noun already mentioned.'],
          ['Before: “… fertilizers that farmers can use in their farms or sell.”', 'Two plural nouns: fertilizers and farmers.'],
          ['Only people can “save money and earn more” → them = the farmers.', 'Test it: “This helps the farmers both to save money and earn more.” It makes sense.']
        ] },
      { id: 'E2', kind: 'mcq', pts: 1, lesson: 'Reference words',
        q: 'The company (paragraph 6)',
        ev: [6, '_The company_ is also working overseas'],
        opts: ['Biodome', 'The Next Society', 'the European Union'],
        ans: 'Biodome',
        hint: { en: 'Which company is the whole text about? Read the sentence before “The company”.',
                da: 'شمن شركة كيهضر عليها النص كامل؟ قرا الجملة اللي قبل “The company”.' },
        steps: [
          ['“The company” replaces a company name mentioned before.', ''],
          ['Before: “Besides farmers, Biodome works with schools and businesses.”', 'The last company named is Biodome.'],
          ['The company = Biodome', 'The Next Society is a program, not the company of the text.']
        ] }
    ] },
    { id: 'F', head: 'F. CHOOSE THE CORRECT OPTION. (1 pt)', rule: 'main', items: [
      { id: 'F1', key: 'c', kind: 'mcq', pts: 1, lesson: 'Writer’s purpose', paper: true,
        q: 'The main purpose of the writer is to:',
        opts: ['inform the reader of a creative and economical technique to produce gas.',
               'convince farmers to use alternative sources of energy.',
               'explain why waste is harmful to the environment.'],
        ans: 'c. inform the reader of a creative and economical technique to produce gas',
        hint: { en: 'Does the text give facts, try to persuade you, or explain a problem? Think of the whole text, not one paragraph.',
                da: 'واش النص كيعطي معلومات، ولا كيقنعك، ولا كيشرح مشكلة؟ فكر فالنص كامل ماشي ففقرة وحدة.' },
        steps: [
          ['Look at the whole text: who, what, how, results.', 'Purpose = why the writer wrote the text.'],
          ['The text describes Biodome’s technique (domes, bags) and its savings (cheap, 50% less on fertilizers).', 'Creative technique + economical = the main idea of the text.'],
          ['It gives information, it does not order or persuade → “inform the reader …”', 'The text never says waste is harmful, and it does not speak to farmers to convince them.']
        ] }
    ] },
    /* ================= II. LANGUAGE ================= */
    { part: 'II. LANGUAGE (15 POINTS)', id: 'LA', head: 'A. PUT THE VERBS BETWEEN BRACKETS IN THE CORRECT TENSE. (1 pt)', rule: 'tense', items: [
      { id: 'LA1', kind: 'mcq', pts: 0.5, lesson: 'Tenses',
        q: 'Mehdi (graduate) ______ from university in 2019.',
        opts: ['graduated', 'has graduated', 'was graduating'],
        ans: 'graduated',
        flag: 'The paper says A = 1 pt; the correction says 2 pts. The page uses 1 pt (0.5 each) so that Language = 15.',
        hint: { en: 'Look at the time: “in 2019”. A finished time in the past.',
                da: 'شوف الوقت: “in 2019”. وقت سالا فالماضي.' },
        steps: [
          ['Time marker: “in 2019” = a finished time in the past.', 'Time markers choose the tense for you.'],
          ['Finished past time → past simple: graduate + -d = graduated.', 'Never use the present perfect with a finished time (in 2019, ago, last year).'],
          ['Mehdi graduated from university in 2019.', '']
        ] },
      { id: 'LA2', kind: 'mcq', pts: 0.5, lesson: 'Tenses',
        q: 'Now, he (work) ______ as an engineer in a big company.',
        opts: ['works', 'worked', 'has been worked'],
        ans: 'works',
        hint: { en: '“Now” + his job = a present fact. The subject is “he”.',
                da: '“Now” + الخدمة ديالو = حقيقة فالحاضر. الفاعل هو “he”.' },
        steps: [
          ['“Now” + a job = a permanent situation today.', 'A job you have = present simple.'],
          ['He → add -s: works.', 'he / she / it + verb-s in the present simple.'],
          ['Now, he works as an engineer in a big company.', '']
        ] }
    ] },
    { id: 'LB', head: 'B. PUT THE WORDS BETWEEN BRACKETS IN THE CORRECT FORM. (2 pts)', rule: 'wf', items: [
      { id: 'LB1', kind: 'mcq', pts: 1, lesson: 'Word formation',
        q: 'Morocco’s artisanal products are distinguished by their (innovation) ______ styles and unique designs.',
        opts: ['innovative', 'innovation', 'innovate', 'innovatively'],
        ans: 'innovative',
        hint: { en: 'The gap is between “their” and the noun “styles”. What goes before a noun?',
                da: 'الفراغ بين “their” و الاسم “styles”. شنو كيجي قبل الاسم؟' },
        steps: [
          ['their + ____ + styles (noun).', 'Before a noun we need an adjective.'],
          ['innovation (noun) → innovative (adjective).', 'Common adjective endings: -ive, -al, -ful, -ous, -able.'],
          ['… their innovative styles …', '']
        ] },
      { id: 'LB2', kind: 'mcq', pts: 1, lesson: 'Word formation',
        q: 'These designs reflect the Moroccan identity and (culture) ______ heritage.',
        opts: ['cultural', 'culture', 'culturally', 'cultures'],
        ans: 'cultural',
        hint: { en: 'Again, a noun comes after the gap: “heritage”.',
                da: 'مرة أخرى، مور الفراغ كاين اسم: “heritage”.' },
        steps: [
          ['____ + heritage (noun).', 'Adjective before a noun.'],
          ['culture (noun) → cultural (adjective, -al).', ''],
          ['… the Moroccan identity and cultural heritage.', '']
        ] }
    ] },
    { id: 'LC', head: 'C. FILL IN THE BLANKS WITH THE CORRECT WORDS FROM THE LISTS. (2 pts)', rule: 'rel', items: [
      { id: 'LC1', po: [2, 1, 0], kind: 'mcq', pts: 1, lesson: 'Relative pronouns',
        q: 'The stadium ______ they will play the final match is next to our neighborhood.',
        opts: ['where', 'which', 'who'],
        ans: 'where',
        hint: { en: '“The stadium” is a place, and the clause after the gap is complete (they will play the final match).',
                da: '“The stadium” مكان، والجملة اللي مور الفراغ كاملة (they will play the final match).' },
        steps: [
          ['The noun before the gap is a place: the stadium.', ''],
          ['After the gap: subject + verb + object (they will play the final match) = nothing missing.', 'Which needs a missing subject or object; where does not.'],
          ['Place + complete clause → where.', 'Test: they will play the final match there (= in the stadium).']
        ] },
      { id: 'LC2', po: [0, 1, 2], kind: 'mcq', pts: 1, lesson: 'Gerund / infinitive',
        q: 'Adam has decided ______ his studies abroad.',
        opts: ['to continue', 'continue', 'continuing'],
        ans: 'to continue',
        hint: { en: 'Which form comes after the verb “decide”?',
                da: 'شنو الشكل اللي كيجي مور الفعل “decide”؟' },
        steps: [
          ['decide + to + verb.', 'Learn it with its friends: decide, want, hope, plan, agree, refuse + to.'],
          ['Adam has decided to continue his studies abroad.', 'Verbs like enjoy, avoid, finish take -ing instead.']
        ] }
    ] },
    { id: 'LD', head: 'D. FILL IN THE BLANKS WITH THE CORRECT WORDS FROM THE LIST. (2 pts)', rule: 'vocab', list: 'importance – awareness – healthy – communities – empower', items: [
      { id: 'LD1', po: [1, 0, 2, 3, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary',
        q: 'In our association, we are raising ______ about the health problems affecting young people.',
        opts: ['awareness', 'importance', 'healthy', 'communities', 'empower'],
        ans: 'awareness',
        hint: { en: '“Raise ______ about a problem” is a fixed collocation.',
                da: '“Raise ______ about a problem” تعبير ثابت (collocation).' },
        steps: [
          ['After “raising” we need a noun.', 'healthy (adjective) and empower (verb) are out.'],
          ['raise awareness about = make people know about a problem.', 'A very frequent Bac collocation: raise awareness.'],
          ['… we are raising awareness about the health problems …', '']
        ] },
      { id: 'LD2', po: [2, 1, 3, 0, 4], kind: 'mcq', pts: 1, lesson: 'Vocabulary',
        q: 'This has left a positive impact on the local ______ across the country.',
        opts: ['communities', 'awareness', 'importance', 'healthy', 'empower'],
        ans: 'communities',
        hint: { en: '“The local ______ across the country”: groups of people who live in an area.',
                da: '“The local ______ across the country”: جماعات ديال الناس ساكنين فمنطقة.' },
        steps: [
          ['the local + noun (plural fits “across the country”).', ''],
          ['local communities = the people of the area.', 'Frequent pair: local community / communities.'],
          ['… a positive impact on the local communities across the country.', '']
        ] }
    ] },
    { id: 'LE', head: 'E. REWRITE THE SENTENCES AS INDICATED. (4 pts)', rule: 'rewrite', items: [
      { id: 'LE1', kind: 'mcq', pts: 1, lesson: 'Concession',
        q: 'Although the players made big efforts, the team lost the match.\nIn spite of …',
        opts: ['In spite of their big efforts, the team lost the match.',
               'In spite of they made big efforts, the team lost the match.',
               'In spite of the team lost the match, they made efforts.'],
        ans: 'In spite of their big efforts, the team lost the match.',
        hint: { en: 'Although + a clause, but In spite of + a noun (or verb-ing).',
                da: 'Although + جملة، ولكن In spite of + اسم (ولا verb-ing).' },
        steps: [
          ['Although + subject + verb (the players made big efforts).', ''],
          ['In spite of / Despite + noun or verb-ing, never a full clause.', 'So “In spite of they made …” is wrong.'],
          ['Turn the clause into a noun: the players made big efforts → their big efforts.', 'Also correct: In spite of making big efforts, …'],
          ['In spite of their big efforts, the team lost the match.', 'Keep the meaning: the effort part follows in spite of.']
        ] },
      { id: 'LE2', kind: 'mcq', pts: 1, lesson: 'Conditionals',
        q: 'The workers don’t respect their boss because he is not kind.\nIf the boss …',
        opts: ['If the boss were kind, the workers would respect him.',
               'If the boss is kind, the workers will respect him.',
               'If the boss had been kind, the workers would have respected him.'],
        ans: 'If the boss were kind, the workers would respect him.',
        flag: 'The book has a double full stop (“him..”); shown with one.',
        hint: { en: 'The sentence is about now (present), and it is not true. Which conditional is for unreal present?',
                da: 'الجملة على دابا (الحاضر) وماشي صحيحة. أشمن conditional ديال الحاضر الغير الواقعي؟' },
        steps: [
          ['Present simple (don’t respect, is not) = a real present situation.', 'Present facts → imagine the opposite with the 2nd conditional.'],
          ['Change negative ↔ positive: is not kind → were kind; don’t respect → would respect.', 'If + past simple (were for all persons), would + verb.'],
          ['If the boss were kind, the workers would respect him.', 'Past facts (didn’t, wasn’t) would need the 3rd conditional instead.']
        ] },
      { id: 'LE3', kind: 'mcq', pts: 1, lesson: 'Passive',
        q: 'The government should promote the car industry strategy.\nThe car industry strategy …',
        opts: ['The car industry strategy should be promoted by the government.',
               'The car industry strategy should promote by the government.',
               'The car industry strategy should be promoting by the government.'],
        ans: 'The car industry strategy should be promoted by the government.',
        hint: { en: 'Modal (should) in the passive: should + be + past participle.',
                da: 'Modal (should) فالمبني للمجهول: should + be + past participle.' },
        steps: [
          ['The object (the car industry strategy) becomes the new subject.', ''],
          ['Keep the modal, add be + past participle: should be promoted.', 'Modal + be + V3 is the passive for can, must, should, will…'],
          ['The old subject (the doer) goes after “by”: by the government.', ''],
          ['The car industry strategy should be promoted by the government.', '']
        ] },
      { id: 'LE4', kind: 'mcq', pts: 1, lesson: 'Reported speech',
        q: '“You need to work on your pronunciation more,” said the teacher to Oumaima.\nThe teacher advised …',
        opts: ['The teacher advised Oumaima to work on her pronunciation more.',
               'The teacher advised Oumaima that she needs to work on your pronunciation.',
               'The teacher advised to Oumaima working on her pronunciation more.'],
        ans: 'The teacher advised Oumaima to work on her pronunciation more.',
        hint: { en: 'advise + person + to + verb. Change “your” to fit Oumaima.',
                da: 'advise + الشخص + to + الفعل. بدل “your” باش تناسب Oumaima.' },
        steps: [
          ['The reporting verb is given: advised.', 'With advise, tell, ask, order, warn: verb + person + to + verb.'],
          ['advised Oumaima to work … (“you need to” disappears).', 'The advice itself becomes the infinitive.'],
          ['your → her (Oumaima is a girl).', 'Pronouns change to match the person.'],
          ['The teacher advised Oumaima to work on her pronunciation more.', '']
        ] }
    ] },
    { id: 'LF', head: 'F. COMPLETE THE EXCHANGES WITH THE MOST APPROPRIATE OPTION. (2 pts)', rule: 'func', items: [
      { id: 'LF1', key: 'c', kind: 'mcq', pts: 1, lesson: 'Functions',
        q: 'Lina: I need some help with my project.\nArwa: ______',
        opts: ['Never mind, I’ll help.', 'I think you can help me.', 'Yes, you do.'],
        ans: '1- Never mind, I’ll help. (c)',
        hint: { en: 'Lina asks for help. Which answer offers help?',
                da: 'Lina كتطلب المساعدة. أشمن جواب كيعرض عليها المساعدة؟' },
        steps: [
          ['Function of Lina’s line: asking for help.', 'First name the function, then find the reply that matches it.'],
          ['Reply needed: offering help → “I’ll help.”', '“I think you can help me” asks for help again; “Yes, you do” is not a helpful reply.'],
          ['Never mind, I’ll help.', '']
        ] },
      { id: 'LF2', key: 'a', kind: 'mcq', pts: 1, lesson: 'Functions',
        q: 'Tourist: Today, the dish is really wonderful!\nWaiter: ______',
        opts: ['Glad to hear that!', 'Please tell the cook.', 'Yeah, we know it’s delicious!'],
        ans: '2- Glad to hear that! (a)',
        hint: { en: 'The tourist gives a compliment. What does a polite waiter say?',
                da: 'السائح كيمدح الماكلة. شنو كيقول سيرفور مؤدب؟' },
        steps: [
          ['Function: complimenting.', ''],
          ['Reply: accept the compliment politely → “Glad to hear that!”', '“Yeah, we know it’s delicious!” is not polite; “Please tell the cook” gives an order to the customer.'],
          ['Glad to hear that!', '']
        ] }
    ] },
    { id: 'LG', head: 'G. COMPLETE THE FOLLOWING EXCHANGES APPROPRIATELY. (2 pts)', rule: 'func2', items: [
      { id: 'LG1', kind: 'mcq', pts: 1, lesson: 'Functions',
        q: 'Ayour: My laptop crashed and I should prepare a presentation for tomorrow.\nNajwa: ______',
        opts: ['You can use my laptop if you want.', 'Congratulations! I’m so happy for you.', 'I’m afraid I don’t agree with you.'],
        ans: 'Najwa: You can use my laptop if you want.',
        hint: { en: 'Ayour has a problem. Najwa should offer help (or give advice).',
                da: 'Ayour عندو مشكل. Najwa خصها تعرض المساعدة (ولا تعطي نصيحة).' },
        steps: [
          ['Ayour’s line: a problem (laptop crashed + a presentation tomorrow).', ''],
          ['A good reply offers help: “You can use my laptop if you want.”', 'In the exam you write it yourself: any polite offer of help or advice is accepted, e.g. “Why don’t you use the school computer?”'],
          ['You can use my laptop if you want.', '']
        ] },
      { id: 'LG2', kind: 'mcq', pts: 1, lesson: 'Functions',
        q: 'Journalist: I think Artificial Intelligence will be used to treat patients in hospitals soon.\nDoctor: ______',
        opts: ['Yes, I agree. It will improve medical care a lot.', 'Thanks a lot for the information. That’s very kind of you.', 'Never mind. It’s not your fault, so don’t worry.'],
        ans: 'Doctor: Yes, I agree. It will improve medical care a lot.',
        hint: { en: 'The journalist gives an opinion (“I think …”). Reply by agreeing or disagreeing.',
                da: 'الصحافي كيعطي رأيو (“I think …”). جاوب بالموافقة ولا الرفض.' },
        steps: [
          ['“I think …” = giving an opinion.', 'The reply to an opinion is agreeing or disagreeing.'],
          ['Agree + a reason: “Yes, I agree. It will improve medical care a lot.”', 'A polite disagreement with a reason is also accepted.'],
          ['Yes, I agree. It will improve medical care a lot.', '']
        ] }
    ] },
    /* ================= III. WRITING ================= */
    { part: 'III. WRITING (10 POINTS)', id: 'W', head: 'DO TASKS 1 AND 2', rule: 'write', items: [
      { id: 'W1', kind: 'write', pts: 4, lesson: 'Writing · paragraph', task: 1,
        q: 'TASK 1: (4 pts) Complete the following paragraph.\nThere are many reasons why people should respect teachers. First, …',
        models: [
          'There are many reasons why people should respect teachers. First, they work hard every day to explain lessons and help students understand. Second, teachers prepare young people for the future by giving them knowledge and values. Moreover, they play the role of parents at school because they guide, advise, and support learners. Finally, respecting teachers makes the relationship between students and teachers stronger, and this creates a positive atmosphere in class.',
          'There are many reasons why people should respect teachers. To begin with, they sacrifice a lot of time to teach and correct students’ work. For example, they spend hours preparing lessons and exams. In addition, teachers are like a second family because they listen to our problems and give us advice. Besides, they help students build good character and become responsible citizens. In short, teachers deserve respect because they shape the future of every society.'
        ],
        hint: { en: 'Keep the start and continue with 3–4 reasons. Ideas: hard work, knowledge for the future, advice like parents, a good class atmosphere.',
                da: 'خلي البداية وكمل ب 3–4 ديال الأسباب. أفكار: الخدمة بجهد، المعرفة للمستقبل، النصيحة بحال الوالدين، جو زوين فالقسم.' },
        steps: [
          ['Copy the beginning exactly, then write reason 1 after “First,”.', 'The examiner checks that your paragraph continues the given start (relevance).'],
          ['Add reasons 2–3 with linkers: Second, Moreover, In addition, Besides.', 'Each reason + a short explanation (because … / for example …).'],
          ['Close with Finally, / In short, + a concluding idea.', 'About 80–100 words, one paragraph.']
        ] },
      { id: 'W2', kind: 'write', pts: 6, lesson: 'Writing · blog post', task: 2,
        q: 'TASK 2: (6 pts) Your school is organizing a competition about the best blog post. The blog is about “My Country: What Makes it Special!”\nWrite a blog post about the unique and special things in your country. These could be related to food, traditions, festivals, beautiful places, people, etc.',
        models: [
          'My Country: What Makes it Special!\nHello everyone, welcome to my blog. Today I want to write about Morocco, my beloved country. It is really a unique place that has many special things.\nFirst of all, Morocco is famous for its delicious food. Couscous, tagine, and mint tea are traditional meals that people enjoy with family every Friday and during celebrations.\nMoreover, Moroccan culture is very rich. We have different traditions, music, and clothes. For example, during weddings, people wear djellaba and caftan and dance to traditional songs.\nIn addition, Morocco has beautiful places to visit. Tourists love Marrakech, Chefchaouen, and the Sahara desert. The mountains and beaches are also wonderful for sports and holidays.\nFinally, Moroccan people are known for their hospitality. They always welcome visitors with tea and a smile.\nIn conclusion, Morocco is special because of its food, culture, beautiful landscapes, and kind people. I am proud to be Moroccan!'
        ],
        hint: { en: 'A blog post has a title, a friendly greeting, one paragraph per special thing (food, traditions, places, people) and a conclusion.',
                da: 'البلوگ بوست فيه عنوان، تحية ودية، فقرة لكل حاجة مميزة (الماكلة، التقاليد، البلايص، الناس) وخاتمة.' },
        steps: [
          ['Title + greeting: “My Country: What Makes it Special!”, “Hello everyone, welcome to my blog.”', 'The format (blog post) is part of the relevance mark.'],
          ['One idea per paragraph, each with a linker and an example: First of all … Moreover … In addition … Finally …', 'Examples (couscous, Chefchaouen …) make the ideas concrete.'],
          ['Conclusion: sum up the ideas + your feeling: “In conclusion, … I am proud to be Moroccan!”', 'Do not write your name or sign.']
        ] }
    ] }
  ]
};
