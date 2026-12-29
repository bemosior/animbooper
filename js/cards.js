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
  }
};
