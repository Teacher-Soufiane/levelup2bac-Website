// Talk Town: the starter conversations, three per function (easy, medium, hard).
// The situations and expressions come from the "Communicative functions" sections
// of Moroccan 2BAC national English exams (2008-2026): matching exercises and
// "What do you say in the following situations?" / dialogue completions, e.g.
// the restaurant complaint (2012 Sciences), the dirty hotel room and "You are late
// again!" (2011 Human Sciences), "What do you mean by 'sustainable'?" and
// "Glad to hear that, congratulations!" (2012 Arts), the lost dictionary (2011 Arts).
//
// They are saved as DRAFTS marked "sample": the teacher reviews them in
// Game Admin → Dialogues and publishes the ones to keep. Students never see a draft.
//
// A turn is [what the character says, the right reply, wrong reply, wrong reply, why].
// The right reply is written first: the game shuffles the replies for students.
// build-talk-town-seed.mjs saves every dialogue through gz_admin_save_dialogue (the
// same checks as the dialogue editor) and writes the SQL seed.

// A unit label for each function, only used by the Question Bank filters (a
// question must have a unit). It does not change the game: Talk Town is played by
// function, with the dialogues of every unit, and some functions are not tied to
// one unit of the textbook. The teacher can change it in the dialogue editor.
export const TOPIC_UNIT = {
  clarification: 3, opinion: 5, advice: 1, complaining: 7, requests: 8, apologising: 6, news: 2,
  suggestions: 4, regrets: 10, certainty: 9, permission: 6, defining: 4, offering: 7,
};

const D = [];
const add = (d) => D.push(d);

// ---------------------------------------------------------------------------
// 🏫 Expressing lack of understanding & asking for clarification · Classroom
// ---------------------------------------------------------------------------
add({
  id: "tt-clarification-1", topic: "clarification", level: "easy", src: "2012 Arts",
  title: "A new word in class", place: "Classroom", place_icon: "🏫", character: "Teacher.Soufiane, your English teacher", character_icon: "🧑", voice: "male",
  intro: "It is the English lesson. Teacher.Soufiane is explaining a text about the environment.",
  outro: "Very good questions today. Never be shy to ask!",
  turns: [
    ["Today's text is about sustainable development. Is everything clear?",
      "Sorry, what do you mean by \"sustainable\"?", "Yes, I agree with you completely.", "Congratulations, sir!",
      "\"What do you mean by…?\" asks for the meaning of a word you did not understand."],
    ["Sustainable means something that can continue for a long time without damaging the planet.",
      "I see. Thank you, now it's clear.", "I'm sorry, I'm late again.", "You should drink more water.",
      "\"I see / Now it's clear\" shows that you have understood the explanation."],
    ["Good. Now, open your books at page forty-two and do exercise three.",
      "Sorry, could you repeat the page number, please?", "What a pity!", "Would you like a cup of tea?",
      "\"Could you repeat…, please?\" politely asks someone to say something again."],
    ["Page forty-two. Work with your partner for ten minutes.",
      "Thank you, sir.", "I wish I had worked with my partner.", "I'm afraid I disagree.",
      "A simple thank you closes the exchange politely."],
  ],
});
add({
  id: "tt-clarification-2", topic: "clarification", level: "medium", src: "2012 Human Sciences",
  title: "The meaning of gender", place: "Classroom", place_icon: "🏫", character: "Mrs Bennani, the teacher", character_icon: "👩", voice: "female",
  intro: "The unit is Women & Power. Mrs Bennani is talking about gender equality.",
  outro: "Excellent. Asking for clarification is how good students learn.",
  turns: [
    ["Gender equality is one of the Sustainable Development Goals. Any questions?",
      "Sorry, I don't quite follow. What do you mean by \"gender\"?", "That's a great idea! Let's do it.", "I'm sorry to hear that.",
      "\"I don't quite follow\" says you did not understand; \"What do you mean by…?\" asks for the meaning."],
    ["Gender means the roles that society gives to men and women.",
      "Do you mean that these roles are not natural?", "Could you lend me your pen?", "If only I had studied harder!",
      "\"Do you mean (that)…?\" checks that you have understood correctly."],
    ["Exactly. Many of them change from one culture to another.",
      "Could you give us an example, please?", "I'm certain you're wrong.", "Why don't we go to the cinema?",
      "Asking for an example is another way of asking for clarification."],
    ["For example, in some societies only women cook, but in others men cook too.",
      "Oh, I get it now. Thank you for explaining.", "I'm afraid I can't accept that.", "You'd better see a doctor.",
      "\"I get it now\" shows the explanation was clear."],
    ["Good. For homework, write a paragraph about women in politics.",
      "Sorry, how long should the paragraph be?", "Glad to hear that, congratulations!", "What a shame!",
      "Asking a precise question (how long?) clarifies what you have to do."],
  ],
});
add({
  id: "tt-clarification-3", topic: "clarification", level: "hard", src: "2015 Human Sciences",
  title: "A difficult lecture", place: "Classroom", place_icon: "🏫", character: "Mr Tazi, the philosophy teacher", character_icon: "🧔", voice: "male",
  intro: "Mr Tazi speaks fast and uses long words. You are lost.",
  outro: "Thank you for stopping me. I forget that I speak too fast!",
  turns: [
    ["Matrimony, as an institution, has evolved considerably in contemporary societies.",
      "Excuse me, sir. I'm not sure I understand the word \"matrimony\".", "I agree. Marriage has changed a lot.", "Would you like me to open the window?",
      "\"I'm not sure I understand…\" politely says you are lost."],
    ["Matrimony is simply another word for marriage.",
      "So, are you saying that marriage has changed a lot?", "Yes, I'm sure he is married.", "I wish I were married.",
      "\"So, are you saying that…?\" rephrases to check your understanding."],
    ["Precisely. Young people marry later, and both partners often work.",
      "Sorry, I didn't catch the last part. Could you say it again more slowly?", "Never mind, it doesn't matter.", "You must be joking!",
      "\"I didn't catch…\" + \"Could you say it again more slowly?\" asks for repetition."],
    ["Of course. Both partners, husband and wife, often have a job.",
      "Now I see what you mean. Thank you.", "I'm sorry to hear that.", "What about going out tonight?",
      "\"Now I see what you mean\" closes the clarification."],
    ["Can you summarise the idea in your own words?",
      "If I've understood correctly, marriage today is more equal than before.", "Sorry, I don't know what you mean by \"summarise\" and I don't care.", "Could I borrow your book?",
      "\"If I've understood correctly…\" checks your understanding by summarising."],
  ],
});

// ---------------------------------------------------------------------------
// ☕ Asking for & giving opinions · Agreeing & disagreeing · Café
// ---------------------------------------------------------------------------
add({
  id: "tt-opinion-1", topic: "opinion", level: "easy", src: "2010 Sciences",
  title: "Social media talk", place: "Park", place_icon: "🌳", character: "Yasmine, your friend", character_icon: "👩", voice: "female",
  intro: "You meet Yasmine in the park after school.",
  outro: "I like talking with you: you always have an opinion!",
  turns: [
    ["What do you think of social media?",
      "In my opinion, it's useful but we spend too much time on it.", "Sorry, I'm late.", "You should go to bed early.",
      "\"In my opinion…\" gives your opinion."],
    ["I agree with you. I spend four hours a day on my phone!",
      "Me too. I think we should use it less.", "Congratulations!", "Could you pass the sugar, please?",
      "\"Me too\" agrees, and \"I think…\" adds your opinion."],
    ["But I think social media is the best way to learn English.",
      "I'm not sure about that. Books are better, I think.", "I'm sorry to hear that.", "What do you mean by \"English\"?",
      "\"I'm not sure about that\" politely disagrees."],
    ["Maybe you're right. Books help a lot.",
      "Exactly! We can use both.", "How sad!", "If only I had a phone.",
      "\"Exactly!\" agrees strongly."],
  ],
});
add({
  id: "tt-opinion-2", topic: "opinion", level: "medium", src: "2011 Arts (resit)",
  title: "Should women work?", place: "Classroom", place_icon: "🏫", character: "Karim, your classmate", character_icon: "👦", voice: "male",
  intro: "Before the lesson starts, Karim is reading a newspaper article about women and work.",
  outro: "We don't agree on everything, but that's a good discussion.",
  turns: [
    ["This article says women should stay at home. What's your view?",
      "Personally, I think women shouldn't stay at home. They can work and succeed.", "I'd like a coffee, please.", "I'm afraid I'm late.",
      "\"Personally, I think…\" gives your opinion."],
    ["I see your point, but who will take care of the children?",
      "As far as I'm concerned, fathers can take care of them too.", "Could you lend me your newspaper?", "Glad to hear that!",
      "\"As far as I'm concerned…\" introduces your opinion."],
    ["Hmm. Women are now ministers and engineers in Morocco.",
      "You're absolutely right. That's a great change.", "I'm sorry, I didn't mean it.", "Why not go to the gym?",
      "\"You're absolutely right\" agrees strongly."],
    ["But I think men are better leaders.",
      "I'm afraid I disagree. Leadership has nothing to do with gender.", "I agree, men are always right.", "What a pity!",
      "\"I'm afraid I disagree\" disagrees politely."],
    ["Well, what do you think about women in politics, then?",
      "In my view, we need more women in parliament.", "What do you mean by \"women\"?", "I'd rather not.",
      "\"In my view…\" gives an opinion."],
  ],
});
add({
  id: "tt-opinion-3", topic: "opinion", level: "hard", src: "2010 Sciences, 2010 Arts (resit)",
  title: "The brain drain debate", place: "Café", place_icon: "☕", character: "Omar and Salma, your friends", character_icon: "🧑", voice: "male",
  intro: "Omar has just got a scholarship to study in Canada.",
  outro: "Whatever we think, Omar, we wish you good luck!",
  turns: [
    ["I'm going to study in Canada and maybe stay there. Is that a bad thing?",
      "Well, it seems to me that it's your right, but Morocco needs you too.", "Sorry to hear that.", "Would you mind closing the door?",
      "\"It seems to me that…\" gives a careful opinion."],
    ["Salma says brain drain is a disaster for poor countries. Do you agree with her?",
      "I partly agree with her. It's a loss, but emigrants also send money home.", "I'm sure it will rain tomorrow.", "What about pizza?",
      "\"I partly agree\" agrees only in part, a nuanced answer."],
    ["But they could come back with experience and new ideas!",
      "That's a good point. Some of them come back and create businesses.", "I'm sorry, I didn't do it on purpose.", "Could I use your phone?",
      "\"That's a good point\" agrees with an argument."],
    ["So the government shouldn't do anything about it?",
      "I don't think so. I believe it should offer better salaries to keep them.", "Yes, I'd love to.", "You must be tired.",
      "\"I don't think so\" disagrees; \"I believe…\" gives your opinion."],
    ["Hmm. How do you feel about leaving Morocco yourself one day?",
      "To be honest, I'd prefer to study abroad and then come back.", "I wish you had left.", "Congratulations, well done!",
      "\"To be honest…\" introduces a personal opinion."],
  ],
});

// ---------------------------------------------------------------------------
// 🏥 Asking for & giving advice · Hospital
// ---------------------------------------------------------------------------
add({
  id: "tt-advice-1", topic: "advice", level: "easy", src: "2012 Arts",
  title: "No appetite", place: "Hospital", place_icon: "🏥", character: "Dr Amrani", character_icon: "👩", voice: "female",
  intro: "You have felt tired for a week. You visit Dr Amrani.",
  outro: "Follow my advice and come back in two weeks. Get well soon!",
  turns: [
    ["Hello. What's the problem?",
      "I have no appetite these days. What should I do?", "I'm sorry, I broke your vase.", "In my opinion, doctors work hard.",
      "\"What should I do?\" asks for advice."],
    ["Do you sleep well?",
      "Not really. I study until two in the morning. Any advice?", "Yes, I'd love to.", "Glad to hear that!",
      "\"Any advice?\" asks for advice in an informal way."],
    ["You should go to bed earlier and eat breakfast every morning.",
      "Thank you, doctor. I'll do that.", "I'm afraid I disagree.", "What a pity!",
      "Thank the person who gives you advice."],
    ["And you'd better not drink coffee at night.",
      "OK. That's good advice.", "Could you repeat the page number?", "If only I had a car.",
      "\"That's good advice\" accepts the advice."],
  ],
});
add({
  id: "tt-advice-2", topic: "advice", level: "medium", src: "2010 Human Sciences (resit)",
  title: "Exam stress", place: "Hospital", place_icon: "🏥", character: "Dr Idrissi", character_icon: "👨", voice: "male",
  intro: "The BAC is in one month. You have headaches and you can't sleep.",
  outro: "Remember: a healthy body helps a healthy mind. Good luck in your exam!",
  turns: [
    ["So, you can't sleep. Is something worrying you?",
      "Yes, I'm stressed about the BAC. What would you advise me to do?", "Yes, I'm sure it's the weather.", "Sorry, what does \"worry\" mean?",
      "\"What would you advise me to do?\" asks for advice formally."],
    ["If I were you, I'd make a revision timetable.",
      "That sounds like a good idea. What else can I do?", "I wish I were a doctor.", "Could you translate this article?",
      "Accept the advice and ask for more."],
    ["Why don't you do some sport? A short walk every day helps.",
      "I'll try that. Should I take some medicine?", "I'm sorry to hear that.", "How dare you!",
      "\"Should I…?\" asks for more specific advice."],
    ["I don't recommend medicine. You ought to relax and breathe deeply instead.",
      "OK, I won't take any. Thanks for the advice.", "What do you mean by \"breathe\"? I don't care.", "Congratulations!",
      "Accept the advice and thank the doctor."],
    ["One last thing: it's a good idea to stop using your phone an hour before bed.",
      "You're right. I'll follow your advice.", "Would you like some tea?", "If only you had told me!",
      "\"I'll follow your advice\" accepts the advice."],
  ],
});
add({
  id: "tt-advice-3", topic: "advice", level: "hard", src: "2015 Arts (resit)",
  title: "Helping a friend", place: "Home", place_icon: "🏠", character: "Nadia, a nurse and your cousin", character_icon: "👩", voice: "female",
  intro: "Your cousin Nadia, a nurse, is visiting your family. Today she needs YOUR advice.",
  outro: "Thank you! You give advice like a real doctor.",
  turns: [
    ["My friend wants to study in the USA but she finds Americans hard to understand. What do you think she should do?",
      "She should watch American films with subtitles every day.", "I'm sorry, she's late.", "Could she lend me her laptop?",
      "\"She should…\" gives advice about someone else."],
    ["She's also worried about money. Any suggestions?",
      "If I were her, I'd apply for a scholarship.", "I'd rather stay at home.", "What a pity she has money!",
      "\"If I were her, I'd…\" gives advice with the second conditional."],
    ["And she doesn't know anyone there. She's afraid of feeling lonely.",
      "It might be a good idea for her to join a student association.", "I'm sure she's lonely now.", "Sorry, I didn't do my homework.",
      "\"It might be a good idea to…\" gives gentle advice."],
    ["What about me? I work night shifts and I'm always tired. What do you advise?",
      "You'd better ask your boss for day shifts.", "You must have worked hard.", "Me neither.",
      "\"You'd better…\" gives strong advice."],
    ["I asked last month, but he refused.",
      "In that case, you ought to rest on your days off and eat well.", "Congratulations, I'm happy for you!", "Could I have the bill, please?",
      "\"You ought to…\" gives advice."],
  ],
});

// ---------------------------------------------------------------------------
// 🛒 Making & responding to complaints · Shop
// ---------------------------------------------------------------------------
add({
  id: "tt-complaining-1", topic: "complaining", level: "easy", src: "2010 Human Sciences (resit), 2011 Sciences",
  title: "The wrong size", place: "Shop", place_icon: "🛒", character: "The shop assistant", character_icon: "🧑", voice: "male",
  intro: "Yesterday you bought a T-shirt. At home, you saw that it was too small.",
  outro: "Here's your new T-shirt. Sorry again, and have a nice day!",
  turns: [
    ["Good morning. Can I help you?",
      "I'm afraid there's a problem. This T-shirt is too small.", "Yes, I'd like to buy the whole shop.", "Congratulations!",
      "\"I'm afraid there's a problem…\" starts a polite complaint."],
    ["Oh, I'm sorry. Did you buy it here?",
      "Yes, I bought it yesterday. Here's the receipt.", "No, thank you.", "I wish I had bought it.",
      "Give the facts clearly when you complain."],
    ["I'm really sorry. Would you like a bigger size?",
      "Yes, please. A medium, if you have one.", "I'm sorry to hear that.", "In my opinion, T-shirts are nice.",
      "Accept the shop's solution politely."],
    ["Here you are. A medium in the same colour.",
      "Thank you very much.", "How dare you!", "What do you mean by \"colour\"?",
      "Thank the assistant when the problem is solved."],
  ],
});
add({
  id: "tt-complaining-2", topic: "complaining", level: "medium", src: "2012 Sciences",
  title: "Bad service", place: "Restaurant", place_icon: "🍝", character: "The restaurant manager", character_icon: "🤵", voice: "male",
  intro: "You waited forty minutes for a cold meal. You ask to see the manager.",
  outro: "Thank you for telling us. We hope to see you again.",
  turns: [
    ["Good evening. Can I help you, sir?",
      "I'm sorry to say this, but the service here is very bad.", "Yes, the food is delicious!", "Could you help me with my homework?",
      "\"I'm sorry to say this, but…\" is a polite way to complain (2012 exam)."],
    ["Oh, I'm sorry. What exactly happened?",
      "We waited forty minutes and the food was cold.", "Nothing, everything is perfect.", "I'm sure you are right.",
      "Explain the problem precisely."],
    ["I do apologise. I'll talk to the waiter immediately.",
      "Thank you. I hope it won't happen again.", "That's OK, it's my fault.", "Why don't we dance?",
      "Accept the apology and ask that it does not happen again."],
    ["Can I bring you a hot meal? It's free, of course.",
      "That's very kind of you. Yes, please.", "No, I want to complain again!", "What a pity!",
      "Accept the offer politely."],
    ["Here you are. Is everything all right now?",
      "Yes, it's delicious. Thank you for your help.", "I'm afraid I disagree.", "I wish I were hungry.",
      "End the complaint politely when it is solved."],
  ],
});
add({
  id: "tt-complaining-3", topic: "complaining", level: "hard", src: "2011 Human Sciences",
  title: "A dirty hotel room", place: "Hotel", place_icon: "🏨", character: "Mrs Lahlou, the hotel manager", character_icon: "👩", voice: "female",
  intro: "You are on holiday. Your hotel room is dirty and the air conditioner is broken.",
  outro: "Your new room is ready. Please accept our apologies once more.",
  turns: [
    ["Good morning. How was your night?",
      "Not very good, I'm afraid. I'd like to make a complaint about my room.", "Excellent, thank you!", "Could I have your phone number?",
      "\"I'd like to make a complaint about…\" is a formal complaint."],
    ["I'm sorry to hear that. What seems to be the problem?",
      "The room is dirty, and the air conditioner doesn't work.", "I'm sure it will be sunny.", "I wish you a nice day.",
      "Say exactly what is wrong."],
    ["I'm terribly sorry. The cleaner was ill yesterday.",
      "I understand, but I'm paying for a clean room. It's not acceptable.", "Never mind. Dirty rooms are fine.", "Congratulations!",
      "\"It's not acceptable\" insists firmly but politely."],
    ["You're right. We can give you another room immediately.",
      "That would be fine. Could someone help me with my bags?", "How sad!", "I'm afraid I can't.",
      "Accept the solution and make a request."],
    ["Of course. And we'd like to offer you a free dinner tonight.",
      "That's very kind of you. Thank you for solving the problem.", "I'm still not happy, I'll never come back!", "You must be the cleaner.",
      "Thank the manager when the complaint is handled well."],
  ],
});

// ---------------------------------------------------------------------------
// 📚 Making & responding to requests · Library
// ---------------------------------------------------------------------------
add({
  id: "tt-requests-1", topic: "requests", level: "easy", src: "2011 Sciences",
  title: "A photocopy, please", place: "Library", place_icon: "📚", character: "Mrs Fassi, the librarian", character_icon: "👵", voice: "female",
  intro: "You need a book and a photocopy for your project.",
  outro: "Good luck with your project!",
  turns: [
    ["Hello. What can I do for you?",
      "Could you help me find a book about the environment, please?", "I'm sorry, I'm late.", "In my opinion, libraries are quiet.",
      "\"Could you…, please?\" makes a polite request."],
    ["Sure. It's on the second shelf. Here it is.",
      "Thank you. Could you make a photocopy of this page for me, please?", "What a shame!", "You should read more.",
      "A second polite request (2011 exam: \"Could you make a photocopy for me, please?\")."],
    ["Of course. Is one copy enough?",
      "Yes, one is enough, thanks.", "I'm afraid I disagree.", "If only I had a copy.",
      "Answer the question and thank her."],
    ["Here you are.",
      "Thanks a lot.", "Sorry to hear that.", "Do you mean the library?",
      "Thank the person who helped you."],
  ],
});
add({
  id: "tt-requests-2", topic: "requests", level: "medium", src: "2015 Arts",
  title: "Can you lend me some money?", place: "Classroom", place_icon: "🏫", character: "James, your classmate", character_icon: "👦", voice: "male",
  intro: "You are working with James in class. You want to buy a camera for the school club.",
  outro: "Don't forget to give it back next week!",
  turns: [
    ["You look worried. What's wrong?",
      "I need 200 dirhams for a camera. Could you lend me some money?", "I'm sure you are worried.", "Congratulations!",
      "\"Could you lend me…?\" makes a request."],
    ["Hmm, I've only got 100 dirhams.",
      "That's fine. Would you mind lending me 100, then?", "What a pity, I don't need it.", "I wish I had a camera.",
      "\"Would you mind + -ing\" is a very polite request."],
    ["No problem. When can you give it back?",
      "Next week, I promise. Thank you so much.", "Never, I'm afraid.", "Why don't we go to the beach?",
      "Thank the person who accepts your request."],
    ["Now, can you do something for me? Could you explain this maths exercise?",
      "Sure, I'd be happy to.", "No, thanks. I'm full.", "I'm sorry to hear that.",
      "\"Sure, I'd be happy to\" accepts a request."],
    ["And could you also do my homework for me?",
      "I'm sorry, but I can't do that. I can help you, though.", "Certainly. I'll do all your homework.", "Congratulations!",
      "\"I'm sorry, but I can't…\" refuses a request politely."],
  ],
});
add({
  id: "tt-requests-3", topic: "requests", level: "hard", src: "2011 Sciences (resit)",
  title: "A formal request", place: "Library", place_icon: "📚", character: "Mr Berrada, the director of the library", character_icon: "👨", voice: "male",
  intro: "You want to organise a reading club in the city library.",
  outro: "I'll send you an email with the details. Welcome to the library!",
  turns: [
    ["Good afternoon. You asked to see me?",
      "Yes. I was wondering if we could use a room for a reading club.", "Yes, I'd like to complain.", "What do you mean by \"library\"?",
      "\"I was wondering if…\" is a very formal request."],
    ["That's possible. How often would you meet?",
      "Every Saturday. Would it be possible to have the room in the morning?", "I'm afraid I'm late.", "I'm sure it's possible.",
      "\"Would it be possible to…?\" is a formal request."],
    ["Saturday mornings are fine. Anything else?",
      "Could you possibly lend us ten copies of a novel?", "No, I wish you had.", "You'd better close the library.",
      "\"Could you possibly…?\" is a polite request."],
    ["I'm afraid we only have five copies.",
      "That's all right. Five copies will be enough to start.", "How dare you!", "I'm sorry to hear that you have books.",
      "Respond politely to a partial refusal."],
    ["Could you ask the members to be quiet in the corridors?",
      "Of course. You can count on us.", "No, I won't. We like noise.", "What about a party?",
      "\"Of course / You can count on us\" accepts a request."],
  ],
});

// ---------------------------------------------------------------------------
// 🏠 Apologising & responding to apologies · Home
// ---------------------------------------------------------------------------
add({
  id: "tt-apologising-1", topic: "apologising", level: "easy", src: "2011 Arts",
  title: "The lost dictionary", place: "Home", place_icon: "🏠", character: "Sara, your sister", character_icon: "👧", voice: "female",
  intro: "You borrowed Sara's dictionary last week, and now you can't find it.",
  outro: "OK, I forgive you. But be careful next time!",
  turns: [
    ["Where's my dictionary? I need it for my exam.",
      "I'm really sorry. I think I've lost it.", "Glad to hear that!", "In my view, dictionaries are useful.",
      "\"I'm really sorry\" apologises (2011 exam situation)."],
    ["What?! It was a present from Dad!",
      "I know. I do apologise. It was careless of me.", "Never mind.", "Could you buy me a new one?",
      "\"I do apologise\" is a strong apology; admit your mistake."],
    ["What are you going to do?",
      "I'll buy you a new one tomorrow, I promise.", "Nothing. It's your problem.", "What a pity!",
      "Offer to repair the damage."],
    ["OK. And you can use mine until then.",
      "Thank you. That's kind of you.", "I'm afraid I disagree.", "Sorry, what does \"mine\" mean?",
      "Thank the person who accepts your apology."],
  ],
});
add({
  id: "tt-apologising-2", topic: "apologising", level: "medium", src: "2011 Human Sciences",
  title: "Late again!", place: "Home", place_icon: "🏠", character: "Your father", character_icon: "👨", voice: "male",
  intro: "You promised to be home at 8. It's 10 o'clock.",
  outro: "Go and eat your dinner. And charge your phone!",
  turns: [
    ["You're late again! It's ten o'clock!",
      "I'm terribly sorry, Dad. I didn't see the time.", "Congratulations!", "You should sleep early.",
      "\"I'm terribly sorry\" apologises strongly."],
    ["We called you five times. Why didn't you answer?",
      "Sorry, my phone battery was dead. It won't happen again.", "I'm sure you called.", "What do you mean by \"called\"?",
      "Give a reason and promise: \"It won't happen again.\""],
    ["Your mother was very worried.",
      "Please forgive me. I'll apologise to her too.", "That's her problem.", "Could you lend me some money?",
      "\"Please forgive me\" asks for forgiveness."],
    ["Well, I accept your apology. But next time, call us.",
      "I promise I will. Thank you for understanding.", "No, thanks.", "If only I had stayed out later!",
      "Thank the person who accepts your apology."],
    ["By the way, I'm sorry I shouted at you.",
      "That's all right, Dad. I deserved it.", "How dare you!", "I'm afraid I can't.",
      "\"That's all right\" responds to an apology."],
  ],
});
add({
  id: "tt-apologising-3", topic: "apologising", level: "hard", src: "2015 Sciences (resit)",
  title: "The neighbour's car", place: "Neighbourhood", place_icon: "🏘️", character: "Mr Chraibi, your neighbour", character_icon: "👴", voice: "male",
  intro: "Mr Chraibi parked in front of your garage. Your mother can't take her car out.",
  outro: "Thank you for being so kind. Good neighbours are precious.",
  turns: [
    ["Good morning! Is everything all right?",
      "Excuse me, Mr Chraibi, but your car is in front of our garage. My mother can't go out.", "Yes, everything is perfect.", "Glad to hear that!",
      "Complain politely: \"Excuse me, but…\"."],
    ["Oh no! I'm so sorry. I came back very late and I didn't notice.",
      "Don't worry. These things happen.", "You must be joking!", "I wish I had a car.",
      "\"Don't worry / These things happen\" accepts an apology."],
    ["I'll move it right now. Please tell your mother I apologise.",
      "No problem. I'll tell her.", "I'm sorry to hear that.", "Would you like some tea?",
      "\"No problem\" responds kindly to an apology."],
    ["Actually, I also have to apologise for the noise last night. It was my son's birthday.",
      "That's quite all right. I hope he had a nice party.", "That's not acceptable! I'll call the police.", "What do you mean by \"birthday\"?",
      "\"That's quite all right\" accepts an apology politely."],
    ["You're very kind. Please accept this cake from the party.",
      "Oh, you shouldn't have! Thank you very much.", "I'm afraid I disagree.", "Sorry, I took your keys by mistake.",
      "Accept a gift and thank the person."],
  ],
});

// ---------------------------------------------------------------------------
// 🎓 Responding to good news & bad news · Results day
// ---------------------------------------------------------------------------
add({
  id: "tt-news-1", topic: "news", level: "easy", src: "2012 Arts, 2013 Arts (resit)",
  title: "Results are out", place: "Results day", place_icon: "🎓", character: "Hamza, your best friend", character_icon: "🧑", voice: "male",
  intro: "The results of the regional exam are on the school wall.",
  outro: "Let's celebrate together this weekend!",
  turns: [
    ["I passed with a very good mark!",
      "Glad to hear that, congratulations!", "Oh, I'm sorry to hear that.", "Could you repeat that, please?",
      "\"Glad to hear that, congratulations!\" responds to good news (2012 exam)."],
    ["Thanks! And my brother failed his driving test.",
      "Oh, what a pity! He can try again.", "Great news!", "You should drive carefully.",
      "\"What a pity!\" responds to bad news."],
    ["And guess what? My parents are buying me a new guitar!",
      "Wow, that's great news! Lucky you!", "How sad!", "I'm afraid I disagree.",
      "\"That's great news!\" responds to good news."],
    ["But my cat is ill. She stopped eating.",
      "Oh no, I'm sorry to hear that. I hope she gets better soon.", "Fantastic!", "I'd love to.",
      "\"I'm sorry to hear that\" responds to bad news."],
  ],
});
add({
  id: "tt-news-2", topic: "news", level: "medium", src: "2015 Arts",
  title: "Good and bad results", place: "School yard", place_icon: "🏫", character: "Imane, your classmate", character_icon: "👩", voice: "female",
  intro: "Imane runs to you in the school yard with her results.",
  outro: "Thank you for being there for me. You're a true friend.",
  turns: [
    ["I got 18 in English! I can't believe it!",
      "That's wonderful! Well done, you deserve it.", "Oh dear, I'm so sorry.", "What do you mean by \"English\"?",
      "\"Well done, you deserve it\" congratulates someone."],
    ["But I failed in maths. I only got 6.",
      "Oh, that's a shame. Don't worry, you'll do better next time.", "Congratulations!", "I'm sure you passed.",
      "\"That's a shame\" + encouragement responds to bad news."],
    ["And my grandfather is in hospital.",
      "I'm so sorry. I hope he'll recover soon.", "That's great news!", "Why don't we go out?",
      "Show sympathy for bad news."],
    ["The doctor says it's not serious. He'll be home on Friday.",
      "What a relief! I'm really happy for you.", "How terrible!", "You'd better see a doctor.",
      "\"What a relief!\" responds to good news after worry."],
    ["And I've just won a scholarship to study in Rabat!",
      "Congratulations! That's fantastic news!", "Never mind.", "I'm afraid I can't come.",
      "\"Congratulations! That's fantastic news!\" responds to good news."],
  ],
});
add({
  id: "tt-news-3", topic: "news", level: "hard", src: "2016 Arts (resit)",
  title: "A day of news", place: "Teacher's office", place_icon: "🏫", character: "Mrs Saidi, your English teacher", character_icon: "👩", voice: "female",
  intro: "Mrs Saidi calls you to her office. She has news for you.",
  outro: "Whatever happens, I'm proud of you. See you next year at university!",
  turns: [
    ["I have some good news: your essay won the national writing competition!",
      "Really? That's amazing! I'm so glad to hear that.", "Oh, how awful!", "Could you lend me a pen?",
      "Show happiness and surprise at good news."],
    ["Unfortunately, the trip to London for the winners has been cancelled.",
      "Oh, what a disappointment! I was really looking forward to it.", "Fantastic! I'm delighted.", "Sorry, I'm late.",
      "\"What a disappointment!\" responds to bad news."],
    ["Your classmate Reda had an accident yesterday. He broke his leg.",
      "That's terrible news. Please give him my best wishes.", "Lucky him!", "I wish I had broken my leg.",
      "Show sympathy: \"That's terrible news.\""],
    ["The good news is that he can still take the exam in June.",
      "Thank goodness! That's a relief.", "How sad!", "I'm afraid I disagree with Reda.",
      "\"Thank goodness!\" responds to good news after bad news."],
    ["Oh, and the school will publish your essay in the magazine.",
      "That's brilliant! Thank you so much for telling me.", "I'm sorry to hear that.", "What do you mean by \"magazine\"? I'm not interested.",
      "\"That's brilliant!\" responds to good news."],
  ],
});

// ---------------------------------------------------------------------------
// 🎨 Making & responding to suggestions · Youth club
// ---------------------------------------------------------------------------
add({
  id: "tt-suggestions-1", topic: "suggestions", level: "easy", src: "2012 Human Sciences, 2011 Sciences",
  title: "Weekend plans", place: "Youth club", place_icon: "🎨", character: "Anas, a club member", character_icon: "🧒", voice: "male",
  intro: "The youth club is planning an activity for the weekend.",
  outro: "Great! See you on Sunday at nine.",
  turns: [
    ["What shall we do this weekend?",
      "What about cleaning the beach?", "I'm sorry, I didn't mean it.", "Glad to hear that!",
      "\"What about + -ing?\" makes a suggestion."],
    ["That's a good idea! When?",
      "Let's go on Sunday morning.", "I'm sure it's Sunday.", "What a pity!",
      "\"Let's…\" makes a suggestion."],
    ["Why don't we invite other clubs too?",
      "Great idea! The more, the better.", "I'm afraid I'm ill.", "Could you repeat?",
      "\"Great idea!\" accepts a suggestion."],
    ["Shall we take sandwiches?",
      "Yes, why not?", "I'm sorry to hear that.", "In my opinion, the sea is blue.",
      "\"Yes, why not?\" accepts a suggestion."],
  ],
});
add({
  id: "tt-suggestions-2", topic: "suggestions", level: "medium", src: "2014 Arts",
  title: "Helping the village", place: "Youth club", place_icon: "🎨", character: "Leila, the club president", character_icon: "👩", voice: "female",
  intro: "The association wants to help a village in the mountains this winter.",
  outro: "Thank you all. Our village project is ready!",
  turns: [
    ["How can we help the village this winter?",
      "Why don't we collect warm clothes for the children?", "I wish we had been there.", "Could I leave early?",
      "\"Why don't we…?\" makes a suggestion."],
    ["Excellent. What else could we do?",
      "We could also organise free lessons for the pupils.", "I'm afraid I disagree with the village.", "Congratulations!",
      "\"We could…\" makes a suggestion."],
    ["Some members suggest a concert to raise money. What do you think?",
      "That sounds great. Count me in!", "I'm sorry I'm late.", "What do you mean by \"members\"?",
      "\"That sounds great\" accepts a suggestion."],
    ["How about going there by bike? It's 80 kilometres.",
      "I'm not sure that's a good idea. It's too far. Let's take a bus instead.", "Yes, let's walk 200 kilometres!", "Glad to hear that!",
      "Refuse politely and make another suggestion."],
    ["You're right. Shall we leave on the first of December?",
      "Fine with me.", "How sad!", "If only I had a bike.",
      "\"Fine with me\" accepts a suggestion."],
  ],
});
add({
  id: "tt-suggestions-3", topic: "suggestions", level: "hard", src: "2014 Arts",
  title: "Saving the environment", place: "Youth club", place_icon: "🎨", character: "Mr Ouazzani, the club adviser", character_icon: "🧓", voice: "male",
  intro: "The club wants a project for Earth Day. Mr Ouazzani asks for ideas.",
  outro: "What a creative group! Let's make Earth Day special.",
  turns: [
    ["We need a project for Earth Day. Any ideas?",
      "I suggest planting trees in the school yard.", "I'm sorry to say this, but you're late.", "I'm sure it will rain.",
      "\"I suggest + -ing\" makes a formal suggestion."],
    ["Good. How could we reduce plastic at school?",
      "It might be a good idea to give every pupil a metal water bottle.", "I wish I were plastic.", "Could you lend me a bottle?",
      "\"It might be a good idea to…\" suggests gently."],
    ["Someone suggested closing the school for a day to save energy.",
      "I'm afraid that's not a good idea. Pupils would lose a day of lessons.", "Great! Let's close it forever.", "Congratulations!",
      "Refuse a suggestion politely with a reason."],
    ["Fair point. What do you suggest instead?",
      "How about switching off the lights and computers when we leave the classrooms?", "Nothing, I'm tired.", "What a pity!",
      "\"How about + -ing?\" makes a new suggestion."],
    ["Let's make posters to explain all this to the pupils. What do you say?",
      "That's a brilliant idea. I can draw them.", "I'm sorry to hear that.", "You must have made posters.",
      "Accept a suggestion and offer to help."],
  ],
});

// ---------------------------------------------------------------------------
// 🌳 Expressing regrets & wishes · Park
// ---------------------------------------------------------------------------
add({
  id: "tt-regrets-1", topic: "regrets", level: "easy", src: "2014 Arts",
  title: "On the bench", place: "Park", place_icon: "🌳", character: "Your grandfather", character_icon: "👴", voice: "male",
  intro: "You sit on a bench in the park with your grandfather.",
  outro: "Remember: study hard now, and you won't have regrets later.",
  turns: [
    ["You look sad today. What's wrong?",
      "I failed my test. I wish I had studied more.", "I'm sure you're sad.", "Congratulations!",
      "\"I wish I had + past participle\" expresses a regret about the past."],
    ["Don't be sad. When I was young, I left school at twelve.",
      "Really? Do you regret it?", "Glad to hear that!", "Could you lend me your bench?",
      "Ask about someone's regrets."],
    ["Yes. I wish I had continued my studies.",
      "If only you had had the chance!", "Let's go to the cinema.", "I'm afraid I disagree.",
      "\"If only + past perfect\" expresses regret."],
    ["And you? What do you wish for now?",
      "I wish I could speak English fluently.", "I'm sorry to hear that.", "You should drink tea.",
      "\"I wish I could…\" expresses a wish about the present."],
  ],
});
add({
  id: "tt-regrets-2", topic: "regrets", level: "medium", src: "2014 Sciences",
  title: "Missed chances", place: "Park", place_icon: "🌳", character: "Mrs Rahmouni, a retired teacher", character_icon: "👵", voice: "female",
  intro: "An old teacher feeds the birds in the park. She starts talking to you.",
  outro: "Life is long, young one. Make good choices!",
  turns: [
    ["I was offered a job in Paris once, but I said no.",
      "Do you regret not taking it?", "Glad to hear that, congratulations!", "I'm sorry, I took your bread.",
      "\"Do you regret + -ing?\" asks about regrets."],
    ["Sometimes. I wish I had been braver.",
      "I understand. If only we could go back in time!", "You must be very brave.", "What about Paris?",
      "\"If only we could…\" is a wish."],
    ["What about you? Is there anything you regret?",
      "I regret not spending more time with my grandmother before she died.", "I regret to inform you that it's raining.", "Yes, I'd love to.",
      "\"I regret + -ing\" expresses regret."],
    ["Oh, I'm sorry. She would be proud of you.",
      "Thank you. I wish she could see me now.", "I'm afraid I can't.", "That's great news!",
      "\"I wish she could…\" expresses a wish."],
    ["And what about the future?",
      "I hope I'll get my BAC and study medicine.", "If only I hadn't been born.", "Sorry, I'm late.",
      "\"I hope…\" expresses a wish for the future."],
  ],
});
add({
  id: "tt-regrets-3", topic: "regrets", level: "hard", src: "2015 Arts (resit)",
  title: "A lesson from the past", place: "Café", place_icon: "☕", character: "Ahmed, an old friend of the family", character_icon: "🧔", voice: "male",
  intro: "Ahmed emigrated at twenty and came back after forty years. You meet him at a café.",
  outro: "Talking to you makes me feel young again. Thank you!",
  turns: [
    ["I left Morocco when I was your age. I never finished school.",
      "Do you wish you had stayed and finished your studies?", "I'm sure you finished school.", "What a lovely park!",
      "Ask about a regret with \"Do you wish you had…?\""],
    ["Yes. If I had studied, I would have had a better job.",
      "That's a pity. But you can still learn new things.", "Fantastic! Well done!", "Could you lend me your car?",
      "Respond to someone's regret with sympathy."],
    ["I also wish my children spoke Arabic. They only speak French.",
      "If only they had learnt it when they were young!", "I'm afraid I'm late.", "You'd better speak French.",
      "\"If only + past perfect\" expresses regret about the past."],
    ["What would you do differently if you could start your life again?",
      "I'd read more books. I regret wasting so much time on video games.", "I'm sorry to hear that.", "What about a coffee?",
      "\"I regret + -ing\" expresses a regret."],
    ["You're still young. What do you wish for?",
      "I wish I could travel around the world one day.", "I wish I had been born in 1800 and never travelled.", "Congratulations!",
      "\"I wish I could…\" expresses a wish."],
  ],
});

// ---------------------------------------------------------------------------
// 🚓 Expressing certainty & possibility · Police station
// ---------------------------------------------------------------------------
add({
  id: "tt-certainty-1", topic: "certainty", level: "easy", src: "2015 Human Sciences",
  title: "The missing bike", place: "Police station", place_icon: "🚓", character: "Inspector Kabbaj", character_icon: "🕵️", voice: "male",
  intro: "Your bike was stolen in front of the school. You go to the police station.",
  outro: "We'll find your bike. I'm sure of it!",
  turns: [
    ["So, your bike was stolen. When?",
      "I'm sure it was between eight and ten this morning.", "I'm sorry to hear that.", "Could you lend me your bike?",
      "\"I'm sure…\" expresses certainty."],
    ["Did you lock it?",
      "Yes, I'm absolutely certain I locked it.", "What a pity!", "Why don't we lock it?",
      "\"I'm absolutely certain…\" expresses strong certainty."],
    ["Did anyone see the thief?",
      "Maybe the guard saw him. He's always at the gate.", "Glad to hear that!", "I wish I were a thief.",
      "\"Maybe…\" expresses possibility, not certainty."],
    ["The guard says he saw a boy in a red cap.",
      "It must be the boy from the next street. He has a red cap.", "Congratulations to the boy!", "I'd rather not.",
      "\"It must be…\" expresses a strong deduction."],
  ],
});
add({
  id: "tt-certainty-2", topic: "certainty", level: "medium", src: "2016 Sciences",
  title: "Who broke the window?", place: "Police station", place_icon: "🚓", character: "Detective Amina Slaoui", character_icon: "🕵️", voice: "female",
  intro: "A window of the school library was broken last night. You are a witness.",
  outro: "Thanks to you, the case is almost solved.",
  turns: [
    ["You were near the school at 9 pm. Did you see anything?",
      "Yes. I'm positive I saw two people near the library.", "Sorry, I'm late again.", "What about a coffee?",
      "\"I'm positive…\" expresses certainty."],
    ["Could they have been students?",
      "They might have been students, but I'm not sure. It was dark.", "Of course, I'm happy for them.", "Could you repeat that slowly, please, and buy me a cake?",
      "\"They might have been…\" expresses possibility in the past."],
    ["We found a football in the library.",
      "Then they must have been playing football and broken the window by accident.", "I'm sorry, I broke it.", "What a lovely ball!",
      "\"They must have + past participle\" is a strong deduction about the past."],
    ["The guard was at home. Could he have seen them?",
      "No, he can't have seen them. His house is far from the school.", "Yes, I'm sure he is the thief.", "Glad to hear that!",
      "\"He can't have + past participle\" says something is impossible."],
    ["Two boys came this morning to say sorry.",
      "I knew it! I was sure it was an accident.", "What do you mean by \"boys\"?", "I wish they had broken more windows.",
      "\"I was sure…\" expresses certainty."],
  ],
});
add({
  id: "tt-certainty-3", topic: "certainty", level: "hard", src: "2017 Human Sciences (resit)",
  title: "The mystery of the museum", place: "Museum", place_icon: "🏛️", character: "Inspector Benjelloun", character_icon: "🕵️", voice: "male",
  intro: "A painting disappeared from the city museum. The inspector meets you there: he needs your help.",
  outro: "Brilliant reasoning! You should become a detective.",
  turns: [
    ["The alarm didn't ring. What does that tell us?",
      "The thief must have known the code. It was probably someone who works there.", "Maybe the alarm is happy.", "Sorry to hear that.",
      "\"must have known\" (certain deduction) + \"probably\" (likely)."],
    ["The cleaner was on holiday in Agadir that day.",
      "Then she can't have taken it. She wasn't in the city.", "She must have taken it, I'm sure.", "What a lovely holiday!",
      "\"can't have taken\" says it is impossible."],
    ["The guard says he was asleep. Is that possible?",
      "It's possible, but it's unlikely. He drinks a lot of coffee.", "Certainly. I agree to everything.", "Could I see the painting, please?",
      "\"It's possible, but unlikely\" weighs possibility."],
    ["We found the director's car near the back door at midnight.",
      "He could have been there to check the museum, or he might be the thief.", "He must be innocent, I'm 100% sure.", "If only I had a car!",
      "\"could have / might be\" express possibilities."],
    ["The director had big debts and sold a painting last year.",
      "There's no doubt about it: he's the thief.", "Perhaps he likes paintings.", "Congratulations to the director!",
      "\"There's no doubt about it\" expresses total certainty."],
  ],
});

// ---------------------------------------------------------------------------
// 🏡 Asking for & giving permission · At home
// ---------------------------------------------------------------------------
add({
  id: "tt-permission-1", topic: "permission", level: "easy", src: "2012 Arts",
  title: "Can I go out?", place: "At home", place_icon: "🏡", character: "Your mother", character_icon: "👩", voice: "female",
  intro: "Your friends are playing football. You want to join them.",
  outro: "Have fun, and be back before dark!",
  turns: [
    ["What are you doing at the door?",
      "Can I go out to play football, Mum?", "I'm sorry to hear that.", "In my opinion, football is great.",
      "\"Can I…?\" asks for permission informally."],
    ["Have you finished your homework?",
      "Yes, I have. May I go now?", "Congratulations!", "I wish I had homework.",
      "\"May I…?\" asks for permission politely."],
    ["OK, you can go, but come back at six.",
      "Thanks, Mum! Could I use your phone to call Ali first?", "How sad!", "I'm afraid I disagree.",
      "\"Could I use…?\" asks for permission (2012 exam)."],
    ["Yes, of course. Here you are.",
      "Thank you!", "Never mind.", "What do you mean by \"phone\"?",
      "Thank the person who gives permission."],
  ],
});
add({
  id: "tt-permission-2", topic: "permission", level: "medium", src: "2017 Human Sciences",
  title: "A school trip", place: "At home", place_icon: "🏡", character: "Your father", character_icon: "👨", voice: "male",
  intro: "Your class is going on a three-day trip to Ifrane. You need your father's permission.",
  outro: "Here's the signed paper. Enjoy the snow!",
  turns: [
    ["You look like you want something!",
      "Would it be all right if I went on the school trip to Ifrane?", "I'm sure you want something.", "I'm sorry to say this, but you're wrong.",
      "\"Would it be all right if I + past\" asks for permission politely."],
    ["How long is the trip?",
      "Three days. Do you mind if I go?", "What a pity!", "Why don't we buy a car?",
      "\"Do you mind if I…?\" asks for permission."],
    ["I don't mind. But who will be with you?",
      "Two teachers. Could you sign this permission slip, please?", "I wish I were a teacher.", "Glad to hear that!",
      "Make a request after getting permission."],
    ["Can you take your brother's camera?",
      "I'm afraid not. He said I can't use it.", "Sure, I'll steal it.", "Congratulations!",
      "Explain politely that you don't have permission."],
    ["Never mind. You can take mine.",
      "Really? Thank you so much, Dad!", "How dare you!", "I'm sorry to hear that.",
      "Thank the person who gives permission."],
  ],
});
add({
  id: "tt-permission-3", topic: "permission", level: "hard", src: "2017 Sciences",
  title: "Studying abroad", place: "At home", place_icon: "🏡", character: "Your grandmother", character_icon: "👵", voice: "female",
  intro: "You want to apply for a summer course in Ireland. Your grandmother is head of the family.",
  outro: "Go, my child. And call me every day!",
  turns: [
    ["Your mother says you have something important to ask me.",
      "Yes, Grandma. I was wondering if I could apply for a summer course in Ireland.", "Yes, I'm sure it's important.", "What a shame!",
      "\"I was wondering if I could…\" asks for permission very politely."],
    ["Ireland? Alone? I'm not sure I can allow that.",
      "I understand, but would you allow me to go if a teacher came with us?", "Fine, I'll go anyway.", "Congratulations!",
      "Ask again politely, with a condition."],
    ["If a teacher is with you, I suppose it's possible.",
      "Thank you, Grandma. May I use your computer to fill in the form?", "I wish you had said no.", "You'd better stay.",
      "\"May I use…?\" asks for permission."],
    ["Of course you may. But you are not allowed to go out at night there.",
      "Of course. I promise I won't.", "I'm afraid I'll go out every night.", "How sad!",
      "Accept a rule with a promise."],
    ["Can I come with you to the airport when you leave?",
      "Of course you can! I'd love that.", "No, you can't. Never.", "What do you mean by \"airport\"?",
      "\"Of course you can\" gives permission."],
  ],
});

// ---------------------------------------------------------------------------
// 🔬 Defining · Science museum
// ---------------------------------------------------------------------------
add({
  id: "tt-defining-1", topic: "defining", level: "easy", src: "2008 Human Sciences, 2011 Sciences (resit)",
  title: "Words at the museum", place: "Science museum", place_icon: "🔬", character: "Hajar, the museum guide", character_icon: "👩", voice: "female",
  intro: "Your class visits the science museum. Hajar asks you questions.",
  outro: "Well done! You know your definitions.",
  turns: [
    ["Do you know what a polyglot is?",
      "A polyglot is someone who speaks many languages.", "I'm sorry, I'm a polyglot.", "Congratulations!",
      "Define a person with \"…is someone who…\" (2011 exam)."],
    ["Good! And what is a microscope?",
      "It's an instrument which makes small things look bigger.", "I'm sure it's big.", "What a pity!",
      "Define a thing with \"…is a thing/instrument which…\"."],
    ["Excellent. What does \"brain drain\" refer to?",
      "Brain drain refers to the emigration of skilled people to developed countries.", "In my opinion, brains are nice.", "Let's go to the café.",
      "\"…refers to…\" defines a concept (2008 exam)."],
    ["Perfect! What is a laboratory?",
      "It's a place where scientists do experiments.", "I wish I were a scientist.", "Could I go home?",
      "Define a place with \"…is a place where…\"."],
  ],
});
add({
  id: "tt-defining-2", topic: "defining", level: "medium", src: "2010 Sciences",
  title: "The technology room", place: "Science museum", place_icon: "🔬", character: "Mr Lamrani, the museum guide", character_icon: "👨", voice: "male",
  intro: "You are in the technology room. A robot is talking!",
  outro: "Wonderful! You could work here as a guide.",
  turns: [
    ["This is artificial intelligence. Can someone define it?",
      "Artificial intelligence is the ability of computers to think and learn like humans.", "I'm sorry, I didn't understand anything.", "Glad to hear that!",
      "Give a clear definition: \"X is…\"."],
    ["Right. And who do we call an inventor?",
      "An inventor is a person who creates something new.", "Inventors must be tired.", "I'd love to be one.",
      "\"…is a person who…\" defines a person."],
    ["What is the meaning of \"e-learning\"?",
      "It means learning by using the Internet and computers.", "I wish I had learnt.", "Why don't we learn?",
      "\"It means…\" gives the meaning of a word."],
    ["What do we call a machine that does work instead of people?",
      "It's called a robot.", "I'm afraid it's a teacher.", "How sad!",
      "\"It's called…\" names a thing from its definition."],
    ["And what's an astronaut?",
      "An astronaut is someone who travels into space.", "An astronaut is a place where stars live.", "Congratulations!",
      "\"…is someone who…\" defines a person."],
  ],
});
add({
  id: "tt-defining-3", topic: "defining", level: "hard", src: "2008 Human Sciences, 2012 Arts",
  title: "The sustainability room", place: "Science museum", place_icon: "🔬", character: "Dr Hakimi, the museum director", character_icon: "🧑", voice: "male",
  intro: "The museum director tests your vocabulary for a competition.",
  outro: "You win the competition! Here is your museum pass.",
  turns: [
    ["Define \"sustainable development\", please.",
      "It's development that meets present needs without harming future generations.", "I'm sure it's development.", "Sorry, I'm late.",
      "A precise definition explains what something is and does."],
    ["What is meant by \"illiteracy\"?",
      "Illiteracy is the inability to read and write.", "Illiteracy is someone who reads a lot.", "What a pity!",
      "\"…is the inability to…\" defines a concept."],
    ["Who is a volunteer?",
      "A volunteer is a person who works for free to help others.", "A volunteer is a place where people work.", "Could you lend me a pen?",
      "Choose \"who\" for a person in a definition."],
    ["What do we call the place where people vote in elections?",
      "It's called a polling station.", "It's called a polyglot.", "I'm afraid I disagree.",
      "\"It's called…\" names something from its definition."],
    ["Last one: what is \"globalisation\"?",
      "It's the process by which countries become more connected through trade and technology.", "I wish the world were global.", "Congratulations!",
      "\"…is the process by which…\" defines a process."],
  ],
});

// ---------------------------------------------------------------------------
// 🍽️ Making & responding to offers · Dinner
// ---------------------------------------------------------------------------
add({
  id: "tt-offering-1", topic: "offering", level: "easy", src: "2010 Sciences (resit)",
  title: "Dinner at a friend's house", place: "Dinner", place_icon: "🍽️", character: "Mrs Alaoui, your friend's mother", character_icon: "👩", voice: "female",
  intro: "You are having dinner at your friend Rim's house.",
  outro: "It was a pleasure. Come again any time!",
  turns: [
    ["Welcome! Would you like a cup of tea?",
      "Yes, please. That would be lovely.", "I'm sorry to hear that.", "Could you repeat the page?",
      "\"Yes, please\" accepts an offer (2010 exam: \"Would you like a cup of tea?\")."],
    ["Would you like some more couscous?",
      "No, thank you. I'm full. It was delicious.", "I'm sure it's couscous.", "What a pity!",
      "\"No, thank you\" refuses an offer politely, with a compliment."],
    ["Can I help you with anything?",
      "Let me help you clear the table.", "Congratulations!", "I wish you had helped.",
      "\"Let me help you…\" makes an offer."],
    ["Oh, that's kind of you. Thank you.",
      "You're welcome.", "I'm afraid I disagree.", "What do you mean by \"kind\"?",
      "\"You're welcome\" answers thanks."],
  ],
});
add({
  id: "tt-offering-2", topic: "offering", level: "medium", src: "2010 Sciences (resit)",
  title: "A visitor from abroad", place: "At home", place_icon: "🏡", character: "Emma, an exchange student", character_icon: "👱", voice: "female",
  intro: "Emma, from England, is staying with your family for a week.",
  outro: "Your family is so generous. I'll never forget this week!",
  turns: [
    ["I'm a bit cold. Is it always so cold in Ifrane?",
      "Would you like me to close the window?", "In my opinion, England is colder.", "I'm sorry, I'm late.",
      "\"Would you like me to…?\" offers help."],
    ["Yes, please. That's very kind of you.",
      "Shall I get you a blanket too?", "Glad to hear that!", "What do you mean by \"kind\"?",
      "\"Shall I…?\" makes an offer."],
    ["No, thanks. I'm fine now.",
      "OK. Can I get you something to drink? Mint tea, maybe?", "How dare you refuse!", "I wish you were cold.",
      "\"Can I get you…?\" offers something."],
    ["I'd love some mint tea!",
      "Here you are. Do you want me to show you how to make it?", "I'm afraid I can't stand tea.", "Congratulations!",
      "\"Do you want me to…?\" offers help."],
    ["Oh, yes! I'd love to learn.",
      "Great! Let me show you. First, boil the water.", "No, I've changed my mind.", "Sorry to hear that.",
      "Respond to the acceptance of your offer."],
  ],
});
add({
  id: "tt-offering-3", topic: "offering", level: "hard", src: "2010 Sciences (resit)",
  title: "The charity dinner", place: "Dinner", place_icon: "🍽️", character: "Mr Haddad, the association president", character_icon: "👨", voice: "male",
  intro: "You are a volunteer at a charity dinner for the hospital.",
  outro: "Thanks to volunteers like you, tonight was a success.",
  turns: [
    ["We have 200 guests tonight and only five volunteers.",
      "I'd be happy to welcome the guests at the door, if you like.", "I'm sure you have 200 guests.", "What a pity!",
      "\"I'd be happy to…, if you like\" offers help politely."],
    ["That would be great, thank you. Could you also help in the kitchen later?",
      "Certainly. Shall I bring my brother to help too?", "I'm afraid I'm hungry.", "I wish I had a kitchen.",
      "Accept a request and make another offer."],
    ["Thank you, but we have enough people in the kitchen.",
      "No problem. Is there anything else I can do?", "How dare you!", "Congratulations!",
      "\"Is there anything else I can do?\" offers more help."],
    ["Would you mind collecting the donations at the end?",
      "Not at all. I'll do it with pleasure.", "Yes, I mind. I'll go home.", "What do you mean by \"end\"?",
      "\"Not at all\" accepts a polite request starting with \"Would you mind…?\""],
    ["Would you like something to eat before you start? There's plenty of food.",
      "That's very kind of you, but I'll eat later, thanks.", "Sorry, I took your keys.", "I'm sure there's food.",
      "Refuse an offer politely: \"That's very kind of you, but…\"."],
  ],
});

// ---------------------------------------------------------------------------
/** The dialogue editor's form for each dialogue (see gz_admin_save_dialogue). */
// ---------------------------------------------------------------------------
// More places (batch 2): written for Talk Town, not taken from one exam paper.
// They are drafts in 20270101000000_talk_town_more_places.sql.
// ---------------------------------------------------------------------------
add({
  id: "tt-requests-4", topic: "requests", level: "easy", src: null, batch: 2,
  title: "A new pair of shoes", place: "Shop", place_icon: "🛍️", character: "Mr Naciri, the shopkeeper", character_icon: "👨", voice: "male",
  intro: "You need new shoes for the school sports day. You go into a shoe shop.",
  outro: "Thank you for your visit. Good luck on sports day!",
  turns: [
    ["Good afternoon! Can I help you?",
      "Yes, please. Could you show me those white trainers?", "I'm sorry to hear that.", "In my opinion, shoes are expensive.",
      "\"Could you show me…?\" asks for something politely."],
    ["Of course. What size are you?",
      "Size 42. Can I try them on, please?", "Size 42. What a pity!", "I wish I were taller.",
      "\"Can I try them on, please?\" is a polite request in a shop."],
    ["Here you are. How do they feel?",
      "They're a bit small. Could you bring me a bigger size, please?", "Congratulations!", "Let's go to the beach.",
      "Make a new request when something is not right."],
    ["Here's a 43. Better?",
      "Yes, they're perfect. Could you give me a bag, please?", "No, I'm afraid I disagree.", "Sorry, what do you mean by \"bag\"?",
      "One more polite request at the end of your shopping."],
    ["Sure. Here's your bag and your receipt.",
      "Thank you very much.", "Never mind.", "I'm sure you're right.",
      "Thank the person who helped you."],
  ],
});
add({
  id: "tt-requests-5", topic: "requests", level: "medium", src: null, batch: 2,
  title: "A table by the window", place: "Restaurant", place_icon: "🍽️", character: "Youssef, the waiter", character_icon: "🧑", voice: "male",
  intro: "You are having lunch with your family at a restaurant in Marrakech.",
  outro: "Enjoy your meal, and come back soon!",
  turns: [
    ["Good afternoon. Welcome! A table for four?",
      "Yes, please. Would you mind giving us a table by the window?", "Yes, I'm sure it's four.", "What a shame!",
      "\"Would you mind + -ing…?\" is a very polite request."],
    ["Not at all. Follow me, please. Here's the menu.",
      "Thank you. Could you tell us what today's special is?", "I'm afraid I can't follow you.", "You should eat more vegetables.",
      "\"Could you tell us…?\" asks for information politely."],
    ["Today we have a chicken tajine with lemon and olives.",
      "That sounds delicious. Could we have four tajines, please?", "I regret coming here.", "Sorry, I didn't mean to.",
      "\"Could we have…, please?\" orders food politely."],
    ["Certainly. Anything to drink?",
      "Yes. Would it be possible to have a bottle of cold water?", "No, thanks. I'm leaving.", "I'm sorry to hear that.",
      "\"Would it be possible to…?\" is another polite request."],
    ["Of course. Can I ask you a favour? Could you move your bag? It's in the way.",
      "Oh, sorry. Sure, no problem.", "No, I won't. It's my bag.", "Congratulations on your job!",
      "\"Sure, no problem\" accepts a request."],
  ],
});
add({
  id: "tt-clarification-4", topic: "clarification", level: "medium", src: null, batch: 2,
  title: "The doctor's words", place: "Hospital", place_icon: "🏥", character: "Dr Tahiri", character_icon: "👩", voice: "female",
  intro: "You hurt your ankle playing basketball. Dr Tahiri looks at your X-ray.",
  outro: "Rest well. You'll be back on the court in a few weeks!",
  turns: [
    ["Well, the X-ray shows a sprain, not a fracture.",
      "Sorry, I don't understand. What's the difference?", "I'm sure it's a fracture.", "Congratulations, doctor!",
      "\"Sorry, I don't understand\" shows that you are lost."],
    ["A fracture is a broken bone. A sprain means the ligaments are stretched.",
      "Ligaments? Could you explain what they are, please?", "That's a good idea!", "I wish I played football.",
      "\"Could you explain…?\" asks for clarification."],
    ["They are the strong bands that hold your bones together.",
      "I see. Thank you, that's clear now.", "I'm sorry, I broke it.", "Why don't we go out?",
      "\"I see / That's clear now\" shows that you understand."],
    ["You must keep your foot elevated and apply ice twice a day.",
      "Sorry, I didn't catch that. Could you say it again more slowly?", "Yes, I'd love to.", "I'm afraid I disagree with you.",
      "\"I didn't catch that\" asks the speaker to repeat."],
    ["Keep your foot up on a pillow, and put ice on it in the morning and in the evening.",
      "So you mean I should rest and use ice twice a day?", "What a pity!", "Could you lend me a pillow?",
      "\"So you mean…?\" checks that you have understood correctly."],
  ],
});
add({
  id: "tt-suggestions-4", topic: "suggestions", level: "medium", src: null, batch: 2,
  title: "A birthday surprise", place: "Café", place_icon: "☕", character: "Ghita, your friend", character_icon: "👧", voice: "female",
  intro: "You meet Ghita at a café. Your friend Zineb's birthday is next Friday.",
  outro: "Perfect! Zineb is going to love it. Not a word to her!",
  turns: [
    ["Zineb's birthday is on Friday. We should do something special!",
      "Why don't we organise a surprise party?", "I'm sorry, I forgot.", "Could you repeat that, please?",
      "\"Why don't we…?\" makes a suggestion."],
    ["Good idea! Where can we have it?",
      "How about having it here, at this café?", "I'm sure she's at home.", "I'm afraid I can't help you.",
      "\"How about + -ing?\" makes a suggestion."],
    ["Shall we buy her a big chocolate cake?",
      "I'm not sure. She's on a diet. Let's buy a fruit cake instead.", "Yes, I regret it.", "What do you mean by \"cake\"?",
      "Refuse a suggestion politely and suggest something else."],
    ["Fine. What if we invite all the class?",
      "That's a great idea! I'll send them a message tonight.", "I'm sorry to hear that.", "Would you mind closing the window?",
      "\"That's a great idea!\" accepts a suggestion."],
    ["And what present shall we give her?",
      "If I were you, I'd buy her a book. She loves reading.", "I'm sure she's twenty.", "Thanks, but I'm full.",
      "\"If I were you, I'd…\" suggests something too."],
  ],
});
add({
  id: "tt-permission-4", topic: "permission", level: "easy", src: null, batch: 2,
  title: "In the English class", place: "Classroom", place_icon: "🏫", character: "Mrs Benkirane, the English teacher", character_icon: "👩", voice: "female",
  intro: "It's a hot day, and the English test is about to begin.",
  outro: "Good. Now, everybody, you have one hour. Good luck!",
  turns: [
    ["Good morning, everyone. Please sit down.",
      "Excuse me, miss. May I open the window? It's very hot.", "I'm sorry to hear that, miss.", "Congratulations, miss!",
      "\"May I…?\" asks for permission politely."],
    ["Yes, of course. Go ahead.",
      "Thank you. Can I use my dictionary during the test?", "I wish it were Sunday.", "That's a good idea!",
      "\"Can I…?\" asks for permission."],
    ["No, I'm afraid you can't. Dictionaries are not allowed in tests.",
      "OK, I understand. Could I borrow a pen from Ali? Mine doesn't work.", "Never mind, I'll use it.", "In my opinion, tests are boring.",
      "Accept the refusal, then ask for permission politely with \"Could I…?\"."],
    ["Yes, you can. Anything else?",
      "Is it all right if I sit at the front? I can't see the board well.", "No, thank you.", "What a pity!",
      "\"Is it all right if I…?\" asks for permission."],
    ["Sure, take the empty seat near my desk.",
      "Thank you very much, miss.", "I'm sorry, I didn't mean it.", "Could you explain that again?",
      "Thank the person who gives you permission."],
  ],
});
add({
  id: "tt-defining-4", topic: "defining", level: "hard", src: null, batch: 2,
  title: "The quiz night", place: "Library", place_icon: "📚", character: "Mr Zniber, the librarian", character_icon: "👴", voice: "male",
  intro: "The city library organises a vocabulary quiz. Mr Zniber asks the questions.",
  outro: "Bravo! You have won this month's quiz. Here's your prize: a new dictionary!",
  turns: [
    ["First question: what is an encyclopedia?",
      "It's a book which gives information about many different subjects.", "I'm sure it's heavy.", "Could I go to the toilet?",
      "Define a thing with \"…is a book which…\"."],
    ["Correct! Who is an author?",
      "An author is a person who writes books or articles.", "I'm sorry to hear about the author.", "Why don't we read?",
      "Define a person with \"…is a person who…\"."],
    ["Well done. And what is an archive?",
      "It's a place where old documents and records are kept.", "In my opinion, it's very old.", "What a shame!",
      "Define a place with \"…is a place where…\"."],
    ["Excellent! What does \"illiteracy\" mean?",
      "Illiteracy means not being able to read or write.", "I wish I could read.", "Yes, I'd love to.",
      "\"…means…\" gives the meaning of a word."],
    ["Last question: what do we call a person whose job is to translate books?",
      "A translator is someone whose job is to translate texts into another language.", "Sorry, I didn't mean to translate.", "Let's translate it together!",
      "\"…someone whose job is…\" defines a person by their work."],
  ],
});

/** The dialogues as editor forms; batch: only one batch (1 = starter seed, 2 = more places). */
export function talkTownDialogues(batch) {
  return D.filter((d) => batch === undefined || (d.batch ?? 1) === batch).map((d) => ({
    id: d.id,
    topic: d.topic,
    title: d.title,
    place: d.place,
    place_icon: d.place_icon,
    character: d.character,
    character_icon: d.character_icon,
    voice: d.voice,
    intro: d.intro,
    outro: d.outro,
    unit: TOPIC_UNIT[d.topic],
    difficulty: d.level,
    status: "draft",
    is_sample: true,
    turns: d.turns.map(([npc, right, w1, w2, why], i) => ({
      npc,
      options: [right, w1, w2],
      correct: 0,
      explanation: i === 0 && d.src ? `${why} (Based on the ${d.src} national exam${d.src.includes(",") ? "s" : ""}.)` : why,
    })),
  }));
}
