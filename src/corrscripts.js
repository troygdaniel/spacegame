// ---------- THE CORRIDOR SCENES: THE SCRIPTS (card space-game-corridor-scenes-every-mission; Troy, 12 Dec 2026: "the intro, that scene... lets do that for every mission change", "create multiple versions, variations", "the locations of the characters.. who is talking to who.. etc.. can change in the corridor"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// *** DRAFTS FOR TROY TO APPROVE, REWRITE AND RECORD. THIS IS THE ONE FILE TO EDIT: change a line's words, who says it, who it is said to, or where anyone stands, here and nowhere else. ***
// The engine is src/corrscene.js (the rules) and src/corrscenedraw.js (the picture); docs/WALKIN.md says how to add a scene or a version. The words are in the code, as all of the story's are (the story is private): no content key.
// A SCENE (one version of one mission change):
//   id      'after-version', e.g. '1.1-a' (the address ?corridorscene=1.1-a plays it at once)
//   after   the mission just won, as the save names it ('1.1' = level 1, mission 1); before: the mission that is next ('1.2'). The scene plays only between those two
//   needs   the switches of CAMP.flags the words rely on (the new story's missions): with one off the scene is not there
//   place   where in the long strip the camera stops: 'airlock', 'window' (the corridor's window), 'stores' (the shut door C-02), 'doorway' (the frame where the ready room begins), 'lockers' (the ready room: its window, the comm screen, the lockers)
//   gives   a thing handed over in person in this version, which a later mission must not say again ('m2ship': Vance's ship; src/m2story.js)
//   comm    true: Arjun may speak from the comm screen without standing in the picture (only at 'lockers', where the screen is)
//   cast    who is in the picture and where: { who, x, face, pose, back, off }
//             KEEP CLEAR OF THE DARK POSTS NEAR THE CAMERA: one stands across the frame at 460 to 516 at 'window', 750 to 806 at 'stores', 240 to 296 at 'doorway' (none at 'airlock' or 'lockers'); someone within 60 of a post is hidden by it (tests/corrscene.mjs says so)
//             x     where the feet are across the 1280 frame once the camera has stopped (40 to 1240; two people at least 110 apart)
//             face  'left' or 'right' (a speaker turns to the one they speak to, and that one to them)
//             pose  'stand', 'hip', 'point' or 'pad' (src/crewbody.js)
//             back  true: stands back against the wall (a little smaller and higher)
//             off   true: out of the picture until a beat walks them in (x is then outside 0 to 1280)
//   beats   the lines, in order: { who, to, text, act }
//             to    who the line is said to (optional)
//             act   a small stage action as the line begins (optional): { who, do: 'walk', to: x } walks to x across the frame (an x outside 0 to 1280 walks them out), { who, do: 'turn', to: 'left' | 'right' | someone }
// A line is short spoken English, at most 14 words. RECORDINGS: a line with no recording is text only. When Troy has approved the words, set record to true: the lines then join the voice pack's list as the source 'corridor.talk'
// (each named by its exact words and its speaker's voice, as the opening's are) and HE records them; an agent never does. A changed word is a new recording.
const CORRIDOR_SCRIPTS = {
  record: false,   // false: drafts, not in the voice pack's list. Troy's to flip
  scenes: [
    // ===== AFTER 1.1, BEFORE 1.2 (The Envoy) =====
    // VERSION A: Troy's own, 12 Dec: "Vance chatting with Hale.. about the ship. with pim and noor listening in. then getting called in." And his answer the same day: Vance HANDS HALE THE SHIP here, in person.
    // gives: 'm2ship' tells Mission 1.2 the hand-over has been said, so Vance's radio offer at Ceres becomes one short line (src/m2story.js M2STORY.handed). Hale's cockpit line ("It's been a long time since I flew one of these.") is not used here.
    { id: '1.1-a', after: '1.1', before: '1.2', needs: ['m1story', 'm2story'], kind: 'Troy\'s: Vance gives Hale the ship', place: 'lockers', comm: true, gives: 'm2ship',
      cast: [
        { who: 'hale', x: 330, face: 'right', pose: 'stand' },   // Hale and Vance together at the ready room's window
        { who: 'vance', x: 480, face: 'left', pose: 'stand' },
        { who: 'pim', x: 990, face: 'left', pose: 'stand' },     // Pim and Noor apart, by the lockers, listening in
        { who: 'noor', x: 1110, face: 'left', pose: 'hip' }
      ],
      beats: [
        { who: 'vance', to: 'hale', text: 'She\'s the new mark of the one you flew. I do her checks myself.' },
        { who: 'hale', to: 'vance', text: 'You park her nose out. Good habit.' },
        { who: 'vance', to: 'hale', text: 'Admiral. I ran this past the President. She\'s yours.' },   // THE HAND-OVER
        { who: 'pim', to: 'noor', text: 'Did he just give Hale a ship?' },
        { who: 'noor', to: 'pim', text: 'Quiet. He hasn\'t said yes.' },
        { who: 'hale', to: 'vance', text: 'You\'ll want her back in one piece.' },
        { who: 'vance', to: 'hale', text: 'I\'ll want her back flown, sir.' },
        { who: 'arjun', text: 'Briefing room, all of you. Admire her later.' }   // from the comm screen: the call in
      ] },
    // VERSION B: NOOR. She is moon-born (src/crewlook.js) and looks for home out of the window; Pim knows Ceres the same way. Noor alone at the corridor's window; Pim walks in.
    { id: '1.1-b', after: '1.1', before: '1.2', needs: ['m1story', 'm2story'], kind: 'a character moment: Noor', place: 'window',
      cast: [
        { who: 'noor', x: 600, face: 'right', pose: 'stand', back: true },
        { who: 'pim', x: 1440, face: 'left', pose: 'stand', off: true }
      ],
      beats: [
        { who: 'pim', to: 'noor', text: 'You\'re up early. You\'re never up early.', act: { who: 'pim', do: 'walk', to: 780 } },
        { who: 'noor', to: 'pim', text: 'The Moon is just a dot from here. I checked.' },
        { who: 'pim', to: 'noor', text: 'Homesick?' },
        { who: 'noor', to: 'pim', text: 'No. Just keeping an eye on it.' },
        { who: 'pim', to: 'noor', text: 'I do that with Ceres.' },
        { who: 'noor', to: 'pim', text: 'Ceres is right there, Pim.' },
        { who: 'pim', to: 'noor', text: 'Makes it easier.' }
      ] },
    // VERSION C: ARJUN AND HALE. Old friends from the war; Arjun kept the medals (src/m1acts.js) and is formal and literal (content/text/opening.md). Only the two of them, at the stores door; Arjun has his pad.
    { id: '1.1-c', after: '1.1', before: '1.2', needs: ['m1story', 'm2story'], kind: 'a character moment: Arjun and Hale', place: 'stores',
      cast: [
        { who: 'arjun', x: 490, face: 'right', pose: 'pad' },   // (both stand left of the dark post near the camera, which is at 750 to 806 across the frame here: at 720 it hid half of Hale)
        { who: 'hale', x: 640, face: 'left', pose: 'stand' }
      ],
      beats: [
        { who: 'hale', to: 'arjun', text: 'You really kept the medals?' },
        { who: 'arjun', to: 'hale', text: 'In a sock drawer. Possibly your socks.' },
        { who: 'hale', to: 'arjun', text: 'I told you to lose them.' },
        { who: 'arjun', to: 'hale', text: 'You told me many things. I kept a list of those too.' },
        { who: 'hale', to: 'arjun', text: 'Do the kids need to hear the rest?' },
        { who: 'arjun', to: 'hale', text: 'Not from me. Briefing in five. Please wear the jacket.' }
      ] },
    // VERSION D: VANCE (the one version that looks back at 1.1: Blake, who told Pim they were square, src/m1acts.js). Vance by the airlock with Pim; Noor stands back along the wall and has the last word.
    { id: '1.1-d', after: '1.1', before: '1.2', needs: ['m1story', 'm2story'], kind: 'a character moment: Vance, and what just happened', place: 'airlock',
      cast: [
        { who: 'vance', x: 470, face: 'right', pose: 'stand' },
        { who: 'pim', x: 620, face: 'left', pose: 'stand' },
        { who: 'noor', x: 1010, face: 'left', pose: 'hip', back: true }
      ],
      beats: [
        { who: 'pim', to: 'vance', text: 'Blake said we were square. I never knew what he owed me.' },
        { who: 'vance', to: 'pim', text: 'You pulled a boat off him. He kept count of things like that.' },
        { who: 'pim', to: 'vance', text: 'Did he always joke on the radio?' },
        { who: 'vance', to: 'pim', text: 'Only when it was bad. Quiet meant we were fine.' },
        { who: 'noor', to: 'vance', text: 'You\'ve said nine words since you came aboard.' },
        { who: 'vance', to: 'noor', text: 'Then we\'re fine.' }
      ] },
    // VERSION E: PIM, and Ceres ahead (the one version that looks ahead; nothing of what happens there). He knows the Ceres miners (src/crewlook.js). Pim walking with Hale at the ready room's doorway; Noor comes along behind them.
    { id: '1.1-e', after: '1.1', before: '1.2', needs: ['m1story', 'm2story'], kind: 'a character moment: Pim, Ceres ahead', place: 'doorway',
      cast: [
        { who: 'noor', x: 400, face: 'right', pose: 'hip' },    // (all three stand right of the dark post near the camera, which is at 240 to 296 across the frame here: at 300 it hid Hale. Noor is behind the two, and Hale is the one furthest right, so his walk out at the end passes nobody: at 570 he slid through Noor's picture at 960)
        { who: 'pim', x: 620, face: 'right', pose: 'point' },
        { who: 'hale', x: 800, face: 'left', pose: 'stand' }
      ],
      beats: [
        { who: 'pim', to: 'hale', text: 'We dock at Ceres within the hour. I know half the claim crews.' },
        { who: 'hale', to: 'pim', text: 'Good. Then you do the talking.' },
        { who: 'pim', to: 'hale', text: 'They\'ll want to feed us. Say yes. It hurts them if you don\'t.' },
        { who: 'noor', to: 'pim', text: 'You\'ve never said no to food in your life.' },
        { who: 'pim', to: 'noor', text: 'That\'s manners.' },
        { who: 'hale', text: 'The President stays on her ship. We stay polite. Briefing.', act: { who: 'hale', do: 'walk', to: 1460 } }
      ] }
  ]
};
