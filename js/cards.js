/* The decks, by lesson. Saved drawings point at cards by position, so only ever add to the end. */
const Cards = {
  // Lesson one: want = [lowest, highest] energy that suits the mood, 0 (nearly still) to 4 (wild).
  1: {
    moods: [
      { name: 'fast asleep', want: [0, 1], tip: 'Let only the belly move, and leave the eyes exactly where they are.' },
      { name: 'furious', want: [3, 4], tip: 'Try spikier lines on every other drawing.' },
      { name: 'just had six coffees', want: [3, 4], tip: 'Try giving the eyes a different size in each drawing.' },
      { name: 'trying not to laugh', want: [1, 3], tip: 'Puff the cheeks out in one drawing only.' },
      { name: 'freezing cold', want: [1, 3], tip: 'Shift the whole body a tiny bit left, then right.' },
      { name: 'about to sneeze', want: [2, 4], tip: 'Lean back a little further each time, then let go in the last drawing.' },
      { name: 'melting', want: [1, 3], tip: 'Make each drawing a little wider and lower than the last.' },
      { name: 'hopelessly in love', want: [1, 2], tip: 'Tilt it one way, then the other, slowly.' },
      { name: 'very proud of itself', want: [1, 3], tip: 'Grow the chest and shrink the feet.' },
      { name: 'hiding, badly', want: [0, 1], tip: 'Freeze the body and move only the eyes.' },
      { name: 'a jelly in an earthquake', want: [3, 4], tip: 'Push the top left while the bottom goes right, then swap.' },
      { name: 'remembering something embarrassing', want: [1, 3], tip: 'Shrink it suddenly in one drawing.' }
    ],
    twists: ['Use your other hand.', 'One line per drawing. Don’t lift the pen.', 'Straight lines only.',
      'Ten seconds per drawing.', 'No eyes allowed.', 'Eyes closed for the last drawing.', 'Draw it as small as you dare.', 'Turn the light table off.']
  },
  // Lesson two: want = the kinds of spacing that suit the journey (see KINDS in lesson2.js).
  2: {
    moods: [
      { name: 'setting off for the dentist', want: ['out'], tip: 'Make the first two gaps so small that it barely leaves.' },
      { name: 'parking very carefully', want: ['in'], tip: 'Let the last three drawings nearly overlap.' },
      { name: 'halfway there and having doubts', want: ['pause'], tip: 'Draw two almost on top of each other in the middle.' },
      { name: 'realising it left the oven on', want: ['back'], tip: 'Get most of the way across, then draw the last few heading home.' },
      { name: 'a train between two stations', want: ['both'], tip: 'Save the very biggest gap for the exact middle.' },
      { name: 'a robot on patrol', want: ['even'], tip: 'Pick one gap and repeat it all the way across.' },
      { name: 'tiptoeing past a sleeping dog, then bolting', want: ['out'], tip: 'Use four tiny steps, then one enormous leap.' },
      { name: 'spotting a cake', want: ['in', 'pause'], tip: 'Rush over, then creep up on it.' },
      { name: 'a very old bus', want: ['jumpy', 'pause'], tip: 'Alternate a small gap with a big one.' },
      { name: 'late for a train', want: ['out', 'jumpy'], tip: 'Add a tiny step backwards before it goes.' },
      { name: 'stopping to smell a flower', want: ['pause'], tip: 'Add a drawing in the middle that hardly moves at all.' },
      { name: 'sliding into a hug', want: ['in'], tip: 'Cover more than half the page in the first two gaps.' }
    ],
    twists: ['Take out one drawing. Does it still read?', 'Let it hop as it goes.', 'Change its size on the way.', 'One line per drawing.',
      'Turn the light table off.', 'Give it a face that changes once.', 'Start on the right and travel left.', 'Same journey, two more drawings.']
  },
  // Lesson three: want = the kinds of timing that suit the scene (see KINDS in lesson3.js).
  3: {
    moods: [
      { name: 'nodding off in a meeting', want: ['slowing', 'end', 'slow'], tip: 'Lower the eyelids a little in each drawing, and hold each one longer than the last.' },
      { name: 'about to jump out at someone', want: ['wait'], tip: 'Hold the first drawing until it’s almost annoying.' },
      { name: 'hearing a noise downstairs', want: ['freeze', 'wait'], tip: 'Freeze in the middle, eyes wide. Nobody hears a noise in a hurry.' },
      { name: 'a cuckoo clock', want: ['wait', 'even'], tip: 'A long, dull tick-tock makes the cuckoo funnier.' },
      { name: 'late, and getting later', want: ['quickening', 'flicker'], tip: 'Take one beat off each drawing as you go.' },
      { name: 'running out of battery', want: ['slowing', 'end'], tip: 'Double the beats every time, and droop a bit more.' },
      { name: 'having a staring contest', want: ['slow', 'wait', 'end'], tip: 'Let the only quick drawing be the blink that loses it.' },
      { name: 'working up to an enormous sneeze', want: ['freeze', 'wait', 'quickening'], tip: 'Pause just before the sneeze. That’s where the laugh is.' },
      { name: 'shivering', want: ['flicker'], tip: 'Give every drawing one or two beats, and shift it a tiny bit sideways.' },
      { name: 'getting the joke, eventually', want: ['wait', 'freeze'], tip: 'Hold the blank look for a full second. That’s twelve beats.' },
      { name: 'a dripping tap', want: ['wait', 'even'], tip: 'Let the drop hang for ages, then fall in single beats.' },
      { name: 'seeing the bill', want: ['end', 'freeze'], tip: 'Get to the shocked face fast, then just stay there.' }
    ],
    twists: ['Only change the eyes.', 'Take out one drawing and make the rest do more.', 'Make one hold twice as long as feels right.', 'Fit it all into twelve beats.',
      'One line per drawing.', 'Add one drawing that lasts a single beat.', 'Tell the same scene with only two drawings.', 'Swap your longest hold with your shortest.']
  },
  // Lesson four: want = the kinds of path that suit the flight (see KINDS in lesson4.js).
  4: {
    moods: [
      { name: 'a leaf coming down', want: ['wave'], tip: 'Slow down at the end of each swing, by bunching the drawings there.' },
      { name: 'a fish leaping out of a pond', want: ['hill'], tip: 'Tilt it nose up on the way up, and nose down on the way back.' },
      { name: 'a bee that can’t decide', want: ['loop', 'wave', 'zigzag'], tip: 'Make one curl tight and the next one wide.' },
      { name: 'a cannonball', want: ['hill'], tip: 'Start with big gaps, and bunch them near the top.' },
      { name: 'a skateboarder in a half-pipe', want: ['dip'], tip: 'Biggest gaps at the bottom, where it’s fastest.' },
      { name: 'a paper aeroplane showing off', want: ['loop'], tip: 'Keep the loop round, and let it carry on somewhere afterwards.' },
      { name: 'a pinball', want: ['zigzag', 'vee'], tip: 'Keep the lines dead straight between hits.' },
      { name: 'a duck gliding down to a pond', want: ['dip', 'bend', 'wave'], tip: 'Drop steeply at first, then flatten out over the water.' },
      { name: 'a marble in a very straight pipe', want: ['straight'], tip: 'Enjoy it. Almost nothing else moves like this.' },
      { name: 'a ghost drifting about', want: ['wave', 'loop', 'bend'], tip: 'Make every curve wide and lazy, with small gaps.' },
      { name: 'a ball thrown at a wall', want: ['vee', 'zigzag'], tip: 'Squash it flat in the drawing where it hits.' },
      { name: 'going round a plughole', want: ['loop'], tip: 'Make the circle smaller as it goes.' }
    ],
    twists: ['Tilt it to face the way it’s going.', 'Start at the bottom of the page.', 'Go right to left.', 'Leave the page and come back.',
      'Give it a tail that follows behind.', 'Shrink it as it gets further away.', 'One line per drawing.', 'Turn the light table off.']
  },
  // Lesson five: squash and bounce are the levels that suit the material, 0 (none) to 2 (lots).
  5: {
    moods: [
      { name: 'a bowling ball', squash: [0], bounce: [0], tip: 'Shake the whole page a little in the drawing where it lands.' },
      { name: 'a brand-new tennis ball', squash: [0, 1], bounce: [1], tip: 'Stretch it slightly just before it hits.' },
      { name: 'a water balloon', squash: [2], bounce: [0], tip: 'Let it wobble wide, then tall, after it lands.' },
      { name: 'a ping-pong ball', squash: [0], bounce: [2, 1], tip: 'Keep it perfectly round, and put every hit close to the last.' },
      { name: 'a lump of dough', squash: [2], bounce: [0], tip: 'Leave it a little flatter after every landing.' },
      { name: 'a beach ball', squash: [1], bounce: [1, 2], tip: 'Bunch the drawings at the top, so it floats.' },
      { name: 'a rubber superball', squash: [1], bounce: [2], tip: 'Let it bounce back almost as high as it started.' },
      { name: 'a coconut', squash: [0], bounce: [0], tip: 'Turn it a little in every drawing, so it rolls to a stop.' },
      { name: 'a frog', squash: [1, 2], bounce: [2, 1], tip: 'Squash it lower before it leaps than when it lands.' },
      { name: 'a wet sponge', squash: [1, 2], bounce: [0], tip: 'Add a few drops flying off at the first hit.' },
      { name: 'a jelly on a trampoline', squash: [2], bounce: [2], tip: 'Make it as tall in the air as it is wide on the floor.' },
      { name: 'a football that’s lost some air', squash: [1, 2], bounce: [0, 1], tip: 'Leave a small dent in it for one drawing after the hit.' }
    ],
    twists: ['Give it a face that reacts.', 'Make it land on something.', 'Bounce it from right to left.', 'Add one drawing where it’s ridiculously stretched.',
      'Give it a tail.', 'Have it stop just before the edge.', 'Swap the material halfway across.', 'One line per drawing.']
  },
  // Lesson six: want = how big a wind-up suits the action (see KINDS in lesson6.js).
  6: {
    moods: [
      { name: 'about to leap over a puddle', want: ['big', 'small'], tip: 'Sink down and back before it goes up and over.' },
      { name: 'a cat that’s seen a laser pointer', want: ['big', 'huge'], tip: 'Get lower and lower, then hold it there.' },
      { name: 'throwing a custard pie', want: ['big', 'huge'], tip: 'Lean so far back that it nearly falls over.' },
      { name: 'leaving a boring party', want: ['small', 'big'], tip: 'One tiny glance at the door is a wind-up too.' },
      { name: 'about to sneeze', want: ['huge', 'big'], tip: 'Breathe in and get taller, before it all comes down.' },
      { name: 'a frog that’s spotted a fly', want: ['small', 'none'], tip: 'Barely move at all, then shoot across the page.' },
      { name: 'diving off the top board', want: ['big', 'huge'], tip: 'Go up on tiptoes before it goes down.' },
      { name: 'startled by a balloon popping', want: ['none'], tip: 'Real surprises have no wind-up. Go from still to flying in one drawing.' },
      { name: 'pulling an enormous carrot out of the ground', want: ['huge', 'big'], tip: 'Hold the strain for longer than feels sensible.' },
      { name: 'pressing a button it shouldn’t', want: ['small', 'big'], tip: 'Pull back a little first, as if it’s thinking about it.' },
      { name: 'a rocket', want: ['big', 'small'], tip: 'Sink into the ground slightly before lift-off.' },
      { name: 'charging like a very small bull', want: ['big', 'huge'], tip: 'Shuffle backwards before it goes forwards.' }
    ],
    twists: ['Wind up, then don’t go.', 'Use two wind-ups before the real one.', 'Let the eyes go first.', 'Make the action smaller than the wind-up.',
      'Hold the wind-up twice as long.', 'Go right to left.', 'Add a puff of dust where it was.', 'One line per drawing.']
  },
  // Lesson seven: want = how the loose part should behave (see KINDS in lesson7.js); go = how the body moves.
  7: {
    moods: [
      { name: 'wearing a very long scarf', want: ['whip', 'loose'], go: 'run', tip: 'Let the scarf stream straight out behind, then flop past when it stops.' },
      { name: 'growing big floppy ears', want: ['loose', 'whip'], go: 'hop', tip: 'Ears go down as it goes up, and up as it comes down.' },
      { name: 'proud of its enormous quiff', want: ['loose', 'swing'], go: 'run', tip: 'Let the hair tip forwards when it stops, then spring back.' },
      { name: 'holding a balloon on a string', want: ['loose', 'whip', 'trail'], go: 'run', tip: 'The balloon catches up slowly, and drifts past before it settles.' },
      { name: 'wearing a heroic cape', want: ['whip', 'loose'], go: 'drop', tip: 'Send the cape straight up as it falls, then let it settle after the landing.' },
      { name: 'carrying a fishing rod', want: ['swing', 'loose'], go: 'run', tip: 'Keep the handle still and bend only the tip.' },
      { name: 'wearing a jelly as a hat', want: ['swing', 'loose'], go: 'drop', tip: 'Squash the jelly after the body has already landed.' },
      { name: 'wearing a tin helmet', want: ['stiff'], go: 'hop', tip: 'Trace it exactly. Hard things don’t lag behind.' },
      { name: 'trailing a tail made of spaghetti', want: ['whip', 'loose'], go: 'hop', tip: 'Make a wave that travels down it, one drawing at a time.' },
      { name: 'wearing its hair in a ponytail', want: ['loose', 'whip'], go: 'hop', tip: 'The top follows straight away. The end takes its time.' },
      { name: 'sticking its tongue out', want: ['whip', 'loose'], go: 'run', tip: 'Let it fly back along the cheek, then slap forwards.' },
      { name: 'wearing a bobble hat', want: ['loose', 'swing'], go: 'drop', tip: 'The hat stops with the head. The bobble doesn’t.' }
    ],
    twists: ['Make it twice as long.', 'Give it two of them.', 'Let it keep going after everything else has stopped.', 'Make it heavy, so it’s slow to start and slow to stop.',
      'Put something on the end of it.', 'Make it hit the blob at the end.', 'Change the face when it stops.', 'Use only one line per drawing.']
  },
  // Lesson eight: want = how the last pose should read: open (limbs out) or closed (all tucked in).
  8: {
    moods: [
      { name: 'waiting for a bus, and here it comes', want: 'open', tip: 'Droop the first pose more, so the last one has further to go.' },
      { name: 'hearing its name called out for a prize', want: 'open', tip: 'Get both arms well above its head, with sky between them.' },
      { name: 'realising it’s come out in its pyjamas', want: 'closed', tip: 'Fold everything inwards: arms across, knees together.' },
      { name: 'a statue that comes to life', want: 'open', tip: 'Keep the first pose perfectly upright, then break every straight line.' },
      { name: 'losing its balloon', want: 'closed', tip: 'Start with the arm stretched up, and finish with it hanging.' },
      { name: 'stepping barefoot on a toy brick', want: 'open', tip: 'One leg up, both arms out, and lean right back.' },
      { name: 'a flower on a hot day', want: 'closed', tip: 'Curve the whole body over like a wilting stalk.' },
      { name: 'finding the last biscuit', want: 'open', tip: 'Lift the biscuit right up, away from the body, so the shadow shows it.' },
      { name: 'trying to look bigger than a goose', want: 'open', tip: 'Chest out, arms wide, up on its toes.' },
      { name: 'caught in the rain', want: 'closed', tip: 'Pull the head down into the shoulders.' },
      { name: 'finally sitting down after a long day', want: 'closed', tip: 'Let gravity win. Everything slides towards the floor.' },
      { name: 'playing the last note of a guitar solo', want: 'open', tip: 'Lean back so far that the line of the body is nearly flat.' }
    ],
    twists: ['No face at all.', 'Only curved lines.', 'Only straight lines.', 'Give it very long arms.',
      'Fit the last pose right into one corner.', 'Use only two poses.', 'Give it something to hold.', 'Turn it to face the other way.']
  },
  // Lesson nine: want = the kinds of shot order that suit the story (see KINDS in lesson9.js).
  9: {
    moods: [
      { name: 'lost in the desert', want: ['away', 'wide'], tip: 'End on a page that’s nearly empty, with the blob as small as you dare.' },
      { name: 'finding the very last biscuit', want: ['closer', 'peek'], tip: 'Finish so close that only its eyes and the biscuit fit.' },
      { name: 'not alone in the house', want: ['closer', 'peek'], tip: 'Leave a big dark space behind it in the first shot.' },
      { name: 'a tiny king', want: ['away'], tip: 'Start close, so it looks important. Then show us the size of the throne.' },
      { name: 'about to fall in love', want: ['closer'], tip: 'Get a little closer each time, and lose the background.' },
      { name: 'stuck on the moon', want: ['away', 'wide'], tip: 'Save the Earth for the last shot, far away and small.' },
      { name: 'playing hide and seek badly', want: ['away', 'peek'], tip: 'Show us its confident face first, then how much of it is sticking out.' },
      { name: 'telling a lie', want: ['closer'], tip: 'Creep closer until we can see it sweating.' },
      { name: 'having its passport photo taken', want: ['steady'], tip: 'Don’t move the camera at all. Let the face do the work.' },
      { name: 'hearing an odd noise', want: ['peek', 'closer'], tip: 'Cut in close for the ears, then back out to see what it was.' },
      { name: 'the only one who came to the party', want: ['away'], tip: 'Start on its party hat. End on all the empty chairs.' },
      { name: 'on stage, telling jokes', want: ['steady', 'peek'], tip: 'Keep the camera where the audience would sit.' }
    ],
    twists: ['Paint the background in one colour only.', 'Never show the whole face.', 'Look down on everything from above.', 'Put it right at the edge of the page.',
      'Have it look at something we can’t see.', 'Use only two shots.', 'Leave more than half of every page empty.', 'Hide something in the background.']
  },
  // Lesson ten: want = how far to push it, from 0 (barely) to 3 (off the page).
  10: {
    moods: [
      { name: 'biting into a lemon', want: [2, 3], tip: 'Shrink the whole face towards the middle, until it’s nearly a dot.' },
      { name: 'seeing a very small spider', want: [2, 3], tip: 'The smaller the spider, the bigger the reaction.' },
      { name: 'pretending it isn’t scared', want: [0, 1], tip: 'Change one tiny thing, like an eye that looks away.' },
      { name: 'smelling something wonderful', want: [2, 1], tip: 'Let the nose lead and stretch the rest out after it.' },
      { name: 'yawning', want: [2, 3], tip: 'Make the mouth so big that there’s hardly any blob left round it.' },
      { name: 'trying not to laugh', want: [1, 0], tip: 'Keep the outside still and let the cheeks do the work.' },
      { name: 'getting the hiccups', want: [1, 2], tip: 'Squash, then stretch right off the floor.' },
      { name: 'furious about a sock', want: [2, 3], tip: 'Get wider and lower, then go off like a volcano.' },
      { name: 'carrying far too many shopping bags', want: [2], tip: 'Stretch the arms all the way to the ground.' },
      { name: 'winning a very important game of cards', want: [0, 1], tip: 'The smallest smile you can draw. Then half of that.' },
      { name: 'hearing its favourite song', want: [2, 3], tip: 'Let the song bend the whole body, not just the mouth.' },
      { name: 'late for its own birthday', want: [3, 2], tip: 'Go right off the edge of the page.' }
    ],
    twists: ['Exaggerate only the hands.', 'Get smaller, not bigger.', 'Keep the eyes exactly the same.', 'Go off two edges at once.',
      'Use a colour for the biggest moment only.', 'Make the first drawing even calmer.', 'One line per drawing.', 'Go so far that it isn’t a blob any more.']
  },
  // Lesson eleven: want = how busy the extra action should be (see KINDS in lesson11.js).
  11: {
    moods: [
      { name: 'walking home with brilliant news', want: ['helper', 'busy'], tip: 'Let its arms swing higher with every step.' },
      { name: 'walking home in the rain', want: ['helper', 'hint'], tip: 'A few drops bouncing off its head will do.' },
      { name: 'walking past a sleeping dog', want: ['hint'], tip: 'Just the eyes, checking the dog in each drawing.' },
      { name: 'walking and texting', want: ['hint', 'helper'], tip: 'Keep the phone still and let only the thumbs move.' },
      { name: 'carrying a very full cup of tea', want: ['helper', 'hint'], tip: 'Tilt the tea against every bounce, and spill one drop.' },
      { name: 'late, and buttering toast on the way', want: ['busy', 'helper'], tip: 'Crumbs. Lots of crumbs.' },
      { name: 'being followed by a duck', want: ['helper', 'busy'], tip: 'Have the duck bounce when the blob doesn’t.' },
      { name: 'whistling so nobody suspects anything', want: ['helper'], tip: 'Let each note float up and wobble as it goes.' },
      { name: 'trying to keep a wasp away', want: ['busy'], tip: 'Send the wasp all the way round, and let the arms chase it.' },
      { name: 'walking to the dentist', want: ['hint'], tip: 'One bead of sweat, sliding down very slowly.' },
      { name: 'showing off new shoes', want: ['helper', 'hint'], tip: 'A sparkle on a different shoe each time.' },
      { name: 'thinking about lunch', want: ['hint', 'helper'], tip: 'A thought bubble with a sandwich in it that slowly gets a bite taken out.' }
    ],
    twists: ['Use one colour that’s nowhere else.', 'Put it on the ground, not on the blob.', 'Make it stop halfway across.', 'Use only two lines per drawing.',
      'Have it happen behind its back.', 'Make it contradict the face.', 'Let it go wrong in the last drawing.', 'Do it twice as fast as the walk.']
  },
  // Lesson twelve: stories for the film. tip = a way it could end.
  12: {
    moods: [
      { name: 'trying to catch a butterfly', want: [], tip: 'It could give up, and the butterfly lands on its nose.' },
      { name: 'posting a letter in a gale', want: [], tip: 'The letter could blow back, or the postbox could blow away.' },
      { name: 'learning to ride a bicycle', want: [], tip: 'It could finally get it right, and not know how to stop.' },
      { name: 'making the tallest sandwich in the world', want: [], tip: 'One last olive could be one too many.' },
      { name: 'sharing a bench with a very large bird', want: [], tip: 'They could end up sharing lunch, or the bird could be lunch-shaped trouble.' },
      { name: 'looking for its glasses', want: [], tip: 'They could be on its head. They usually are.' },
      { name: 'trying to reach the top shelf', want: [], tip: 'The whole shelf could come down to meet it.' },
      { name: 'teaching a rock to fetch', want: [], tip: 'The rock could surprise everybody.' },
      { name: 'building a snowman on a warm day', want: [], tip: 'It could be left holding the carrot.' },
      { name: 'on the wrong side of a very big puddle', want: [], tip: 'The puddle could turn out to be ankle deep. Or not.' },
      { name: 'the only one awake at night', want: [], tip: 'Something small could turn up to keep it company.' },
      { name: 'growing a very unusual plant', want: [], tip: 'The plant could have plans of its own.' }
    ],
    twists: ['No faces.', 'It all happens in one place.', 'The ending is the beginning again.', 'Only one colour, and only at the end.',
      'Something falls from the sky.', 'We never see the most important thing.', 'Everything goes from right to left.', 'It’s all happening to somebody very small.']
  }
};
