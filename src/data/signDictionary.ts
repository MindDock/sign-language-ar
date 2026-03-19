export type SignEntry = {
  id: string;
  sign: string;
  chinese: string;
  category: 'letter' | 'number' | 'phrase';
  description: string;
  instruction: string;
  difficulty: 1 | 2 | 3;
  emoji?: string;
};

export type Lesson = {
  id: string;
  title: string;
  titleCn: string;
  description: string;
  difficulty: 1 | 2 | 3;
  signs: string[];
};

export const SIGN_DICTIONARY: SignEntry[] = [
  // Letters
  { id: 'a', sign: 'A', chinese: 'A', category: 'letter', difficulty: 1, emoji: '✊',
    description: 'ASL letter A - Closed fist with thumb resting on the side',
    instruction: '握拳，大拇指自然放在拳头侧面，不要压在手指上。' },
  { id: 'b', sign: 'B', chinese: 'B', category: 'letter', difficulty: 1, emoji: '🖐',
    description: 'ASL letter B - Flat hand with fingers together, thumb across palm',
    instruction: '五指并拢伸直，大拇指弯曲横过掌心。' },
  { id: 'c', sign: 'C', chinese: 'C', category: 'letter', difficulty: 2, emoji: '🤏',
    description: 'ASL letter C - Curved hand like holding a cup',
    instruction: '手指自然弯曲，形成C字形状，像握着一个杯子。' },
  { id: 'd', sign: 'D', chinese: 'D', category: 'letter', difficulty: 1, emoji: '☝️',
    description: 'ASL letter D - Index finger up, others curled touching thumb',
    instruction: '食指竖直向上，其余手指弯曲与大拇指接触。' },
  { id: 'f', sign: 'F', chinese: 'F', category: 'letter', difficulty: 1, emoji: '👌',
    description: 'ASL letter F - Thumb and index touching (OK sign), other fingers extended',
    instruction: '大拇指和食指尖端接触形成圆环，其余三指伸直展开。' },
  { id: 'i', sign: 'I', chinese: 'I', category: 'letter', difficulty: 1, emoji: '🤙',
    description: 'ASL letter I - Pinky finger extended, all others closed',
    instruction: '只伸出小拇指，其余手指和大拇指握拳。' },
  { id: 'k', sign: 'K', chinese: 'K', category: 'letter', difficulty: 2, emoji: '✌️',
    description: 'ASL letter K - Index and middle fingers up spread, thumb between',
    instruction: '食指和中指伸直分开，大拇指放在两指之间，其余握拳。' },
  { id: 'l', sign: 'L', chinese: 'L', category: 'letter', difficulty: 1, emoji: '🤟',
    description: 'ASL letter L - L-shape with thumb and index finger',
    instruction: '食指向上伸直，大拇指向侧面伸出，形成L字型。' },
  { id: 'o', sign: 'O', chinese: 'O', category: 'letter', difficulty: 2, emoji: '⭕',
    description: 'ASL letter O - All fingertips touching thumb forming circle',
    instruction: '所有指尖与大拇指接触，形成圆形。' },
  { id: 's', sign: 'S', chinese: 'S', category: 'letter', difficulty: 1, emoji: '✊',
    description: 'ASL letter S - Fist with thumb over curled fingers',
    instruction: '握紧拳头，大拇指压在弯曲的手指上方。' },
  { id: 'u', sign: 'U', chinese: 'U', category: 'letter', difficulty: 1, emoji: '✌️',
    description: 'ASL letter U - Index and middle up together (no spread)',
    instruction: '食指和中指并拢向上伸直，其余手指握拳。' },
  { id: 'v', sign: 'V', chinese: 'V', category: 'letter', difficulty: 1, emoji: '✌️',
    description: 'ASL letter V - Peace sign (index and middle spread)',
    instruction: '食指和中指分开伸直形成V字，其余握拳。' },
  { id: 'w', sign: 'W', chinese: 'W', category: 'letter', difficulty: 1, emoji: '🤟',
    description: 'ASL letter W - Three fingers (index, middle, ring) up and spread',
    instruction: '食指、中指、无名指伸直分开，大拇指和小拇指握拢。' },
  { id: 'y', sign: 'Y', chinese: 'Y', category: 'letter', difficulty: 1, emoji: '🤙',
    description: 'ASL letter Y - Thumb and pinky extended (hang loose)',
    instruction: '大拇指和小拇指伸出，其余三指弯曲握拢。' },

  // Numbers
  { id: 'n0', sign: '0', chinese: '零', category: 'number', difficulty: 1, emoji: '0️⃣',
    description: 'Number 0 - All fingertips touching thumb',
    instruction: '所有指尖和大拇指尖接触，形成"O"形状。' },
  { id: 'n1', sign: '1', chinese: '一', category: 'number', difficulty: 1, emoji: '1️⃣',
    description: 'Number 1 - Index finger pointing up',
    instruction: '食指向上伸直，其余手指和大拇指握拳。' },
  { id: 'n2', sign: '2', chinese: '二', category: 'number', difficulty: 1, emoji: '2️⃣',
    description: 'Number 2 - Index and middle fingers up, spread',
    instruction: '食指和中指伸直分开，其余握拳。' },
  { id: 'n3', sign: '3', chinese: '三', category: 'number', difficulty: 1, emoji: '3️⃣',
    description: 'Number 3 - Thumb, index, and middle up',
    instruction: '大拇指、食指、中指伸出，无名指和小拇指弯曲。' },
  { id: 'n4', sign: '4', chinese: '四', category: 'number', difficulty: 1, emoji: '4️⃣',
    description: 'Number 4 - Four fingers up, thumb curled',
    instruction: '四指伸直展开，大拇指弯曲贴向掌心。' },
  { id: 'n5', sign: '5', chinese: '五', category: 'number', difficulty: 1, emoji: '5️⃣',
    description: 'Number 5 - All five fingers spread open',
    instruction: '五指完全展开张大，手掌朝前。' },

  // Phrases
  { id: 'thumbsup', sign: 'Thumbs Up', chinese: '棒/好', category: 'phrase', difficulty: 1, emoji: '👍',
    description: 'Thumbs up - Universal sign of approval',
    instruction: '握拳，大拇指向上竖起，表示"好"、"棒"。' },
  { id: 'ok', sign: 'OK', chinese: '好的', category: 'phrase', difficulty: 1, emoji: '👌',
    description: 'OK sign - Thumb and index form circle',
    instruction: '大拇指和食指形成圆环，其余三指自然伸展。' },
  { id: 'peace', sign: 'Peace', chinese: '和平/耶', category: 'phrase', difficulty: 1, emoji: '✌️',
    description: 'Peace sign - V with two fingers',
    instruction: '食指和中指分开伸直形成V字，表示和平或胜利。' },
  { id: 'rock', sign: 'Rock', chinese: '摇滚', category: 'phrase', difficulty: 1, emoji: '🤘',
    description: 'Rock sign - Index and pinky extended',
    instruction: '食指和小拇指伸出，中指和无名指弯曲，大拇指可选。' },
  { id: 'love', sign: 'Love', chinese: '爱你', category: 'phrase', difficulty: 1, emoji: '🤟',
    description: 'I Love You - ASL combination of I, L, Y',
    instruction: '大拇指、食指和小拇指同时伸出，中指和无名指弯曲。' },
  { id: 'openpalm', sign: 'Open Palm', chinese: '停/你好', category: 'phrase', difficulty: 1, emoji: '🖐',
    description: 'Open palm - Stop or Hello gesture',
    instruction: '五指完全展开，手掌面向对方，表示"停"或打招呼。' },
  { id: 'fist', sign: 'Fist', chinese: '握拳/加油', category: 'phrase', difficulty: 1, emoji: '✊',
    description: 'Fist - Power or solidarity',
    instruction: '五指紧握成拳，表示力量、团结或加油。' },
  { id: 'point', sign: 'Point', chinese: '指向', category: 'phrase', difficulty: 1, emoji: '👆',
    description: 'Pointing - Index finger pointing',
    instruction: '食指伸直指向前方，其余手指弯曲握拢。' },
  { id: 'callme', sign: 'Call Me', chinese: '打电话', category: 'phrase', difficulty: 1, emoji: '🤙',
    description: 'Call me - Thumb and pinky extended by ear',
    instruction: '大拇指和小拇指伸出放在耳边，模拟打电话动作。' },
];

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    title: 'Basic Gestures',
    titleCn: '基础手势入门',
    description: '学习最常用的日常手势：竖大拇指、OK、和平、摇滚',
    difficulty: 1,
    signs: ['Thumbs Up', 'OK', 'Peace', 'Fist'],
  },
  {
    id: 'lesson-2',
    title: 'Numbers 1-5',
    titleCn: '数字 1-5',
    description: '学习用手语表达数字1到5',
    difficulty: 1,
    signs: ['1', '2', '3', '4', '5'],
  },
  {
    id: 'lesson-3',
    title: 'Common Expressions',
    titleCn: '常用表达',
    description: '学习"我爱你"、"打电话"、"摇滚"等表达手势',
    difficulty: 1,
    signs: ['Love', 'Call Me', 'Rock', 'Point'],
  },
  {
    id: 'lesson-4',
    title: 'ASL Alphabet - Easy',
    titleCn: 'ASL字母 - 简单组',
    description: '学习较简单的ASL字母：A、B、D、I、L',
    difficulty: 1,
    signs: ['A', 'B', 'D', 'I', 'L'],
  },
  {
    id: 'lesson-5',
    title: 'ASL Alphabet - Medium',
    titleCn: 'ASL字母 - 进阶组',
    description: '学习难度适中的ASL字母：V、W、Y、U、S',
    difficulty: 2,
    signs: ['V', 'W', 'Y', 'U', 'S'],
  },
  {
    id: 'lesson-6',
    title: 'ASL Alphabet - Advanced',
    titleCn: 'ASL字母 - 高级组',
    description: '学习较复杂的ASL字母：C、F、K、O',
    difficulty: 3,
    signs: ['C', 'F', 'K', 'O'],
  },
  {
    id: 'lesson-7',
    title: 'Full Challenge',
    titleCn: '综合挑战',
    description: '随机测试所有已学手语，看看你能认出多少！',
    difficulty: 3,
    signs: ['A', 'B', 'D', 'F', 'I', 'L', 'V', 'W', 'Y', '1', '2', '3', '5', 'Love', 'OK', 'Thumbs Up'],
  },
];

export function getSignEntry(sign: string): SignEntry | undefined {
  return SIGN_DICTIONARY.find(e => e.sign === sign);
}

export function getSignsByCategory(category: string): SignEntry[] {
  return SIGN_DICTIONARY.filter(e => e.category === category);
}
