/* Designs, relationships, occasions and the suggested wording.
   Everything here is only a starting point: the customer can edit every line.
   Keep the lines free of invented facts (places, memories, habits). */
(() => {
const DESIGNS = {
  garden:  {name:'The garden',      blurb:'Flower buds that bloom when tapped, each one holding a message.', min:3, max:8,  item:'Flower',  title:n=>`A garden for ${n}`,        intro:'Tap each bud and let it bloom. Every flower is holding something I wanted to tell you.', tags:'romantic heartfelt'},
  sky:     {name:'The night sky',   blurb:'Bright stars hide your messages, then join up and write their name.', min:4, max:12, item:'Star', title:n=>`A sky full of ${n}`,   intro:'I hid a message in each of the brightest stars. Find them all and see what they make.', tags:'romantic'},
  letters: {name:'Open when',       blurb:'Sealed envelopes for different moments. Break the seal, read the letter.', min:2, max:10, item:'Letter', head:'Open when…', title:n=>`Open when, ${n}`, intro:'A few letters for the days you need them. Open each one when it is time. Or open them all tonight.', tags:'heartfelt romantic'},
  coupons: {name:'The coupon book', blurb:'A tear-off book of promises they can redeem, with a stamp.', min:3, max:12, item:'Coupon', head:'Coupon for', title:n=>`${n}'s coupon book`, intro:'Every coupon is made out to one person. No expiry date, and you never have to ask twice.', tags:'playful romantic'},
  diyas:   {name:'The diyas',       blurb:'A dark courtyard that brightens as each diya is lit with a promise.', min:3, max:9,  item:'Diya', title:n=>`A light for ${n}`, intro:'Every diya is a promise. Touch them one by one and light up the night.', tags:'festive heartfelt'},
  cards:   {name:'The card reading',blurb:'Cards for what was, what is and what will be, dealt face down.', min:6, max:6,  item:'Card', head:'Card name', title:n=>`What the cards say, ${n}`, intro:'Three cards at a time: what was, what is, and what will be. Turn each one over.', tags:'playful'},
  lanterns:{name:'Sky lanterns',    blurb:'Lanterns wait by the river. Each one they release carries a wish.', min:3, max:9, item:'Wish', title:n=>`Lanterns for ${n}`, intro:'I wrote a wish on every lantern. Touch one and let it go.', tags:'festive heartfelt'},
  cake:    {name:'The birthday cake',blurb:'Candles to blow out one by one, with a wish behind each flame.', min:3, max:9, item:'Candle', title:n=>`Make a wish, ${n}`, intro:'Tap a candle to blow it out. There is a wish behind every one.', tags:'birthday'},
  balloons:{name:'Balloon pop',     blurb:'A bright sky of balloons. Pop one and a message falls out.', min:3, max:10, item:'Balloon', title:n=>`Pop them all, ${n}`, intro:'There is something inside every balloon. Go on, pop one.', tags:'birthday playful'},
  gifts:   {name:'The gift shelf',  blurb:'Wrapped boxes that spring open, holding things money cannot buy.', min:3, max:9, item:'Gift', head:'What is inside', title:n=>`Presents for ${n}`, intro:'Nothing here came from a shop. Open them in any order.', tags:'birthday festive'},
  scratch: {name:'Scratch and win', blurb:'Golden scratch cards they rub with a finger. Every card wins.', min:3, max:10, item:'Card', head:'Prize', title:n=>`${n}, you win`, intro:'Scratch the gold with your finger. Every card is a winner.', tags:'playful birthday'},
  kites:   {name:'Kites on the terrace', blurb:'An Uttarayan evening. Catch each kite and pull in its message.', min:3, max:9, item:'Kite', title:n=>`A sky of kites for ${n}`, intro:'Every kite up there is flying for you. Touch one to catch its string.', tags:'festive playful'},
  rangoli: {name:'The rangoli',     blurb:'They choose a colour, and the rangoli fills in ring by ring.', min:4, max:8, item:'Colour', head:'Colour name', title:n=>`A rangoli for ${n}`, intro:'It is only chalk until you add the colours. Pick one to begin.', tags:'festive heartfelt'},
  cassette:{name:'The mixtape',     blurb:'A cassette with their name on it. Every track is a message.', min:3, max:10, item:'Track', head:'Track name', title:n=>`Songs about ${n}`, intro:'I made you a tape. No music on it, only the things I keep humming.', tags:'romantic playful'},
  postcards:{name:'The postcards',  blurb:'Illustrated postcards they flip over to read the back.', min:3, max:10, item:'Postcard', head:'Greetings from', title:n=>`Postcards to ${n}`, intro:'Sent from ordinary moments when I was thinking of you. Turn each one over.', tags:'romantic heartfelt'},
  journey: {name:'The train journey',blurb:'A little train travels from dawn to starlight, one station at a time.', min:3, max:9, item:'Station', head:'Station name', title:n=>`A journey with ${n}`, intro:'One ticket, two seats. Tap each station and ride along.', tags:'romantic heartfelt'},
  chocolates:{name:'Box of chocolates', blurb:'Pick a chocolate, read what it is filled with.', min:4, max:12, item:'Chocolate', head:'Flavour', title:n=>`${n}'s chocolates`, intro:'No calories, all heart. Pick any one you like.', tags:'romantic'},
  bottles: {name:'Message in a bottle', blurb:'Bottles drifting in on the tide, each with a rolled-up note.', min:3, max:9, item:'Bottle', title:n=>`Washed ashore for ${n}`, intro:'I sent these out to sea, and they all found their way to you.', tags:'romantic heartfelt'},
  newspaper:{name:'The front page', blurb:'A whole newspaper about one person, with headlines that unfold.', min:3, max:8, item:'Story', head:'Headline', title:n=>`The ${n} Times`, intro:'All the news that matters today, and all of it is about you.', tags:'playful birthday'},
  chat:    {name:'The long message', blurb:'A chat that types itself out, line after line, right in front of them.', min:4, max:20, item:'Message', title:n=>`For ${n}`, intro:'typing for a while now', tags:'playful heartfelt'}
};

const RELS = [
  ['boyfriend','Boyfriend','partner'],['husband','Husband','partner'],['mother','Mother','parent'],['sister','Sister','sibling'],['friend','Friend','friend'],
  ['girlfriend','Girlfriend','partner'],['wife','Wife','partner'],['father','Father','parent'],['brother','Brother','sibling'],
  ['daughter','Daughter','child'],['son','Son','child'],['other','Someone else','friend']
];

const OCC = [
  ['just','Just because','No occasion. Just you.','I did not need a reason to make this. You are the reason.'],
  ['birthday','Birthday','Happy birthday','Happy birthday. I hope this year is as good to you as you are to everyone around you.'],
  ['anniversary','Anniversary','Happy anniversary','Happy anniversary. I would choose this, and you, all over again.','partner'],
  ['valentine',"Valentine's Day","Happy Valentine's Day",'One day is not enough for this, so please keep the page for the other 364.','partner'],
  ['miss','Missing them','Because I miss you','Until I see you again, keep this page close. I made it so a little of me could be there with you.'],
  ['mday',"Mother's Day","Happy Mother's Day",'One day a year is far too small for you. Happy Mother\'s Day.','mother'],
  ['fday',"Father's Day","Happy Father's Day",'One day a year is far too small for you. Happy Father\'s Day.','father'],
  ['rakhi','Raksha Bandhan','Happy Raksha Bandhan','Thread or no thread, I am always on your side. Happy Raksha Bandhan.','sibling'],
  ['newyear','New Year','Happy New Year','Whatever this new year brings, I am glad I get to walk into it with you.'],
  ['christmas','Christmas','Merry Christmas','Merry Christmas. You are the best thing about this season.'],
  ['uttarayan','Uttarayan','Happy Uttarayan','May your kite always be the last one flying. Happy Uttarayan.'],
  ['diwali','Diwali','Happy Diwali','May your year be as bright as you make mine. Happy Diwali.'],
  ['thanks','Thank you','A proper thank you','I say thank you too quickly and not often enough. This is me saying it properly.'],
  ['sorry','Sorry','I am sorry','I am sorry, and I mean it. You matter more to me than being right ever could.'],
  ['proud','Congratulations','So proud of you','You did this. I hope you stop for a minute and feel as proud as I do.']
];

const DATES = [
  ['','No date'],['married','We got married on','days married'],['together','We have been together since','days together'],
  ['known','We have known each other since','days of knowing you'],['born','Their date of birth','days of you in this world'],
  ['until','We will meet on','days until I see you']
];

const NOTES = {
 partner:[
  'Of everyone in this world, I get to love you. I still cannot believe my luck.',
  'You make ordinary days feel like something worth remembering.',
  'I notice more than I say. How hard you try, how much you care, how you never make a fuss about it.',
  'Your smile is still my favourite thing to be the reason for.',
  'When something good happens, you are the first person I want to tell.',
  'Thank you for loving me on the days I am not easy to love.',
  'I like who I am when I am with you.',
  'If I had to choose again, knowing everything I know now, I would choose you faster.',
  'You are home to me, wherever we happen to be.',
  'I am proud of you. I should say it more, so here it is in writing.'],
 parent:[
  'Everything good in me started with something you taught me.',
  'You gave up so many things quietly. I see them now, and I will never forget them.',
  'I still hear your voice when I have to make a hard decision. It is usually right.',
  'Thank you for believing in me before I had done anything to deserve it.',
  'No place has ever felt as safe as being near you.',
  'You asked for so little and gave so much. I want to spend my life balancing that.',
  'When people say something kind about me, they are really talking about you.',
  'However old I get, I will always need you.',
  'I hope you know how loved you are. If I ever forget to say it, read this again.',
  'You did a good job. I promise.'],
 sibling:[
  'You were my first friend, and you are still the one who knows me best.',
  'We can fight in the morning and share a plate by evening. I would not trade that for anything.',
  'You have seen every embarrassing version of me and stayed anyway.',
  'I brag about you to other people. I am only admitting it here.',
  'Nobody else will ever understand our family jokes. Good. They are ours.',
  'Whatever happens, you will never have to face it alone.',
  'Growing up was better because you were in the next room.',
  'You are allowed to annoy me for life. Please do.',
  'I am so proud of the person you have become.',
  'If I could have picked a sibling, I would have picked you.'],
 friend:[
  'Some people make life lighter just by being in it. You are one of them.',
  'You have listened to the same story five times and still asked what happened next.',
  'Thank you for telling me the truth, even when I did not want it.',
  'I never have to pretend around you. That is rarer than you think.',
  'You show up. That is the whole reason I trust you.',
  'The best parts of my worst days were usually you.',
  'I hope you see yourself the way your friends see you.',
  'Wherever life takes us, there is always a seat next to me for you.',
  'You are family. We just met a little later.',
  'I am really glad you exist.'],
 child:[
  'The day you came into my life, everything I cared about changed places.',
  'You do not have to be perfect. You only have to be you.',
  'I am proud of you for the big things, and even prouder of the small kind ones.',
  'There is nothing you could do that would make me love you less.',
  'You have taught me more than I have ever taught you.',
  'Be brave. And when you cannot be brave, come and sit with me.',
  'Watching you become yourself is the best thing I will ever get to see.',
  'Wherever you go in this world, you have a home with me.',
  'Your laugh is my favourite sound.',
  'I was always going to love you. I did not know it would be this much.']
};

const PROMISES = {
 partner:['I promise to listen, even when I think I already know the answer.','I promise to say sorry first more often.','I promise to keep choosing you on ordinary days, not only the special ones.','I promise to make you laugh when you are trying hard to stay angry.','I promise to stand beside you when life gets heavy.','I promise to keep growing, so you always have someone worth walking with.','I promise that whatever changes, this will not.'],
 parent:['I promise to call more, and not only when I need something.','I promise to be patient, the way you were with me.','I promise to look after the family you built.','I promise to make time, not excuses.','I promise to live in a way that makes you proud.','I promise you will never have to ask me twice.','I promise that you will always be looked after.'],
 sibling:['I promise to always pick up when you call.','I promise to be on your side first and ask questions later.','I promise to keep your secrets. All of them.','I promise to share the last bite. Sometimes.','I promise to tell you the truth when nobody else will.','I promise to celebrate your wins louder than my own.','I promise you will never be alone in this world.'],
 friend:['I promise to show up when it matters.','I promise to be honest, and kind about it.','I promise to never let us become people who only message on birthdays.','I promise to laugh with you first and at you second.','I promise to remember the small things.','I promise to be happy for you, always.','I promise that this friendship is for life.'],
 child:['I promise to listen before I advise.','I promise to be in your corner, win or lose.','I promise to let you make your own way.','I promise to be there when you turn around to look for me.','I promise to say I am proud of you, out loud.','I promise that home will always be open.','I promise to love you exactly as you are.']
};

const COUPONS = {
 partner:[['One very long hug','Valid anywhere, any time. I will not be the one who lets go first.'],['Chai, made by me','Brought to wherever you are sitting. Refills on request.'],['You pick the movie','No vetoes and no sighing from me. Your pick, start to finish.'],['A day with no alarms','Curtains closed, phones down, nowhere to be.'],['Dinner, my treat','Your choice of place. I book it, I pay, and I dress up properly.'],['You win this one','One free "you are right". I will say it with a straight face.'],['A whole day, just us','No calls, no errands, no plans except each other.'],['The wildcard','Anything you want. Name it, and it is yours.']],
 parent:[['A day off from everything','You sit. I cook, clean and answer the door.'],['One long phone call','No rushing, no "I will call you back". Tell me everything.'],['Your favourite meal','Cooked by me or ordered by me, whichever is safer.'],['Phone help, no sighing','I will explain it as many times as you like.'],['An outing of your choice','You choose the place. I will drive.'],['All the errands','Hand me the list and rest your feet.'],['One full evening together','Old stories welcome. I will ask for more.'],['The wildcard','Anything you want. You have earned it many times over.']],
 sibling:[['The front seat, no arguing','Yours for the whole ride.'],['One secret kept forever','I never heard it. Heard what?'],['The last slice','I will even hand it to you.'],['You win this fight','I will admit I was wrong, in front of everyone.'],['A treat on me','Your order, my wallet. Be reasonable.'],['One rescue mission','Call me at any hour. I will come, and I will not lecture.'],['Control of the remote','One full evening. I will not touch it.'],['The wildcard','Anything you want. I already regret this one.']],
 friend:[['One "come over right now"','No reason needed. I am on my way.'],['Coffee or chai on me','And all the time you need to talk.'],['Two hours of listening','No advice unless you ask for it.'],['One plan I will not cancel','You have it in writing now.'],['Help you move anything','Furniture, flats, or on from someone.'],['Your song choice','Full volume, whole drive, no skipping.'],['One honest opinion','Kind, but honest.'],['The wildcard','Anything. That is what I am here for.']],
 child:[['Stay up late tonight','One night, no questions about the time.'],['Your favourite meal','Say the word and it is on the table.'],['A day out, you choose','Anywhere you like. I will come along happily.'],['One "yes" in advance','Ask me something I would usually think about first.'],['A long talk, no lecture','I will only listen. I mean it.'],['A break from chores','I will do yours today.'],['A movie night','You choose the film, I will bring the snacks.'],['The wildcard','Anything you want. Within reason. Mostly.']]
};

const LETTERS = {
 partner:[['you miss me','If you are reading this, you miss me. Good, because I am probably missing you too.\n\nClose your eyes for ten seconds. That is me, holding your hand.\n\nThen call me. Even if it is late. Especially if it is late.'],['the day was too long','I know that kind of tired, where you gave everyone everything and there is nothing left for you.\n\nPut it all down for tonight. You did enough. You are enough.\n\nI am so proud of you.'],['you are angry with me','I am probably wrong. If I am not, I probably said it badly.\n\nEither way, I would rather lose an argument than an evening with you.\n\nCome and find me. I will listen this time.'],['you doubt yourself','I wish you could see what I see.\n\nYou are stronger than you feel and better than you think. I have watched you do hard things and make them look normal.\n\nOne step. Then the next one. I am right here.'],['you need to know you are loved','You are. Completely, and on every ordinary day.\n\nNot for what you do for me. Not only when you are at your best. Just you, exactly as you are.\n\nAlways.']],
 parent:[['you miss me','I miss you too, more than I say on the phone.\n\nI am eating properly. I am sleeping, mostly. And I am thinking about you.\n\nCall me right now, whatever time it is.'],['you worry about me','I know you do. You have been doing it my whole life.\n\nBut look at what you raised. You taught me how to get through things.\n\nI will be alright, because of you.'],['you are tired','Please sit down. The work will wait.\n\nYou have looked after everyone for so long. Let someone look after you today.\n\nThat someone is me.'],['you wonder if you did enough','You did. You did so much more than enough.\n\nThe best things I know about being a good person, I learned by watching you.\n\nThank you is too small a word, but thank you.'],['you want to smile','Think of the most trouble I ever gave you.\n\nNow remember that you still kept me.\n\nI love you. Thank you for not returning me.']],
 sibling:[['you miss home','I miss it too. Mostly the noise.\n\nCall me and we can complain about everyone together, like always.\n\nHome is not only the house. It is us.'],['you had a bad day','Tell me who it was. I only want to talk.\n\nSeriously though, it will pass. And until it does, I am one call away.\n\nYou have never had to do any of this alone.'],['we have had a fight','Fine. Maybe I started it.\n\nYou are still my favourite person to argue with, and I still want you around tomorrow.\n\nTruce?'],['you doubt yourself','I have known you longer than almost anyone, so listen to me.\n\nYou can do this. I have seen you do harder things.\n\nNow go and prove me right. I like being right.'],['you need a laugh','Remember that we once believed everything the other one told us.\n\nWe turned out okay. Mostly.\n\nThank you for being my partner in every bit of nonsense.']],
 friend:[['you need a friend','You have one. Me.\n\nIt does not matter what time it is or how long it has been since we spoke.\n\nCall. I will pick up.'],['everything is going wrong','It will not always feel like this.\n\nYou do not have to fix it all tonight. Eat something, sleep, and let tomorrow be tomorrow.\n\nI am with you.'],['something good happened','I knew it. I knew it!\n\nTell me everything, from the beginning, with all the details.\n\nI am so happy for you.'],['you doubt yourself','You are far too hard on my friend. Please be nicer to them.\n\nYou are kind, you are capable, and you are doing better than you think.\n\nI would know.'],['we have not talked in a while','Life gets busy. That is all it is.\n\nNothing has changed on my side. We will pick up exactly where we stopped.\n\nYour turn to message first. Or mine. Let us not count.']],
 child:[['you miss home','Home misses you too.\n\nYour place is always here, exactly as you left it. Well, a little cleaner.\n\nCall me. I would love to hear your voice.'],['you made a mistake','Good. That means you tried something.\n\nEveryone makes them, and I have made bigger ones than you know.\n\nIt does not change how I see you. Nothing does.'],['you are scared','Being brave does not mean you are not scared. It means you go anyway.\n\nAnd you never go alone. I am behind you, always.\n\nTake a breath. You can do this.'],['you did something great','I am clapping. I promise you, I am clapping.\n\nI am proud of the result, but I am prouder of the work nobody saw.\n\nWell done, my dear.'],['you need to know you are loved','You are, more than you can imagine.\n\nThere is no condition on it, and no expiry date.\n\nIt started before you could remember it, and it will not stop.']]
};

const CARDS = {
 partner:[['The Beginning','Before you, I did not know what I was missing. Then there you were, and I never had to wonder again.'],['The First Yes','Every good thing we have started with one small yes. I am grateful for it every single day.'],['The Lantern','Right now, you are the light in most of my days. Even the ones where I forget to say it.'],['The Two Cups','This is what I love most: nothing special happening, and you beside me.'],['The Long Road','I see many more years of this. More laughing, more arguing about nothing, more us.'],['The Promise','The last card is easy to read. It is you and me. It was always going to be.']],
 parent:[['The Roots','Everything I am grew from what you planted. I did not understand it then. I do now.'],['The Open Hands','You gave without keeping count. I kept count for you, and it is a very long list.'],['The Lantern','You are still the first person I think of when I need to know what to do.'],['The Home','Wherever you are is still the place I call home.'],['The Rest','I see quieter days for you, and more of us around your table.'],['The Promise','I see me beside you, for everything still to come.']],
 sibling:[['The Trouble','We were impossible. I would not change a single minute of it.'],['The Shared Room','We learned everything together: how to fight, how to share, how to cover for each other.'],['The Mirror','You know me better than anyone, and you like me anyway.'],['The Ally','Today, as always, I am on your side.'],['The Table','I see us old, still laughing at the same stupid jokes.'],['The Promise','Wherever we end up, you will always have me.']],
 friend:[['The First Hello','Neither of us knew how much that first hello was going to matter.'],['The Long Talks','All those conversations about nothing turned out to be about everything.'],['The Anchor','You are one of the steady things in my life. Thank you for that.'],['The Good Company','The cards say you are excellent company. I already knew.'],['The Next Adventure','I see more plans, and I see us actually keeping them.'],['The Promise','I see this friendship lasting longer than either of our excuses.']],
 child:[['The First Day','The day you arrived, my whole life made sense in a new way.'],['The Small Shoes','You grew up so quickly. I kept every bit of it in my heart.'],['The Bright Star','Look at who you are today. I could not be prouder.'],['The Open Door','Come in any time, with good news or bad. The door is never locked.'],['The Wide World','I see you going far, and I see you doing it your own way.'],['The Promise','However far you go, I am right behind you.']]
};

/* Words for the newer designs. These suit any relationship, so there is one set of each. n is the name. */
const MORE = {
 lanterns:()=>['I wish you mornings that begin slowly and evenings that end in laughter.','I wish you work that feels worth it and rest that feels earned.','I wish you people who are as kind to you as you are to them.','I wish you courage on the days it runs low.','I wish you good health, a light heart and a full plate.','I wish you one good surprise when you least expect it.','And I wish to be there to see all of it.'],
 cake:()=>['A year with more good days than you can count.','Something you have wanted for a long time, finally happening.','Fewer worries, and better sleep.','A trip you have been putting off.','A reason to laugh until your stomach hurts.','People around you who know exactly how lucky they are.','And one more slice than you planned to have.'],
 gifts:()=>[['My time','As much of it as you ask for, and some you did not ask for.'],['My patience','A large box this year. I have been saving up.'],['The last bite','Of anything. You know what this costs me.'],['A safe place','Come here with anything, on any day, at any hour.'],['My best jokes','They are not good. You will laugh anyway.'],['My whole attention','Phone face down, eyes on you.'],['Everything else','Whatever I have, half of it is already yours.']],
 kites:()=>['You make everything around you lift a little.','Even when the wind changed, you never let go of the string.','I will always hold the firki while you fly.','You have cut through harder days than this one.','From up there, I hope you can see how far you have come.','If you ever come down, I will be on the terrace to launch you again.','No matter how high you go, there is a string that leads home.'],
 rangoli:()=>[['Haldi yellow','For the warmth you bring into every room.'],['Rani pink','For the way you laugh, loud and without looking around first.'],['Marigold orange','For every celebration that was only a celebration because you were there.'],['Leaf green','For how much you have grown, and how gently.'],['Peacock blue','For your calm, when the rest of us have lost ours.'],['White','For your honest heart, which holds the whole pattern together.']],
 cassette:()=>[['The one about your laugh','It gets stuck in my head for days, and I never want it out.'],['Thank you (long version)','For the big things, and for the hundred small ones you thought nobody saw.'],['Still my favourite','I have met a lot of people. You are still my favourite.'],['Slow song for a hard day','Lean on me for this one. You do not have to say anything.'],['The apology track','For every time I was late, or stubborn, or both.'],['Play this one again','If you only remember one track, let it be this: I am so glad you are in my life.']],
 postcards:()=>[['a quiet morning','The house was still, the tea was hot, and the first thing I thought of was you.'],['the middle of a long day','Nothing went to plan. Then I remembered I would get to tell you about it, and it was fine.'],['a very good meal','I saved you the best piece in my mind. Next time you are coming with me.'],['a traffic jam','Forty minutes, no movement, and I still smiled, because our song came on.'],['the end of the day','The lights are off and I am counting good things. You are the first one on the list.']],
 journey:()=>[['Where it began','Every long journey has a first station. Ours changed my whole route.'],['The learning bend','We found out who the other one really was, and stayed on the train.'],['The dark tunnel','Some stretches were hard. I am thankful I had you beside me until the light came back.'],['The good days','Windows open, wind in our faces, nowhere else to be.'],['Here and now','I looked up from everything today and thought: I am so glad you are here.'],['Everywhere next','I do not know all the stations ahead. I only know who I want in the next seat.']],
 chocolates:()=>[['Dark with sea salt','For the days that were not easy, and how you made them sweeter.'],['Soft caramel','For your heart, which is softer than you let people know.'],['Roasted almond','For your stubborn streak. I secretly love it.'],['Orange peel','For how you surprise me, even now.'],['Milk chocolate','For the simple days. Those are the ones I love the most.'],['Rose and pistachio','For how lovely you look when you are not even trying.'],['Coffee','For every conversation that went on far too late.'],['Mystery centre','This one is filled with everything I do not know how to say.'],['The last one','You can have it. That is how you know this is real.']],
 newspaper:n=>[[`${n} confirmed to be one of a kind`,'After a long and careful study, experts agree that nobody else comes close. "We checked twice," said the writer of this page, who is not even slightly neutral.'],['Smile lights up entire room, again','People nearby reported feeling better at once. The cause was quickly traced to one person, who said it was "nothing".'],['Kindness levels at record high','Small good deeds continue to be done without any announcement. This newspaper has noticed every one of them.'],['Weather: warm, wherever you are','Expect sunshine around you all day. Hugs are likely by evening.'],['Opinion: we do not say it enough','You are loved, you are appreciated, and the people around you are lucky. The editor stands by every word.'],['Wanted: more time together','Apply in person. No experience needed. Snacks will be provided.']],
 chat:n=>[`Hey ${n}`,'You there?','I was going to say this in person','but I always end up talking about something else','so here it is, in writing','You make my life better','Not in a big film scene kind of way','In an everyday, I would notice right away if you were gone kind of way','Thank you for being you','Okay, that is all','Actually no, one more thing']
};

const group = r => (RELS.find(x => x[0] === r) || RELS[0])[2];
const occFor = r => OCC.filter(o => !o[4] || o[4] === r || o[4] === group(r));

function defaults(design, s) {
  const g = group(s.rel), D = DESIGNS[design], n = (s.to || '').trim() || 'you', o = OCC.find(x => x[0] === s.occ) || OCC[0];
  const raw = {garden:NOTES[g].slice(0,8), sky:NOTES[g], diyas:PROMISES[g], coupons:COUPONS[g], letters:LETTERS[g], cards:CARDS[g],
    balloons:NOTES[g].slice(2,9), bottles:NOTES[g].slice(3).reverse(), scratch:COUPONS[g].slice(0,6)}[design] || MORE[design](n);
  return {
    title: D.title(n), intro: D.intro, end: o[3],
    items: raw.map(x => Array.isArray(x) ? {h:x[0], t:x[1]} : {h:'', t:x})
  };
}
const FEELINGS = [
  ['all','All'],['birthday','Birthday'],['love','Love'],['sorry','Sorry'],
  ['thanks','Thank you'],['festive','Festive'],['family','Family'],['playful','Play for fun']
];
const FEEL = {
  garden:['love','family'], sky:['love'], letters:['sorry','family','thanks'], coupons:['love','family','playful'],
  diyas:['thanks','festive','family'], cards:['playful','love'], lanterns:['thanks','festive'], cake:['birthday'],
  balloons:['birthday','playful'], gifts:['birthday','festive'], scratch:['birthday','playful'], kites:['festive','playful'],
  rangoli:['festive','family'], cassette:['love','playful'], postcards:['love'], journey:['love'],
  chocolates:['love','playful'], bottles:['love'], newspaper:['birthday','playful'], chat:['sorry','love']
};
const BADGE = {garden:'Most loved', cake:'Birthday', letters:'For a proper sorry', chat:'Bestseller', newspaper:'Playful'};

window.KH = {DESIGNS, RELS, OCC, DATES, FEELINGS, FEEL, BADGE, group, occFor, defaults, kicker: k => (OCC.find(x => x[0] === k) || OCC[0])[2]};
})();
