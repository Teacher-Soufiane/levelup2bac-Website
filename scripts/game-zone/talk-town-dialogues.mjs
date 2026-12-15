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
      "Sorry, what do you mean by \"sustainable\"?", "Sorry, could you lend me your book for a minute?", "Sorry, shall we read a different text today?",
      "\"What do you mean by…?\" asks for the meaning of a word you did not understand."],
    ["Sustainable means something that can continue for a long time without damaging the planet.",
      "I see. Thank you, now it's clear.", "I see. I'm so sorry to hear that.", "I see. Congratulations, that's great news!",
      "\"I see / Now it's clear\" shows that you have understood the explanation."],
    ["Good. Now, open your books at page forty-two and do exercise three.",
      "Sorry, could you repeat the page number, please?", "Sorry, would you like to borrow my book, please?", "Sorry, shall we do exercise three at home instead?",
      "\"Could you repeat…, please?\" politely asks someone to say something again."],
    ["Page forty-two. Work with your partner for ten minutes.",
      "Thank you, sir.", "Sorry, sir.", "Well done, sir.",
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
      "Sorry, I don't quite follow. What do you mean by \"gender\"?", "Sorry, I'm a bit cold. Could I close the window?", "Sorry, I don't quite agree. Shall we change the topic?",
      "\"I don't quite follow\" says you did not understand; \"What do you mean by…?\" asks for the meaning."],
    ["Gender means the roles that society gives to men and women.",
      "Do you mean that these roles are not natural?", "Do you think that I could change my seat?", "Do you want me to clean the board for you?",
      "\"Do you mean (that)…?\" checks that you have understood correctly."],
    ["Exactly. Many of them change from one culture to another.",
      "Could you give us an example, please?", "Could you give us less homework, please?", "Could you give me your phone number, please?",
      "Asking for an example is another way of asking for clarification."],
    ["For example, in some societies only women cook, but in others men cook too.",
      "Oh, I get it now. Thank you for explaining.", "Oh, I'm really sorry. I promise I won't do it again.", "Oh, that's great news. Congratulations to you!",
      "\"I get it now\" shows the explanation was clear."],
    ["Good. For homework, write a paragraph about women in politics.",
      "Sorry, how long should the paragraph be?", "Sorry, could you lend me a pen to write it?", "Sorry, why don't we write it together in class?",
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
      "Excuse me, sir. I'm not sure I understand the word \"matrimony\".", "Excuse me, sir. I'm not sure I can come to class tomorrow.", "Excuse me, sir. I'm sure that matrimony is very important.",
      "\"I'm not sure I understand…\" politely says you are lost."],
    ["Matrimony is simply another word for marriage.",
      "So, are you saying that marriage has changed a lot?", "So, are you going to get married soon, sir?", "So, can we have a break now, sir?",
      "\"So, are you saying that…?\" rephrases to check your understanding."],
    ["Precisely. Young people marry later, and both partners often work.",
      "Sorry, I didn't catch the last part. Could you say it again more slowly?", "Sorry, I didn't do my homework. Could you give me one more day?", "Sorry, I didn't bring my book. Could I share with Karim?",
      "\"I didn't catch…\" + \"Could you say it again more slowly?\" asks for repetition."],
    ["Of course. Both partners, husband and wife, often have a job.",
      "Now I see what you mean. Thank you.", "Now I'm really sorry. Please forgive me.", "Now that's wonderful news. Congratulations!",
      "\"Now I see what you mean\" closes the clarification."],
    ["Can you summarise the idea in your own words?",
      "If I've understood correctly, marriage today is more equal than before.", "If I were you, I'd get married after university.", "If only I had got married before!",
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
      "In my opinion, it's useful but we spend too much time on it.", "Sorry, I spent too much time on it yesterday.", "You should delete it from your phone today.",
      "\"In my opinion…\" gives your opinion."],
    ["I agree with you. I spend four hours a day on my phone!",
      "Me too. I think we should use it less.", "Me too. Could you lend me your phone, please?", "Me too. I'm sorry I broke your phone.",
      "\"Me too\" agrees, and \"I think…\" adds your opinion."],
    ["But I think social media is the best way to learn English.",
      "I'm not sure about that. Books are better, I think.", "I'm sorry about that. It won't happen again.", "I'm glad to hear that. Congratulations!",
      "\"I'm not sure about that\" politely disagrees."],
    ["Maybe you're right. Books help a lot.",
      "Exactly! We can use both.", "Never mind! It doesn't matter.", "Congratulations! Well done.",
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
      "Personally, I think women shouldn't stay at home. They can work and succeed.", "Personally, I'd like to stay at home today. I'm tired.", "Personally, I'm sorry I didn't read the article yesterday.",
      "\"Personally, I think…\" gives your opinion."],
    ["I see your point, but who will take care of the children?",
      "As far as I'm concerned, fathers can take care of them too.", "As far as I know, the children are at school now.", "As soon as I finish, I'll take care of them.",
      "\"As far as I'm concerned…\" introduces your opinion."],
    ["Hmm. Women are now ministers and engineers in Morocco.",
      "You're absolutely right. That's a great change.", "You're welcome. It was a pleasure.", "I'm terribly sorry. It was my fault.",
      "\"You're absolutely right\" agrees strongly."],
    ["But I think men are better leaders.",
      "I'm afraid I disagree. Leadership has nothing to do with gender.", "I'm afraid I can't. I have a lot of homework.", "I'm afraid I'm late. The bus didn't come.",
      "\"I'm afraid I disagree\" disagrees politely."],
    ["Well, what do you think about women in politics, then?",
      "In my view, we need more women in parliament.", "In the end, I didn't read the article about parliament.", "Let's go and visit the parliament next week.",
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
      "Well, it seems to me that it's your right, but Morocco needs you too.", "Well, I'm sorry, but I can't help you with your bags.", "Well, would you mind sending me a postcard from Canada?",
      "\"It seems to me that…\" gives a careful opinion."],
    ["Salma says brain drain is a disaster for poor countries. Do you agree with her?",
      "I partly agree with her. It's a loss, but emigrants also send money home.", "I'm sorry for her. I hope she feels better soon.", "I'd like to call her. Could you give me her number?",
      "\"I partly agree\" agrees only in part, a nuanced answer."],
    ["But they could come back with experience and new ideas!",
      "That's a good point. Some of them come back and create businesses.", "That's a pity. I hope they're OK.", "That's very kind of you. Thank you so much.",
      "\"That's a good point\" agrees with an argument."],
    ["So the government shouldn't do anything about it?",
      "I don't think so. I believe it should offer better salaries to keep them.", "I don't know. Could you ask the teacher for me?", "I don't mind. You can use my computer if you like.",
      "\"I don't think so\" disagrees; \"I believe…\" gives your opinion."],
    ["Hmm. How do you feel about leaving Morocco yourself one day?",
      "To be honest, I'd prefer to study abroad and then come back.", "To be honest, I'm sorry I broke your phone.", "Honestly, I'd like a glass of water, please.",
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
      "I have no appetite these days. What should I do?", "I have no time these days. Could we meet next week?", "I have no idea. What's the problem with you?",
      "\"What should I do?\" asks for advice."],
    ["Do you sleep well?",
      "Not really. I study until two in the morning. Any advice?", "Not really. I study until two. Do you want to join me?", "Not really. Did I wake you up last night?",
      "\"Any advice?\" asks for advice in an informal way."],
    ["You should go to bed earlier and eat breakfast every morning.",
      "Thank you, doctor. I'll do that.", "Thank you, doctor. I'm sorry for being late.", "Congratulations, doctor. That's great news.",
      "Thank the person who gives you advice."],
    ["And you'd better not drink coffee at night.",
      "OK. That's good advice.", "OK. That's good news.", "OK. That's a good price.",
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
      "Yes, I'm stressed about the BAC. What would you advise me to do?", "Yes, I'm worried about my cat. Would you like to see her?", "Yes, I'm free after the BAC. Shall we go on holiday?",
      "\"What would you advise me to do?\" asks for advice formally."],
    ["If I were you, I'd make a revision timetable.",
      "That sounds like a good idea. What else can I do?", "That sounds like bad news. Are you OK?", "That sounds like a good film. Can I watch it?",
      "Accept the advice and ask for more."],
    ["Why don't you do some sport? A short walk every day helps.",
      "I'll try that. Should I take some medicine?", "I'll try that. Could you lend me your bike?", "I'm sorry about that. Can I go home now?",
      "\"Should I…?\" asks for more specific advice."],
    ["I don't recommend medicine. You ought to relax and breathe deeply instead.",
      "OK, I won't take any. Thanks for the advice.", "OK, I'll take a lot. Thanks for the medicine.", "OK, I won't come. Thanks for the invitation.",
      "Accept the advice and thank the doctor."],
    ["One last thing: it's a good idea to stop using your phone an hour before bed.",
      "You're right. I'll follow your advice.", "You're right. I'll call you before bed.", "You're welcome. It was nothing.",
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
      "She should watch American films with subtitles every day.", "She watched American films with subtitles yesterday.", "She shouldn't have gone to the USA last year.",
      "\"She should…\" gives advice about someone else."],
    ["She's also worried about money. Any suggestions?",
      "If I were her, I'd apply for a scholarship.", "If I had money, I'd buy a new car.", "If only she had more money!",
      "\"If I were her, I'd…\" gives advice with the second conditional."],
    ["And she doesn't know anyone there. She's afraid of feeling lonely.",
      "It might be a good idea for her to join a student association.", "It might be a good day for a walk in the park.", "It must be cold there in winter, I'm sure.",
      "\"It might be a good idea to…\" gives gentle advice."],
    ["What about me? I work night shifts and I'm always tired. What do you advise?",
      "You'd better ask your boss for day shifts.", "You must have asked your boss for day shifts.", "You'd rather work at night, I'm sure.",
      "\"You'd better…\" gives strong advice."],
    ["I asked last month, but he refused.",
      "In that case, you ought to rest on your days off and eat well.", "In that case, you must be very happy with your boss.", "In that case, I'm sorry I asked you.",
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
      "I'm afraid there's a problem. This T-shirt is too small.", "I'm happy with it. This T-shirt is perfect.", "I'd like to buy two more T-shirts like this one.",
      "\"I'm afraid there's a problem…\" starts a polite complaint."],
    ["Oh, I'm sorry. Did you buy it here?",
      "Yes, I bought it yesterday. Here's the receipt.", "Yes, I bought it yesterday. Do you like it?", "No, it was a present. I love it.",
      "Give the facts clearly when you complain."],
    ["I'm really sorry. Would you like a bigger size?",
      "Yes, please. A medium, if you have one.", "No, thanks. A small is perfect for me.", "Yes, please. A cup of coffee, if you have one.",
      "Accept the shop's solution politely."],
    ["Here you are. A medium in the same colour.",
      "Thank you very much.", "You're welcome.", "I'm very sorry.",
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
      "I'm sorry to say this, but the service here is very bad.", "I'm happy to say this, but the food here is very good.", "I'm sorry to say this, but I can't pay the bill.",
      "\"I'm sorry to say this, but…\" is a polite way to complain (2012 exam)."],
    ["Oh, I'm sorry. What exactly happened?",
      "We waited forty minutes and the food was cold.", "We came by taxi and the driver was nice.", "We ordered a tajine and it was perfect.",
      "Explain the problem precisely."],
    ["I do apologise. I'll talk to the waiter immediately.",
      "Thank you. I hope it won't happen again.", "Thank you. I hope the waiter gets a prize.", "Sorry. I hope you can forgive me.",
      "Accept the apology and ask that it does not happen again."],
    ["Can I bring you a hot meal? It's free, of course.",
      "That's very kind of you. Yes, please.", "That's very bad of you. No, never.", "That's very sad news. I'm sorry.",
      "Accept the offer politely."],
    ["Here you are. Is everything all right now?",
      "Yes, it's delicious. Thank you for your help.", "No, it's still cold. I want to leave now.", "Yes, it's my birthday. Thank you for coming.",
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
      "Not very good, I'm afraid. I'd like to make a complaint about my room.", "Very good, thank you. I'd like to stay another week.", "Not very good, I'm afraid. I'd like to book a taxi.",
      "\"I'd like to make a complaint about…\" is a formal complaint."],
    ["I'm sorry to hear that. What seems to be the problem?",
      "The room is dirty, and the air conditioner doesn't work.", "The room is lovely, and the view is wonderful.", "The weather is hot, and the beach is crowded.",
      "Say exactly what is wrong."],
    ["I'm terribly sorry. The cleaner was ill yesterday.",
      "I understand, but I'm paying for a clean room. It's not acceptable.", "I understand. Please give the cleaner my best wishes.", "I understand, but I can't pay today. Is that OK?",
      "\"It's not acceptable\" insists firmly but politely."],
    ["You're right. We can give you another room immediately.",
      "That would be fine. Could someone help me with my bags?", "That would be terrible. Could I keep my old room?", "That would be lovely. Shall we have dinner together?",
      "Accept the solution and make a request."],
    ["Of course. And we'd like to offer you a free dinner tonight.",
      "That's very kind of you. Thank you for solving the problem.", "That's very kind of you, but I'll never come back here!", "That's very sad. I'm sorry to hear about the cleaner.",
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
      "Could you help me find a book about the environment, please?", "Could I help you put the books on the shelves?", "Would you like to read a book about the environment?",
      "\"Could you…, please?\" makes a polite request."],
    ["Sure. It's on the second shelf. Here it is.",
      "Thank you. Could you make a photocopy of this page for me, please?", "Thank you. Would you like me to make a photocopy for you?", "Thank you. Shall we read this page together?",
      "A second polite request (2011 exam: \"Could you make a photocopy for me, please?\")."],
    ["Of course. Is one copy enough?",
      "Yes, one is enough, thanks.", "No, I don't need any copies, thanks.", "Yes, I'm sure it's enough for you.",
      "Answer the question and thank her."],
    ["Here you are.",
      "Thanks a lot.", "You're welcome.", "Well done.",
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
      "I need 200 dirhams for a camera. Could you lend me some money?", "I need 200 dirhams for a camera. Would you like to buy one?", "I bought a camera for 200 dirhams. Do you like it?",
      "\"Could you lend me…?\" makes a request."],
    ["Hmm, I've only got 100 dirhams.",
      "That's fine. Would you mind lending me 100, then?", "That's fine. Would you like to borrow 100, then?", "That's fine. Would you mind if I left now?",
      "\"Would you mind + -ing\" is a very polite request."],
    ["No problem. When can you give it back?",
      "Next week, I promise. Thank you so much.", "Never, I'm afraid. Thank you anyway.", "Next week, I'm busy. Sorry.",
      "Thank the person who accepts your request."],
    ["Now, can you do something for me? Could you explain this maths exercise?",
      "Sure, I'd be happy to.", "Sure, I'd love a coffee.", "Sorry to hear that. I hope it's better.",
      "\"Sure, I'd be happy to\" accepts a request."],
    ["And could you also do my homework for me?",
      "I'm sorry, but I can't do that. I can help you, though.", "Certainly. I'll do all your homework tonight.", "I'm sorry, but I've lost your money. I'll pay you back.",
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
      "Yes. I was wondering if we could use a room for a reading club.", "Yes. I was wondering if you liked reading clubs.", "Yes. I wanted to say sorry for the noise yesterday.",
      "\"I was wondering if…\" is a very formal request."],
    ["That's possible. How often would you meet?",
      "Every Saturday. Would it be possible to have the room in the morning?", "Every Saturday. Would you like to join our club?", "Every Saturday. Do you think it's a good idea?",
      "\"Would it be possible to…?\" is a formal request."],
    ["Saturday mornings are fine. Anything else?",
      "Could you possibly lend us ten copies of a novel?", "Would you like us to give you ten novels?", "Shall we read ten novels together?",
      "\"Could you possibly…?\" is a polite request."],
    ["I'm afraid we only have five copies.",
      "That's all right. Five copies will be enough to start.", "That's not acceptable. I want ten copies now.", "That's great news. Congratulations on the books!",
      "Respond politely to a partial refusal."],
    ["Could you ask the members to be quiet in the corridors?",
      "Of course. You can count on us.", "Of course not. We like making noise.", "Never mind. It's not our problem.",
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
      "I'm really sorry. I think I've lost it.", "I'm really busy. I think it's in your bag.", "I don't know. Why don't you buy a new one?",
      "\"I'm really sorry\" apologises (2011 exam situation)."],
    ["What?! It was a present from Dad!",
      "I know. I do apologise. It was careless of me.", "I know. Never mind. It's only a book.", "I know. Congratulations! It's a lovely present.",
      "\"I do apologise\" is a strong apology; admit your mistake."],
    ["What are you going to do?",
      "I'll buy you a new one tomorrow, I promise.", "I'll borrow yours tomorrow, I promise.", "I'll go to the cinema tomorrow, I think.",
      "Offer to repair the damage."],
    ["OK. And you can use mine until then.",
      "Thank you. That's kind of you.", "Sorry. That's a pity.", "No, thanks. I don't need it.",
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
      "I'm terribly sorry, Dad. I didn't see the time.", "I'm terribly hungry, Dad. What's for dinner?", "I'm very happy, Dad. I had a great time.",
      "\"I'm terribly sorry\" apologises strongly."],
    ["We called you five times. Why didn't you answer?",
      "Sorry, my phone battery was dead. It won't happen again.", "Because I didn't want to. It's my phone.", "My phone was fine. I just didn't hear it.",
      "Give a reason and promise: \"It won't happen again.\""],
    ["Your mother was very worried.",
      "Please forgive me. I'll apologise to her too.", "Please don't worry. It's her problem.", "Please give me some money. I'm hungry.",
      "\"Please forgive me\" asks for forgiveness."],
    ["Well, I accept your apology. But next time, call us.",
      "I promise I will. Thank you for understanding.", "I promise I won't. Thank you for the money.", "I'm afraid I can't. My phone is always dead.",
      "Thank the person who accepts your apology."],
    ["By the way, I'm sorry I shouted at you.",
      "That's all right, Dad. I deserved it.", "That's terrible, Dad. I'll never forgive you.", "That's great, Dad. Congratulations!",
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
      "Excuse me, Mr Chraibi, but your car is in front of our garage. My mother can't go out.", "Excuse me, Mr Chraibi. Would you like to come for dinner tonight?", "Good morning, Mr Chraibi. Your car is very beautiful.",
      "Complain politely: \"Excuse me, but…\"."],
    ["Oh no! I'm so sorry. I came back very late and I didn't notice.",
      "Don't worry. These things happen.", "Don't worry. I'll buy you a new car.", "How dare you! I'll call the police.",
      "\"Don't worry / These things happen\" accepts an apology."],
    ["I'll move it right now. Please tell your mother I apologise.",
      "No problem. I'll tell her.", "No, thanks. I'm not hungry.", "I'm sorry to hear that. Is she ill?",
      "\"No problem\" responds kindly to an apology."],
    ["Actually, I also have to apologise for the noise last night. It was my son's birthday.",
      "That's quite all right. I hope he had a nice party.", "That's not all right. We couldn't sleep at all!", "That's quite all right. I hope he gets better soon.",
      "\"That's quite all right\" accepts an apology politely."],
    ["You're very kind. Please accept this cake from the party.",
      "Oh, you shouldn't have! Thank you very much.", "Oh, I'm so sorry! I didn't mean it.", "Oh, what a pity! I hate cakes.",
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
      "Glad to hear that, congratulations!", "Sorry to hear that, don't worry!", "Glad to meet you, welcome!",
      "\"Glad to hear that, congratulations!\" responds to good news (2012 exam)."],
    ["Thanks! And my brother failed his driving test.",
      "Oh, what a pity! He can try again.", "Oh, how wonderful! He can buy a car now.", "Oh, well done! He must be very happy.",
      "\"What a pity!\" responds to bad news."],
    ["And guess what? My parents are buying me a new guitar!",
      "Wow, that's great news! Lucky you!", "Oh, that's bad news! Poor you!", "Oh, I'm sorry! I hope it's not too bad.",
      "\"That's great news!\" responds to good news."],
    ["But my cat is ill. She stopped eating.",
      "Oh no, I'm sorry to hear that. I hope she gets better soon.", "Oh, wow, that's great news. Lucky you!", "Oh, well done! I'm proud of her.",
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
      "That's wonderful! Well done, you deserve it.", "That's terrible! Don't worry, you'll do better next time.", "That's a pity! I hope you feel better soon.",
      "\"Well done, you deserve it\" congratulates someone."],
    ["But I failed in maths. I only got 6.",
      "Oh, that's a shame. Don't worry, you'll do better next time.", "Oh, that's wonderful. Well done, you deserve it.", "Oh, lucky you! I'd love to get 6 too.",
      "\"That's a shame\" + encouragement responds to bad news."],
    ["And my grandfather is in hospital.",
      "I'm so sorry. I hope he'll recover soon.", "That's great! I hope he has a good time.", "Well done! Please give him my congratulations.",
      "Show sympathy for bad news."],
    ["The doctor says it's not serious. He'll be home on Friday.",
      "What a relief! I'm really happy for you.", "What a pity! I'm really sorry for you.", "How terrible! I hope he gets better soon.",
      "\"What a relief!\" responds to good news after worry."],
    ["And I've just won a scholarship to study in Rabat!",
      "Congratulations! That's fantastic news!", "Oh dear! That's terrible news!", "Never mind! It's not important.",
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
      "Really? That's amazing! I'm so glad to hear that.", "Really? That's awful! I'm so sorry to hear that.", "Really? What a pity! I hope it's not serious.",
      "Show happiness and surprise at good news."],
    ["Unfortunately, the trip to London for the winners has been cancelled.",
      "Oh, what a disappointment! I was really looking forward to it.", "Oh, how wonderful! I didn't want to go anyway.", "Oh, congratulations! That's fantastic news.",
      "\"What a disappointment!\" responds to bad news."],
    ["Your classmate Reda had an accident yesterday. He broke his leg.",
      "That's terrible news. Please give him my best wishes.", "That's great news. Please give him my congratulations.", "That's lucky. Please tell him well done.",
      "Show sympathy: \"That's terrible news.\""],
    ["The good news is that he can still take the exam in June.",
      "Thank goodness! That's a relief.", "Oh no! That's a shame.", "How awful! That's bad news.",
      "\"Thank goodness!\" responds to good news after bad news."],
    ["Oh, and the school will publish your essay in the magazine.",
      "That's brilliant! Thank you so much for telling me.", "That's a pity! I'm sorry to hear that.", "That's terrible! I hope it won't happen.",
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
      "What about cleaning the beach?", "What time is it now?", "What did you do last weekend?",
      "\"What about + -ing?\" makes a suggestion."],
    ["That's a good idea! When?",
      "Let's go on Sunday morning.", "We went on Sunday morning.", "Let's not go at all.",
      "\"Let's…\" makes a suggestion."],
    ["Why don't we invite other clubs too?",
      "Great idea! The more, the better.", "Great news! Congratulations to them.", "Sorry! It won't happen again.",
      "\"Great idea!\" accepts a suggestion."],
    ["Shall we take sandwiches?",
      "Yes, why not?", "Yes, what's wrong?", "Yes, how are you?",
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
      "Why don't we collect warm clothes for the children?", "Why didn't we go to the village last winter?", "Why do the children live in the mountains?",
      "\"Why don't we…?\" makes a suggestion."],
    ["Excellent. What else could we do?",
      "We could also organise free lessons for the pupils.", "We could see the mountains from the school.", "We couldn't hear the pupils in the village.",
      "\"We could…\" makes a suggestion."],
    ["Some members suggest a concert to raise money. What do you think?",
      "That sounds great. Count me in!", "That's a pity. I'm sorry to hear it.", "That's kind of you. Thank you for the money.",
      "\"That sounds great\" accepts a suggestion."],
    ["How about going there by bike? It's 80 kilometres.",
      "I'm not sure that's a good idea. It's too far. Let's take a bus instead.", "I'm not sure. I'm sorry I lost your bike.", "I'm not sure that's your bike. Is it Anas's?",
      "Refuse politely and make another suggestion."],
    ["You're right. Shall we leave on the first of December?",
      "Fine with me.", "Well done.", "Same to you.",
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
      "I suggest planting trees in the school yard.", "I planted trees in the school yard last year.", "I'm sorry for the trees in the school yard.",
      "\"I suggest + -ing\" makes a formal suggestion."],
    ["Good. How could we reduce plastic at school?",
      "It might be a good idea to give every pupil a metal water bottle.", "It might be a metal water bottle. I'm not sure.", "It was a good idea to buy plastic bottles last year.",
      "\"It might be a good idea to…\" suggests gently."],
    ["Someone suggested closing the school for a day to save energy.",
      "I'm afraid that's not a good idea. Pupils would lose a day of lessons.", "I'm afraid I'm late. The bus didn't come this morning.", "That's a great idea! Let's close it for a whole month.",
      "Refuse a suggestion politely with a reason."],
    ["Fair point. What do you suggest instead?",
      "How about switching off the lights and computers when we leave the classrooms?", "How about the lights and computers in the classrooms?", "How many lights and computers are there in the classrooms?",
      "\"How about + -ing?\" makes a new suggestion."],
    ["Let's make posters to explain all this to the pupils. What do you say?",
      "That's a brilliant idea. I can draw them.", "That's a brilliant poster. Did you draw it?", "That's a pity. I'm sorry to hear that.",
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
      "I failed my test. I wish I had studied more.", "I passed my test. I'm very happy.", "I lost my pen. Could you lend me yours?",
      "\"I wish I had + past participle\" expresses a regret about the past."],
    ["Don't be sad. When I was young, I left school at twelve.",
      "Really? Do you regret it?", "Really? Can I have some tea?", "Really? Do you remember me?",
      "Ask about someone's regrets."],
    ["Yes. I wish I had continued my studies.",
      "If only you had had the chance!", "If you have the chance, call me!", "If only I had a new phone!",
      "\"If only + past perfect\" expresses regret."],
    ["And you? What do you wish for now?",
      "I wish I could speak English fluently.", "I wish you a happy birthday, Grandpa.", "I'm sorry I can't come to your house.",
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
      "Do you regret not taking it?", "Do you remember my name?", "Do you like taking photos?",
      "\"Do you regret + -ing?\" asks about regrets."],
    ["Sometimes. I wish I had been braver.",
      "I understand. If only we could go back in time!", "I understand. If you have time, come to my house!", "I understand. Congratulations on your job!",
      "\"If only we could…\" is a wish."],
    ["What about you? Is there anything you regret?",
      "I regret not spending more time with my grandmother before she died.", "I regret to inform you that it's raining.", "I remember spending time with my grandmother last summer.",
      "\"I regret + -ing\" expresses regret."],
    ["Oh, I'm sorry. She would be proud of you.",
      "Thank you. I wish she could see me now.", "Thank you. I wish you a nice day.", "Sorry. I hope she gets better soon.",
      "\"I wish she could…\" expresses a wish."],
    ["And what about the future?",
      "I hope I'll get my BAC and study medicine.", "I regret getting my BAC last year.", "I'm sorry I didn't study medicine.",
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
      "Do you wish you had stayed and finished your studies?", "Do you want to stay and finish your coffee?", "Did you like the school in Morocco?",
      "Ask about a regret with \"Do you wish you had…?\""],
    ["Yes. If I had studied, I would have had a better job.",
      "That's a pity. But you can still learn new things.", "That's a pity. But you can't learn anything now.", "That's great. Congratulations on your job!",
      "Respond to someone's regret with sympathy."],
    ["I also wish my children spoke Arabic. They only speak French.",
      "If only they had learnt it when they were young!", "If they come to Morocco, call me!", "They should only speak French, I think.",
      "\"If only + past perfect\" expresses regret about the past."],
    ["What would you do differently if you could start your life again?",
      "I'd read more books. I regret wasting so much time on video games.", "I read a book yesterday. It was about video games.", "I'd like a coffee. Could you call the waiter?",
      "\"I regret + -ing\" expresses a regret."],
    ["You're still young. What do you wish for?",
      "I wish I could travel around the world one day.", "I wish you a good trip around the world.", "I travelled around the world last year.",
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
      "I'm sure it was between eight and ten this morning.", "I'm sure it was a very good bike.", "I'm sorry, I don't have a bike.",
      "\"I'm sure…\" expresses certainty."],
    ["Did you lock it?",
      "Yes, I'm absolutely certain I locked it.", "Yes, I'm absolutely sure it's a red bike.", "Yes, I'd absolutely love to lock it.",
      "\"I'm absolutely certain…\" expresses strong certainty."],
    ["Did anyone see the thief?",
      "Maybe the guard saw him. He's always at the gate.", "Maybe we could go to the gate together?", "Maybe I'll buy a new bike tomorrow.",
      "\"Maybe…\" expresses possibility, not certainty."],
    ["The guard says he saw a boy in a red cap.",
      "It must be the boy from the next street. He has a red cap.", "It must be very cold. He has a red cap.", "It might rain. I've got my red cap.",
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
      "Yes. I'm positive I saw two people near the library.", "Yes. I'm happy I was near the library.", "Yes. I'm sure the library opens at nine.",
      "\"I'm positive…\" expresses certainty."],
    ["Could they have been students?",
      "They might have been students, but I'm not sure. It was dark.", "They might be students next year, I think.", "They're my best friends. They're students.",
      "\"They might have been…\" expresses possibility in the past."],
    ["We found a football in the library.",
      "Then they must have been playing football and broken the window by accident.", "Then they must have been reading books in the library.", "Then we should play football in the library too.",
      "\"They must have + past participle\" is a strong deduction about the past."],
    ["The guard was at home. Could he have seen them?",
      "No, he can't have seen them. His house is far from the school.", "Yes, he must have seen them. He was at home.", "No, he can't come. He's at home.",
      "\"He can't have + past participle\" says something is impossible."],
    ["Two boys came this morning to say sorry.",
      "I knew it! I was sure it was an accident.", "I can't believe it! I was sure it was the guard.", "I'm sorry! It won't happen again.",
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
      "The thief must have known the code. It was probably someone who works there.", "The thief must be very happy. It was probably a lovely painting.", "The alarm must be new. It was probably very expensive.",
      "\"must have known\" (certain deduction) + \"probably\" (likely)."],
    ["The cleaner was on holiday in Agadir that day.",
      "Then she can't have taken it. She wasn't in the city.", "Then she must have taken it. She wasn't in the city.", "Then she must be tired. Agadir is far.",
      "\"can't have taken\" says it is impossible."],
    ["The guard says he was asleep. Is that possible?",
      "It's possible, but it's unlikely. He drinks a lot of coffee.", "It's certain, because he drinks a lot of coffee.", "It's possible that I'll visit the museum tomorrow.",
      "\"It's possible, but unlikely\" weighs possibility."],
    ["We found the director's car near the back door at midnight.",
      "He could have been there to check the museum, or he might be the thief.", "He must have been at home, because his car was there.", "He could lend me his car, or he might drive me home.",
      "\"could have / might be\" express possibilities."],
    ["The director had big debts and sold a painting last year.",
      "There's no doubt about it: he's the thief.", "There's no doubt about it: he's very rich.", "There's no point in it: let's go home.",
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
      "Can I go out to play football, Mum?", "Can you play football with me, Mum?", "Do you like playing football, Mum?",
      "\"Can I…?\" asks for permission informally."],
    ["Have you finished your homework?",
      "Yes, I have. May I go now?", "Yes, I have. May I help you?", "Yes, I have. Did you go?",
      "\"May I…?\" asks for permission politely."],
    ["OK, you can go, but come back at six.",
      "Thanks, Mum! Could I use your phone to call Ali first?", "Thanks, Mum! Would you like to call Ali first?", "Thanks, Mum! Did you call Ali this morning?",
      "\"Could I use…?\" asks for permission (2012 exam)."],
    ["Yes, of course. Here you are.",
      "Thank you!", "Never mind!", "Well done!",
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
      "Would it be all right if I went on the school trip to Ifrane?", "Would you like to go on a trip to Ifrane with me?", "Would it be cold if we went to Ifrane in winter?",
      "\"Would it be all right if I + past\" asks for permission politely."],
    ["How long is the trip?",
      "Three days. Do you mind if I go?", "Three days. Do you mind going with me?", "Three days. Do you know Ifrane?",
      "\"Do you mind if I…?\" asks for permission."],
    ["I don't mind. But who will be with you?",
      "Two teachers. Could you sign this permission slip, please?", "Two teachers. Would you like to come too?", "Two teachers. Do you know them, Dad?",
      "Make a request after getting permission."],
    ["Can you take your brother's camera?",
      "I'm afraid not. He said I can't use it.", "I'm afraid not. I'll take it without asking him.", "Of course. He said I can't use it.",
      "Explain politely that you don't have permission."],
    ["Never mind. You can take mine.",
      "Really? Thank you so much, Dad!", "Really? I'm so sorry, Dad!", "Really? Congratulations, Dad!",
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
      "Yes, Grandma. I was wondering if I could apply for a summer course in Ireland.", "Yes, Grandma. I was wondering if you had ever been to Ireland.", "Yes, Grandma. I was wondering where Ireland is on the map.",
      "\"I was wondering if I could…\" asks for permission very politely."],
    ["Ireland? Alone? I'm not sure I can allow that.",
      "I understand, but would you allow me to go if a teacher came with us?", "I understand, but would you like to come to Ireland too?", "I understand, but why don't you like Ireland?",
      "Ask again politely, with a condition."],
    ["If a teacher is with you, I suppose it's possible.",
      "Thank you, Grandma. May I use your computer to fill in the form?", "Thank you, Grandma. Would you like to use my computer?", "Thank you, Grandma. Did you fill in the form?",
      "\"May I use…?\" asks for permission."],
    ["Of course you may. But you are not allowed to go out at night there.",
      "Of course. I promise I won't.", "Of course. I promise I will.", "Of course not. I'll go out every night.",
      "Accept a rule with a promise."],
    ["Can I come with you to the airport when you leave?",
      "Of course you can! I'd love that.", "No, you can't. I'll go alone.", "Of course you can't! It's too far.",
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
      "A polyglot is someone who speaks many languages.", "A polyglot is a place where people learn languages.", "A polyglot is a machine which translates languages.",
      "Define a person with \"…is someone who…\" (2011 exam)."],
    ["Good! And what is a microscope?",
      "It's an instrument which makes small things look bigger.", "It's a person who looks at small things.", "It's a place where small things are kept.",
      "Define a thing with \"…is a thing/instrument which…\"."],
    ["Excellent. What does \"brain drain\" refer to?",
      "Brain drain refers to the emigration of skilled people to developed countries.", "Brain drain refers to an illness of the brain caused by stress.", "Brain drain refers to students who study too much before exams.",
      "\"…refers to…\" defines a concept (2008 exam)."],
    ["Perfect! What is a laboratory?",
      "It's a place where scientists do experiments.", "It's a person who does experiments.", "It's an instrument which scientists use.",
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
      "Artificial intelligence is the ability of computers to think and learn like humans.", "Artificial intelligence is a person who repairs computers.", "Artificial intelligence is a place where robots are built.",
      "Give a clear definition: \"X is…\"."],
    ["Right. And who do we call an inventor?",
      "An inventor is a person who creates something new.", "An inventor is a person who buys new things.", "An inventor is a machine which creates new things.",
      "\"…is a person who…\" defines a person."],
    ["What is the meaning of \"e-learning\"?",
      "It means learning by using the Internet and computers.", "It means learning how to repair computers.", "It means learning English in England.",
      "\"It means…\" gives the meaning of a word."],
    ["What do we call a machine that does work instead of people?",
      "It's called a robot.", "It's called a factory.", "It's called an engineer.",
      "\"It's called…\" names a thing from its definition."],
    ["And what's an astronaut?",
      "An astronaut is someone who travels into space.", "An astronaut is a place where stars live.", "An astronaut is someone who studies the stars from home.",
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
      "It's development that meets present needs without harming future generations.", "It's development that uses all resources now, whatever the future.", "It's development that happens only in rich countries.",
      "A precise definition explains what something is and does."],
    ["What is meant by \"illiteracy\"?",
      "Illiteracy is the inability to read and write.", "Illiteracy is the ability to speak many languages.", "Illiteracy is the love of reading and writing.",
      "\"…is the inability to…\" defines a concept."],
    ["Who is a volunteer?",
      "A volunteer is a person who works for free to help others.", "A volunteer is a person who works for a big salary.", "A volunteer is a place where people help others.",
      "Choose \"who\" for a person in a definition."],
    ["What do we call the place where people vote in elections?",
      "It's called a polling station.", "It's called a police station.", "It's called a railway station.",
      "\"It's called…\" names something from its definition."],
    ["Last one: what is \"globalisation\"?",
      "It's the process by which countries become more connected through trade and technology.", "It's the process by which countries close their borders to trade.", "It's the process by which a country makes globes and maps.",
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
      "Yes, please. That would be lovely.", "Yes, I would. I'm sorry to hear that.", "Yes, you can. Go ahead.",
      "\"Yes, please\" accepts an offer (2010 exam: \"Would you like a cup of tea?\")."],
    ["Would you like some more couscous?",
      "No, thank you. I'm full. It was delicious.", "No, you can't. I'm full. It was delicious.", "No, I don't think so. Couscous is unhealthy.",
      "\"No, thank you\" refuses an offer politely, with a compliment."],
    ["Can I help you with anything?",
      "Let me help you clear the table.", "Let me know when dinner is ready.", "Let's go to the cinema after dinner.",
      "\"Let me help you…\" makes an offer."],
    ["Oh, that's kind of you. Thank you.",
      "You're welcome.", "You're right.", "You're late.",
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
      "Would you like me to close the window?", "Would you like to open the window?", "Would you like to visit Ifrane in winter?",
      "\"Would you like me to…?\" offers help."],
    ["Yes, please. That's very kind of you.",
      "Shall I get you a blanket too?", "Shall we go out for a walk in the snow?", "Shall I open the window again?",
      "\"Shall I…?\" makes an offer."],
    ["No, thanks. I'm fine now.",
      "OK. Can I get you something to drink? Mint tea, maybe?", "OK. Can you get me something to drink? Mint tea, maybe?", "OK. Did you drink mint tea in England?",
      "\"Can I get you…?\" offers something."],
    ["I'd love some mint tea!",
      "Here you are. Do you want me to show you how to make it?", "Here you are. Do you want to make tea for me?", "Here you are. Do you know how much it costs?",
      "\"Do you want me to…?\" offers help."],
    ["Oh, yes! I'd love to learn.",
      "Great! Let me show you. First, boil the water.", "Great! You show me. First, boil the water.", "Sorry! I don't know how to make it.",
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
      "I'd be happy to welcome the guests at the door, if you like.", "I'd be happy to eat with the guests, if you like.", "I'd like to see the list of guests, if possible.",
      "\"I'd be happy to…, if you like\" offers help politely."],
    ["That would be great, thank you. Could you also help in the kitchen later?",
      "Certainly. Shall I bring my brother to help too?", "Certainly. Shall we eat in the kitchen too?", "Certainly not. Shall I go home now?",
      "Accept a request and make another offer."],
    ["Thank you, but we have enough people in the kitchen.",
      "No problem. Is there anything else I can do?", "No problem. Is there anything else to eat?", "No problem. Is there a bus to my house?",
      "\"Is there anything else I can do?\" offers more help."],
    ["Would you mind collecting the donations at the end?",
      "Not at all. I'll do it with pleasure.", "Yes, I mind. I'll do it with pleasure.", "Not at all. I'll keep the money for me.",
      "\"Not at all\" accepts a polite request starting with \"Would you mind…?\""],
    ["Would you like something to eat before you start? There's plenty of food.",
      "That's very kind of you, but I'll eat later, thanks.", "That's very kind of me, but you can eat later.", "That's a pity, but I'm afraid I'm not hungry.",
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
      "Yes, please. Could you show me those white trainers?", "Yes, please. Would you like to try those white trainers?", "Yes, please. Did you buy those white trainers?",
      "\"Could you show me…?\" asks for something politely."],
    ["Of course. What size are you?",
      "Size 42. Can I try them on, please?", "Size 42. Can you try them on, please?", "Size 42. Did you try them on?",
      "\"Can I try them on, please?\" is a polite request in a shop."],
    ["Here you are. How do they feel?",
      "They're a bit small. Could you bring me a bigger size, please?", "They're a bit small. Could I have a smaller size, please?", "They're perfect. Could you bring me a bigger size, please?",
      "Make a new request when something is not right."],
    ["Here's a 43. Better?",
      "Yes, they're perfect. Could you give me a bag, please?", "Yes, they're perfect. Would you like a bag?", "Yes, they're perfect. Did you give me a bag?",
      "One more polite request at the end of your shopping."],
    ["Sure. Here's your bag and your receipt.",
      "Thank you very much.", "You're very welcome.", "I'm very sorry.",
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
      "Yes, please. Would you mind giving us a table by the window?", "Yes, please. Would you mind sitting at our table?", "Yes, please. Would you like a table by the window?",
      "\"Would you mind + -ing…?\" is a very polite request."],
    ["Not at all. Follow me, please. Here's the menu.",
      "Thank you. Could you tell us what today's special is?", "Thank you. Would you like to see the menu?", "Thank you. Did you cook today's special?",
      "\"Could you tell us…?\" asks for information politely."],
    ["Today we have a chicken tajine with lemon and olives.",
      "That sounds delicious. Could we have four tajines, please?", "That sounds delicious. Would you like four tajines?", "That sounds delicious. Did you have four tajines?",
      "\"Could we have…, please?\" orders food politely."],
    ["Certainly. Anything to drink?",
      "Yes. Would it be possible to have a bottle of cold water?", "Yes. Would you like a bottle of cold water?", "Yes. Is cold water good for you?",
      "\"Would it be possible to…?\" is another polite request."],
    ["Of course. Can I ask you a favour? Could you move your bag? It's in the way.",
      "Oh, sorry. Sure, no problem.", "Oh, sorry. No, I won't.", "Oh, sorry. Never mind.",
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
      "Sorry, I don't understand. What's the difference?", "Sorry, I don't feel well. Can I sit down?", "Sorry, I don't have money. How much is it?",
      "\"Sorry, I don't understand\" shows that you are lost."],
    ["A fracture is a broken bone. A sprain means the ligaments are stretched.",
      "Ligaments? Could you explain what they are, please?", "Ligaments? Could I go home now, please?", "Ligaments? Would you like to see my foot?",
      "\"Could you explain…?\" asks for clarification."],
    ["They are the strong bands that hold your bones together.",
      "I see. Thank you, that's clear now.", "I see. Sorry, that's my fault.", "I see. Congratulations, that's great.",
      "\"I see / That's clear now\" shows that you understand."],
    ["You must keep your foot elevated and apply ice twice a day.",
      "Sorry, I didn't catch that. Could you say it again more slowly?", "Sorry, I didn't break it. Could you check again?", "Sorry, I didn't bring ice. Could you give me some?",
      "\"I didn't catch that\" asks the speaker to repeat."],
    ["Keep your foot up on a pillow, and put ice on it in the morning and in the evening.",
      "So you mean I should rest and use ice twice a day?", "So you mean I should run and use ice once a week?", "So would you like me to bring you a pillow?",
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
      "Why don't we organise a surprise party?", "Why didn't we organise a party last year?", "Why is her birthday on Friday?",
      "\"Why don't we…?\" makes a suggestion."],
    ["Good idea! Where can we have it?",
      "How about having it here, at this café?", "How old is she going to be?", "How did you come to this café?",
      "\"How about + -ing?\" makes a suggestion."],
    ["Shall we buy her a big chocolate cake?",
      "I'm not sure. She's on a diet. Let's buy a fruit cake instead.", "I'm not sure. She's on a diet. Let's buy two chocolate cakes, then.", "I'm not sure. She's on a diet. I'm sorry to hear that.",
      "Refuse a suggestion politely and suggest something else."],
    ["Fine. What if we invite all the class?",
      "That's a great idea! I'll send them a message tonight.", "That's great news! I'll congratulate them tonight.", "That's a great cake! I'll eat it tonight.",
      "\"That's a great idea!\" accepts a suggestion."],
    ["And what present shall we give her?",
      "If I were you, I'd buy her a book. She loves reading.", "If I had money, I'd buy a car. I love cars.", "If only I had a book! I love reading.",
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
      "Excuse me, miss. May I open the window? It's very hot.", "Excuse me, miss. Would you like me to close the window? It's very hot.", "Excuse me, miss. Did you open the window? It's very hot.",
      "\"May I…?\" asks for permission politely."],
    ["Yes, of course. Go ahead.",
      "Thank you. Can I use my dictionary during the test?", "Thank you. Can you use my dictionary during the test?", "Thank you. Did you use a dictionary in your test?",
      "\"Can I…?\" asks for permission."],
    ["No, I'm afraid you can't. Dictionaries are not allowed in tests.",
      "OK, I understand. Could I borrow a pen from Ali? Mine doesn't work.", "OK, I understand. Could I use my dictionary anyway?", "OK, I understand. Would you like to borrow my pen?",
      "Accept the refusal, then ask for permission politely with \"Could I…?\"."],
    ["Yes, you can. Anything else?",
      "Is it all right if I sit at the front? I can't see the board well.", "Is it all right if I sit at the back? I can't see the board well.", "Is the board all right? I can't see it well.",
      "\"Is it all right if I…?\" asks for permission."],
    ["Sure, take the empty seat near my desk.",
      "Thank you very much, miss.", "You're welcome, miss.", "Well done, miss.",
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
      "It's a book which gives information about many different subjects.", "It's a person who gives information about many different subjects.", "It's a place where people read many different books.",
      "Define a thing with \"…is a book which…\"."],
    ["Correct! Who is an author?",
      "An author is a person who writes books or articles.", "An author is a person who sells books in a shop.", "An author is a place where books are written.",
      "Define a person with \"…is a person who…\"."],
    ["Well done. And what is an archive?",
      "It's a place where old documents and records are kept.", "It's a person who keeps old documents and records.", "It's a machine which prints old documents.",
      "Define a place with \"…is a place where…\"."],
    ["Excellent! What does \"illiteracy\" mean?",
      "Illiteracy means not being able to read or write.", "Illiteracy means being able to speak many languages.", "Illiteracy means reading a lot of literature.",
      "\"…means…\" gives the meaning of a word."],
    ["Last question: what do we call a person whose job is to translate books?",
      "A translator is someone whose job is to translate texts into another language.", "A writer is someone whose job is to write books in his own language.", "A translator is a book which explains words in another language.",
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
