/**
 * Every word on the page. Ferrolith is Tomas Noriega's iPhone lifting app:
 * it films your sets, tracks the movement and coaches you from what you
 * actually lift. Everything here describes the real app.
 *
 * The class version of this site (MKTG 1101 Mission 3) is kept on the
 * `mktg-1101-mission-3` branch.
 */

/** public/ files live under the deploy base (see vite.config.ts). */
const BASE = import.meta.env.BASE_URL;

/**
 * The link to the iOS app. Leave appStoreUrl empty until Ferrolith is on the
 * App Store; every download button on the site then switches over by itself.
 * For Safari's App Store banner, set VITE_APP_STORE_ID when building (see
 * vite.config.ts).
 */
export const app = {
  appStoreUrl: '',
  platform: 'iPhone · iOS 17 and later',
};

const live = app.appStoreUrl !== '';

export const brand = {
  name: 'Ferrolith',
  cta: live ? 'Download the app' : 'Get it at launch',
  ctaShort: live ? 'Download' : 'Get notified',
  ctaUrl: live
    ? app.appStoreUrl
    : 'mailto:ferrolith.co@gmail.com?subject=Ferrolith%20launch&body=Let%20me%20know%20when%20Ferrolith%20is%20on%20the%20App%20Store.',
  founder: 'Tomas Noriega',
  share: {label: 'Share Ferrolith', copy: 'Copy this link', copied: 'Link copied', title: 'Ferrolith', text: 'No guesswork. Just Progress.', url: 'https://ferrolith.co/'},
  dataNote: 'Your log is stored on your phone. Feed accounts and posts are stored online.',
};

/** A two-line heading: the first line in white metal, the second in the app color. */
export type Heading = [string, string];

export const nav = [
  {label: 'Video analysis', href: '#details'},
  {label: 'A training day', href: '#day'},
  {label: 'Progress', href: '#relaunch'},
  {label: 'Coaching', href: '#shop'},
  {label: 'The app', href: '#app'},
];

export const hero = {
  title: ['Of iron', 'and stone'] as Heading,
  body: 'Film a set on your iPhone. Ferrolith follows the bar or your body, counts your reps, and coaches you from what you actually lifted.',
  tagline: 'No guesswork. Just Progress.',
  art: `${BASE}media/app/icon-art.webp`,
  artLabel: 'The Ferrolith icon in 3D: two lifters filming themselves inside a gold camera frame, with “Of iron and stone” on the back. Drag it, tap it or use the arrow keys to turn it.',
};

/** Scrolling past the title flies into his phone, where the example set in `film` is being recorded. */
export const ride = {
  hint: 'Scroll into his camera',
  says: ['Finds the bar.', 'Counts every rep.', 'Knows a grind.'],
  lastRep: 'about 1 rep left',
  note: 'One scroll, one rep (example set)',
};

export const screens = {
  heading: ['Inside', 'the app.'] as Heading,
  label: 'Screens from the app',
  items: [
    {title: 'Log', body: 'Pick the lift, add the weight and reps, done.', src: `${BASE}media/app/screens/log.jpg`, alt: 'The Log screen: a form for a new set, above the sets already logged'},
    {title: 'Dashboard', body: 'See your sets, training days and how much iron you moved.', src: `${BASE}media/app/screens/dashboard.jpg`, alt: 'The Dashboard: total sets, training days and weekly volume'},
    {title: 'Coach', body: 'Your goal, your split and your key lifts going up.', src: `${BASE}media/app/screens/coach.jpg`, alt: 'The Coach screen: goal, split and key lifts over the last six weeks'},
    {title: 'This week', body: 'Every workout planned. Tap start when you’re ready.', src: `${BASE}media/app/screens/plan.jpg`, alt: 'The week’s plan, with two of six workouts done'},
    {title: 'Workout', body: 'Your weights, the plates to load and the muscles you’re working.', src: `${BASE}media/app/screens/workout.jpg`, alt: 'A lower body workout: back squat sets, plates for each side and muscles worked'},
  ],
  note: 'Real screens from the founder’s phone',
};

export const steps = {
  heading: ['Four steps.', 'Your turn.'] as Heading,
  body: 'Film it, lift it, read it, hammer it. Do the whole set yourself.',
  finished: 'Set filmed, reps counted, PR hit. ',
  redo: 'Go again',
  ready: 'Ready', record: 'Record', recording: 'Recording', again: 'Again',
  reps: 5, rep: 'Do a rep',
  slide: 'Slide across the reps', next: 'Next rep', grind: 'Grind',
  swing: 'Swing', hit: 'PR HIT',
  art: `${BASE}media/app/level_regular.jpg`,
  items: [
    {title: 'Film your set', body: 'Prop up your phone and lift.'},
    {title: 'It counts your reps', body: 'Every rep, with the bar path.'},
    {title: 'See your speed', body: 'It spots the grinds.'},
    {title: 'Beat your PR', body: 'And get a card to post.'},
  ],
};

export const film = {
  heading: ['Film a set.', 'Get the breakdown.'] as Heading,
  points: [
    {title: 'Finds the bar', body: 'On a barbell lift the app finds the plate and locks on. For dumbbells, cables and machines it follows your body instead.'},
    {title: 'Reps, path, speed', body: 'Every rep gets counted, with the bar path and how fast each rep moved. iPhones with LiDAR measure real distances too.'},
    {title: 'Reps in reserve', body: 'As your reps slow down, the app estimates how many you had left and flags the ones that turned into grinds.'},
  ],
  set: {
    title: 'Your set',
    stats: [
      {value: '5', label: 'reps'},
      {value: '0.24', label: 'm/s, last rep'},
      {value: '~1', label: 'rep left'},
    ],
    /** Bar speed of each rep, in meters per second. */
    speeds: [0.62, 0.58, 0.52, 0.41, 0.24],
    note: 'Example set',
  },
  form: {
    title: 'Form tips',
    tips: [
      {title: 'Partial rep', body: 'Rep 3 stopped short. Go all the way down.'},
      {title: 'Fast lowering', body: 'Take about 2 seconds on the way down.'},
      {title: 'Body swing', body: 'Brace and keep your torso still on curls.'},
    ],
  },
};

export const day = {
  heading: ['One day', 'with Ferrolith.'] as Heading,
  items: [
    {at: '7:30 am', label: 'Check this week’s plan', benefit: 'Today: lower body'},
    {at: '12:30 pm', label: 'Read the squat guide', benefit: 'Step-by-step cues'},
    {at: '5:00 pm', label: 'Record your top set', benefit: 'Reps, path, speed'},
    {at: '5:15 pm', label: 'Review: about 2 reps left', benefit: 'Weight moves up'},
    {at: '7:00 pm', label: 'Log the session', benefit: 'Streak kept'},
  ],
  note: 'Example day',
};

/** Log a set by hand. The weights and bests are examples. */
export const logDemo = {
  heading: ['Log a set', 'in seconds.'] as Heading,
  body: 'Lift, weight, reps. Ferrolith spots the PR for you.',
  hint: 'Spin the weight and beat the best (example lifts).',
  fields: ['Exercise', 'Weight in pounds', 'Reps'],
  weight: {min: 45, max: 545, step: 5},
  reps: [1, 3, 5, 8, 10],
  best: 'Best',
  add: 'Add set',
  badge: 'PR',
  empty: 'Your sets land here',
  lifts: [
    {name: 'Bench press', weight: 225, reps: 5},
    {name: 'Squat', weight: 315, reps: 3},
    {name: 'Deadlift', weight: 365, reps: 5},
  ],
};

export const progress = {
  heading: ['Log every set.', 'Watch it climb.'] as Heading,
  max: {title: 'Squat, estimated max', start: 255, end: 285, note: 'Up 30 lb in 12 weeks (example)', chart: 'Example chart: estimated squat max rising from 255 to 285 pounds over 12 weeks', from: 'Week 1', to: 'Week 12'},
  streak: {title: 'Streak', weeks: 11, note: 'Example streak'},
};

/** A week, Monday to Sunday. An empty string is a rest day. */
export type Split = {name: string; week: string[]};

/** Goals and splits exactly as the app offers them (TrainingGoals.swift in the app). */
export const splits: Record<string, Split> = {
  fullBody: {name: 'Full body', week: ['Full', '', 'Full', '', 'Full', '', '']},
  upperLower: {name: 'Upper / lower', week: ['Upper', 'Lower', '', 'Upper', 'Lower', '', '']},
  powerlifting: {name: 'Powerlifting', week: ['Squat', 'Bench', '', 'Dead', 'Light', '', '']},
  big3: {name: 'Big 3', week: ['Squat', 'Bench', '', 'Dead', 'Volume', '', '']},
  pushPullLegs: {name: 'Push / pull / legs', week: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', '']},
  arnold: {name: 'Arnold split', week: ['Chest', 'Arms', 'Legs', 'Chest', 'Arms', 'Legs', '']},
  glutes3: {name: '3 days', week: ['Glutes', '', 'Upper', '', 'Glutes', '', '']},
  glutes4: {name: '4 days', week: ['Glutes', 'Upper', '', 'Glutes', 'Upper', '', '']},
  glutes5: {name: '5 days', week: ['Glutes', 'Upper', 'Glutes', '', 'Upper', 'Glutes', '']},
};

/** Load the bar and go for a PR. The best is an example; anything over `max` won't go up. */
export const pr = {
  heading: ['Load the bar.', 'Go for a PR.'] as Heading,
  lift: 'Bench press',
  bar: 45,
  best: 225,
  max: 275,
  plates: [45, 25, 10, 5, 2.5],
  bestLabel: 'Best so far (example)',
  barLabel: 'The loaded bar',
  addLabel: 'Add plates',
  each: 'on each side',
  takeOff: 'Take one off',
  go: 'Attempt a PR',
  under: 'Load more than #',
  over: 'That’s # over the best',
  hold: 'Hold to lift',
  /** What it says as the bar goes up. */
  cues: {
    start: 'Hold the button to press it up',
    drive: ['Drive', 'Keep holding'],
    grind: ['Grind it out', 'Don’t let go'],
    finish: ['Lock it out', 'Almost there'],
    drop: ['Keep holding', 'It’s coming down'],
    locked: ['Locked out', 'Good lift'],
    fail: ['No lift', 'Take a little off and go again'],
  },
  hit: 'PR HIT',
  result: 'Est. max # · PR by #',
  again: 'Load more',
  skip: 'Skip',
  close: 'Close',
};

export const coaching = {
  heading: ['Pick a goal.', 'Get coached weekly.'] as Heading,
  body: 'Choose what you’re training for and pick a split, or build your own. Ferrolith builds the plan and moves your weights up when you beat them. Coaching plans are part of Ferrolith Pro.',
  goalLabel: 'Your goal',
  splitLabel: 'Your split',
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  mine: {
    id: 'mine',
    name: 'Build my own',
    hint: 'Tap a day to choose what it trains.',
    shortcuts: 'Shortcuts',
    muscles: 'Or pick muscles',
    rest: 'Rest day',
    repeat: 'Repeat this workout on',
    check: 'Coach check',
    note: 'The coach picks each day’s exercises, or you choose your own in the app.',
  },
  rest: 'Rest',
  goals: [
    {kind: 'hitPR', name: 'Hit a PR', advice: 'Set a 1-rep max or a weight for reps, and the plan builds toward it with a taper before you test.', splits: ['fullBody', 'upperLower', 'pushPullLegs', 'arnold', 'big3']},
    {kind: 'stronger', name: 'Get bigger and stronger', advice: 'Heavy lifts for strength, then muscle work for size, with a lighter week every sixth week so you recover.', splits: ['fullBody', 'upperLower', 'powerlifting', 'pushPullLegs', 'arnold']},
    {kind: 'toneUp', name: 'Tone up', advice: 'Build muscle and lose some fat. It needs a calorie deficit, so the app estimates how much to eat. Training uses higher reps and ends with easy cardio.', splits: ['fullBody', 'upperLower', 'pushPullLegs', 'arnold']},
    {kind: 'glutes', name: 'Build my glutes', advice: 'Two or three glute days a week, with upper body days in between. This goal appears on women’s profiles.', splits: ['glutes3', 'glutes4', 'glutes5']},
  ] as {kind: 'hitPR' | 'stronger' | 'toneUp' | 'glutes'; name: string; advice: string; splits: string[]}[],
};

/**
 * The women's art has a picture per color, lit to suit it and toned so she comes
 * out the same color as the man beside her. Steel uses Silver's. The pictures
 * are still gold: --art in index.css recolors them, as it does the men's.
 */
const sharedArt: Record<string, Record<string, string>> = {
  regular: {Steel: 'silver'},
};
export const womanArt = (level: string, color: string) =>
  `${BASE}media/app/women/${level}_${sharedArt[level]?.[color] ?? color.toLowerCase()}.jpg`;

export const look = {
  heading: ['Your level.', 'Your metal.'] as Heading,
  body: 'The art behind every screen matches your experience level, in one of eight colors. Try them here.',
  levelLabel: 'Experience level',
  colorLabel: 'App color',
  levels: [
    {name: 'Beginner', man: `${BASE}media/app/level_beginner.jpg`, woman: 'beginner'},
    {name: 'Gym regular', man: `${BASE}media/app/level_regular.jpg`, woman: 'regular'},
    {name: 'Advanced lifter', man: `${BASE}media/app/level_powerlifter.jpg`, woman: 'powerlifter'},
  ],
  /** Each one is a palette in index.css. */
  colors: ['Gold', 'Red', 'Blue', 'Green', 'Purple', 'Silver', 'Rust', 'Steel'],
  free: {title: 'Free', items: ['Logging, history and PRs', 'Progress and exercise guides', 'The feed', '3 video analyses']},
  pro: {title: 'Ferrolith Pro', items: ['Everything in Free', 'Unlimited video analyses', 'All the coaching plans']},
};

/** `levels` are names from `look.levels`, one per row. */
export const colorRows = {
  heading: ['Eight colors.', 'One is yours.'] as Heading,
  body: 'Grab a row and throw it. Tap a lifter to paint the whole site.',
  tap: 'Tap to paint',
  yours: 'Yours',
  levels: ['Gym regular', 'Advanced lifter'],
};

/** The feed. Everyone in it is an example, with the app's own sample names. */
export const feed = {
  heading: ['Hit a PR.', 'Make some noise.'] as Heading,
  body: 'Throw your PR into the feed and watch your friends react.',
  swipe: 'Swipe to post',
  post: 'Post it',
  filterLabel: 'Show',
  filters: ['All', 'Bench', 'Squat', 'Deadlift'],
  reactLabel: 'React',
  reactions: [{id: 'fire', emoji: '🔥', name: 'Fire'}, {id: 'strong', emoji: '💪', name: 'Strong'}, {id: 'trophy', emoji: '🏆', name: 'Trophy'}] as {id: 'fire' | 'strong' | 'trophy'; emoji: string; name: string}[],
  follow: {asking: 'wants to follow you', in: 'can see your PRs now', no: 'can’t see your posts'},
  approve: 'Approve',
  decline: 'Decline',
  undo: 'Undo',
  privacy: 'New accounts start private. Nobody sees your posts until you approve them.',
  note: 'Example lifters and numbers.',
  week: {prs: 1, sessions: 4, streak: 6},
  mine: [
    {lift: 'Bench press', weight: 235, reps: 5, before: [225, 5] as [number, number], weeks: [243, 246, 246, 251, 252, 258, 258]},
    {lift: 'Squat', weight: 315, reps: 3, before: [305, 3] as [number, number], milestone: 'First 3-plate squat', weeks: [307, 312, 310, 318, 324, 324, 329]},
    {lift: 'Deadlift', weight: 375, reps: 5, before: [365, 5] as [number, number], weeks: [388, 396, 402, 399, 410, 418, 418]},
  ],
  posts: [
    {id: 1, who: 'Mia', user: 'mia_lifts', when: '2 hours ago', lift: 'Squat', weight: 225, reps: 5, before: [215, 5] as [number, number], milestone: 'First 2-plate squat', weeks: [221, 228, 232, 230, 238, 241, 246], reacts: {jay: 'fire', a: 'strong', b: 'fire'} as Record<string, 'fire' | 'strong' | 'trophy'>},
    {id: 2, who: 'Jay', user: 'jay_lifts', when: 'yesterday', lift: 'Deadlift', weight: 455, reps: 3, before: [440, 3] as [number, number], weeks: [448, 455, 452, 461, 466, 470, 474], reacts: {mia: 'trophy', a: 'fire'} as Record<string, 'fire' | 'strong' | 'trophy'>},
    {id: 3, who: 'Jay', user: 'jay_lifts', when: '3 days ago', lift: 'Bench press', weight: 275, reps: 4, before: [270, 4] as [number, number], weeks: [290, 294, 293, 297, 300, 300, 300], reacts: {mia: 'strong'} as Record<string, 'fire' | 'strong' | 'trophy'>},
  ],
};

export const tools = {
  guides: {
    title: 'Exercise guides',
    body: 'See the movement, the muscles and the steps before you film it.',
    pick: 'Pick a lift',
    main: 'Main muscle',
    also: 'Also working',
    lifts: [
      {id: 'squat', name: 'Back squat', muscles: 'quads, glutes, adductors, lower back and core', main: ['quads'], helping: ['glutes', 'adductors', 'lowerBack', 'abs', 'obliques'], steps: ['Take a big breath into your belly and brace.', 'Push your hips back and bend your knees, knees out over your toes.', 'Go down until your hips are level with your knees or lower.', 'Drive up through your whole foot, chest up.']},
      {id: 'bench', name: 'Bench press', muscles: 'chest, front shoulders and triceps', main: ['chest'], helping: ['frontDelt', 'triceps'], steps: ['Lift the bar out of the rack and hold it over your shoulders.', 'Breathe in and lower it to your lower chest, elbows at about 45°.', 'Touch your chest lightly, no bounce.', 'Press back up and slightly back toward the rack.']},
      {id: 'deadlift', name: 'Deadlift', muscles: 'glutes, hamstrings, back, grip and traps', main: ['glutes'], helping: ['hamstrings', 'lats', 'upperBack', 'lowerBack', 'forearms', 'traps'], steps: ['Breathe in and brace hard.', 'Tighten until the bar almost leaves the floor.', 'Push the floor away, bar dragging up your shins.', 'Past your knees, push your hips forward to stand tall.']},
    ],
  },
  calc: {
    title: 'Calculators',
    body: 'Enter a set. Get your one-rep max and the plates to load.',
    weight: 'Weight',
    reps: 'Reps',
    max: 'Estimated one-rep max',
    load: 'Load the bar',
    shares: ['100', '90', '80', '70'],
    side: 'on each side',
    bar: 'Just the bar',
  },
};
export const questions = {
  heading: ['Break', 'for answers.'] as Heading,
  body: 'Every answer is behind stone. Hit it.',
  hit: 'Hit it',
  items: [
    {ask: 'Which iPhones work?', answer: 'Any iPhone on iOS 17 or later. iPhones with LiDAR measure real distances too.'},
    {ask: 'Do my videos get uploaded?', answer: 'No. They’re analyzed on your phone and stay there. One is only uploaded if you add it to a post.'},
    {ask: 'Do I need a tripod?', answer: 'No. Prop your phone up so it doesn’t move. For barbell lifts, film from the side with the end of the bar in view.'},
    {ask: 'Where is my log kept?', answer: 'Your log is stored on your phone. Feed accounts and posts are stored online.'},
  ],
};

export const founder = {
  heading: ['Built by', 'a lifter.'] as Heading,
  /** Tomas's own words. */
  words: [
    'I made Ferrolith to minimize most of the uncertainty when it comes to progress in the gym.',
    'I wanted a tool that could help me reach my goals with reliable coaching along the way.',
  ],
  role: 'Founder',
  photo: `${BASE}media/app/founder.jpg`,
  photoAlt: 'Tomas in a dark gym, taking a mirror photo',
  links: [{name: 'Instagram', url: 'https://www.instagram.com/noriegatomas_07/'}, {name: 'LinkedIn', url: 'https://www.linkedin.com/in/tomasnoriega'}],
};
export const closing = {
  heading: ['Film the set.', 'Lift what it tells you.'] as Heading,
};
