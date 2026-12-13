const messages = {
  zh: {
    name: '请填写昵称，最多 40 个字。',
    story: '请用 10 到 300 个字写下一件想放进信里的事。',
    focus: '请从现有选项里选择一种祝福。',
    relationship: '请选择你和收信人的关系。',
    santaCardClosing: '从北极寄来一个大大的拥抱！\n圣诞老人',
    letters: {
      partner: {
        opening: '今年写圣诞信，想到你的时候，有一段记忆一下就清楚了。我想把它留在这里。',
        closing: '圣诞快乐。我爱你，也很喜欢和你一起过平常的日子。'
      },
      friend: {
        opening: '刚提笔给你写贺卡，我就想起了这件事。干脆把它也写进来。',
        closing: '有你这样的朋友，真好。圣诞快乐！'
      },
      family: {
        opening: '趁着圣诞，我想给你单独写几句。有件小事，每回想起来，我都觉得值得记下来。',
        closing: '很高兴和你是一家人。祝你圣诞快乐。'
      },
      other: {
        opening: '圣诞将至，我想给您写几句问候。写这封信时，我想到了这样一件事。',
        closing: '祝您圣诞快乐，新年顺意。'
      }
    },
    personalWishes: {
      courage: '愿新的一年里，你有勇气去做那件真正想做的事。',
      kindness: '愿你在忙碌的日子里，也常有人惦记，待你温柔。',
      curiosity: '愿你有空顺着自己的好奇心走一走，遇见几件有意思的新鲜事。',
      '': '愿你在这个假期有几天松快日子，做点自己喜欢的事。'
    },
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
    relationship: 'Choose your relationship to the recipient.',
    santaCardClosing: 'With a big hug from the North Pole,\nSanta',
    letters: {
      partner: {
        opening: 'Of all the things I could put in your Christmas card, I keep coming back to this moment.',
        closing: 'I love you. Sharing the ordinary parts of life with you means a lot to me. Merry Christmas.'
      },
      friend: {
        opening: 'I sat down to write your Christmas card, and this came to mind. It deserves a place in the letter.',
        closing: 'I’m so glad we’re friends. Merry Christmas!'
      },
      family: {
        opening: 'I wanted to write something just for you this Christmas. There’s a moment I’d like to put on paper.',
        closing: 'I’m glad we’re family. Merry Christmas.'
      },
      other: {
        opening: 'As Christmas approaches, I wanted to send you a note. This is what came to mind as I wrote.',
        closing: 'With my best wishes for Christmas and the coming year.'
      }
    },
    personalWishes: {
      courage: 'I hope the year ahead gives you the courage to try something that matters to you.',
      kindness: 'I hope someone makes time for you, even on an ordinary, busy day.',
      curiosity: 'I hope you find time to follow your curiosity and see where it takes you.',
      '': 'I hope the holidays leave you a little time to spend exactly as you please.'
    },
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

export function countCharacters(text) {
  const characters = segmenter ? segmenter.segment(text)
    : text.matchAll(/(?:\p{Regional_Indicator}{2}|[\s\S])(?:[\p{M}\p{Emoji_Modifier}\u{E0020}-\u{E007F}]|\u200D[\s\S])*/gu);
  let count = 0;
  for (const _character of characters) count++;
  return count;
}

function trimmed(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function hasOption(options, value) {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(options, value);
}

export function validateGreeting({ name, story, focus = '', relationship = 'child' }, lang) {
  const copy = messages[lang === 'zh' ? 'zh' : 'en'];
  const errors = {};
  const nickname = trimmed(name);
  const moment = trimmed(story);
  const storyLength = countCharacters(moment);

  if (!nickname || countCharacters(nickname) > 40 || /[\u0000-\u001f\u007f-\u009f]/u.test(nickname)) {
    errors.name = copy.name;
  }
  if (storyLength < 10 || storyLength > 300 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(moment)) {
    errors.story = copy.story;
  }
  if (!hasOption(copy.wishes, focus)) {
    errors.focus = copy.focus;
  }
  if (relationship !== 'child' && !hasOption(copy.letters, relationship)) {
    errors.relationship = copy.relationship;
  }
  return errors;
}

export function makeCardMessage({ story, focus = '', relationship = 'child' }, lang) {
  const copy = messages[lang === 'zh' ? 'zh' : 'en'];
  const personal = hasOption(copy.letters, relationship);
  const closing = personal ? copy.letters[relationship].closing : copy.santaCardClosing;
  const wishes = personal ? copy.personalWishes : copy.wishes;
  let wish = focus && hasOption(wishes, focus) ? wishes[focus] : '';
  if (lang === 'zh' && relationship === 'other') wish = wish.replaceAll('你', '您');
  return [trimmed(story), wish, closing].filter(Boolean).join('\n\n');
}

export function makeGreeting({ name, story, focus = '', relationship = 'child' }, lang) {
  const nickname = trimmed(name);
  const moment = trimmed(story);
  const copy = messages[lang === 'zh' ? 'zh' : 'en'];
  if (hasOption(copy.letters, relationship)) {
    const letter = copy.letters[relationship];
    const wish = hasOption(copy.personalWishes, focus) ? copy.personalWishes[focus] : copy.personalWishes[''];
    let salutation = `Dear ${nickname},`;
    if (lang === 'zh') {
      salutation = relationship === 'partner' ? `亲爱的${nickname}，` : `${nickname}，`;
    }
    const closingWish = lang === 'zh' && relationship === 'other' ? wish.replaceAll('你', '您') : wish;
    return [salutation, letter.opening, moment, closingWish, letter.closing].join('\n\n');
  }
  const wishes = copy.wishes;
  const wish = hasOption(wishes, focus) ? wishes[focus] : wishes[''];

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
