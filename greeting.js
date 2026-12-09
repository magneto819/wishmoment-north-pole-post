const messages = {
  zh: {
    name: '请填写昵称，最多 40 个字。',
    story: '请用 10 到 300 个字写下一件值得表扬的小事。',
    focus: '请从现有选项里选择一种祝福。',
    wishes: {
      courage: '下一次你想尝试一件有点难的事时，记得可以先迈很小的一步。我会为那一小步鼓掌。',
      kindness: '愿你一直能发现身边的小小善意，也记得给自己留一份温柔。',
      curiosity: '愿你总有时间追着一句“为什么”走一走，也许下一个有趣的发现就在拐角。',
      '': '愿你在新的一年里，有想尝试的事，有人听你讲故事，也有好好玩耍的时间。'
    }
  },
  en: {
    name: 'Please enter a nickname of up to 40 characters.',
    story: 'Tell us about one moment in 10 to 300 characters.',
    focus: 'Choose one of the wishes listed.',
    wishes: {
      courage: 'The next time something feels a little tricky, you can start with one small step. I’ll be cheering for that step.',
      kindness: 'I hope you keep finding little ways to be kind, and remember to save a little kindness for yourself, too.',
      curiosity: 'I hope you always have time to follow a good “why?” You never know what you might discover around the corner.',
      '': 'I hope the year ahead brings you something new to try, someone to tell your stories to, and plenty of time to play.'
    }
  }
};

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function lengthOf(text) {
  return segmenter ? Array.from(segmenter.segment(text)).length : Array.from(text).length;
}

function trimmed(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateGreeting({ name, story, focus = '' }, lang) {
  const copy = messages[lang === 'zh' ? 'zh' : 'en'];
  const errors = {};
  const nickname = trimmed(name);
  const moment = trimmed(story);
  const storyLength = lengthOf(moment);

  if (!nickname || lengthOf(nickname) > 40 || /[\u0000-\u001f\u007f-\u009f]/u.test(nickname)) {
    errors.name = copy.name;
  }
  if (storyLength < 10 || storyLength > 300 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(moment)) {
    errors.story = copy.story;
  }
  if (!Object.prototype.hasOwnProperty.call(copy.wishes, focus)) {
    errors.focus = copy.focus;
  }
  return errors;
}

export function makeGreeting({ name, story, focus = '' }, lang) {
  const nickname = trimmed(name);
  const moment = trimmed(story);
  const wishes = messages[lang === 'zh' ? 'zh' : 'en'].wishes;
  const wish = Object.prototype.hasOwnProperty.call(wishes, focus) ? wishes[focus] : wishes[''];

  if (lang === 'zh') {
    return [
      `亲爱的${nickname}，`,
      '圣诞快乐！我是圣诞老人。今天在北极的小屋里，我读到了一张写着你名字的便笺。我想把上面的一句话念给你听。',
      `“${moment}”`,
      '读到这儿，我停下来笑了笑。原来这个小小的时刻，一直有人记在心里。现在，我也把它记在心里了。',
      wish,
      '从飘雪的北极给你一个大大的拥抱！\n圣诞老人'
    ].join('\n\n');
  }
  return [
    `Dear ${nickname},`,
    'Merry Christmas! It’s Santa here. A note with your name on it found its way to my little workshop at the North Pole. May I read you a line?',
    `“${moment}”`,
    'I paused there and smiled. Someone remembered that moment and thought enough of it to write it down. Now I get to remember it, too.',
    wish,
    'With a big hug from the snowy North Pole,\nSanta'
  ].join('\n\n');
}
