import { makeGreeting, validateGreeting } from './greeting.js?v=2';

const $ = (id) => document.getElementById(id);
const form = $('letter-form');
const result = $('result');
const editor = $('letter-text');
const dialog = $('sample-dialog');
const controls = { name: $('child'), story: $('story'), adult: $('adult') };
const zh = {
  skip: '跳到写信区', nav: '主导航', navWrite: '写封信', navFaq: '常见问题', language: '语言',
  edition: '圣诞祝福 · 台词体验', hero1: '今年的圣诞，', hero2: '有一封你的信。',
  intro: '和伴侣一起躲过的一场雨，老朋友掰给你的半块巧克力，孩子第一次骑到巷口的背影。把只属于你们的故事写进一封圣诞信。',
  write: '写一封专属来信', sample: '读一封示例来信', cap: '圣诞老人的书桌', scene: '雪林旁的北极小屋里，圣诞老人手捧一封信。',
  stationery: '北极写信台', writeTitle: '从一件小事写起。', writeDesc: '选一个你想写信的人，记下今年的一个瞬间。给伴侣、朋友或家人，用你自己的口吻；写给孩子，则由圣诞老人来讲。你可以在预览里改每一句话。',
  private: '填写的内容只保留在当前浏览器标签页。', postOffice: '北极邮政 · 圣诞来信', details: '来信资料',
  relationship: '这封信写给谁？', sampleRelationship: '选择示例收件人', relChild: '孩子', relPartner: '伴侣', relFriend: '朋友', relFamily: '家人', relOther: '其他人',
  name: '你怎么称呼对方？', story: '你还记得的一个瞬间',
  hint: '10–300 个字。请略去全名、住址等私人信息。', focus: '想送给对方的祝愿', optional: '（选填）',
  courage: '勇气', kindness: '善意', curiosity: '好奇心', adult: '我是成年人，并有权使用这些资料。', preview: '预览专属来信',
  editLabel: '可以直接修改以下台词', download: '保存信件（.txt）', back: '返回修改资料',
  questions: '关于写信', q1: '体验版可以制作什么？', a1: '你可以免费写一封给伴侣、朋友、家人、孩子或其他人的圣诞祝福信。体验版使用浏览器里的模板，支持预览、编辑和下载文字，暂不收款或制作视频。',
  q2: '填写的资料会保存在哪里？', a2: '称呼、故事和信件都保留在当前标签页内。刷新或关闭页面会清空这些内容。点击保存后，文本文件会下载到你的设备。',
  q3: '可以写英文信吗？', a3: '可以。点击页面顶部的 EN 或 中文，就能切换界面和信件语言。你填写的称呼和故事会保留原文。',
  foot: 'WishMoment 圣诞祝福台词体验', close: '关闭示例', sampleTag: '虚构故事 · 示例来信'
};

const messages = {
  en: { title: document.title, description: document.querySelector('meta[name="description"]').content,
    result: 'Your Christmas letter', adultError: 'Please confirm you’re an adult with permission to use these details.',
    saved: 'Your text file is ready to save.', filename: 'Christmas-letter.txt' },
  zh: { title: '北极邮局 · 写给你的圣诞信', description: '写一封给伴侣、朋友、家人或孩子的中英文圣诞信。把你们的回忆写进祝福，在浏览器里预览、编辑和保存。',
    result: '你的圣诞来信', adultError: '请先确认你是成年人，并有权使用这些资料。', saved: '信件文本已准备好下载。', filename: '圣诞来信.txt' }
};

const localized = [];
for (const [attr, target] of [['data-t', 'textContent'], ['data-label', 'aria-label'], ['data-ph', 'placeholder'], ['data-alt', 'alt']]) {
  for (const node of document.querySelectorAll('[' + attr + ']')) {
    localized.push({ node, key: node.getAttribute(attr), target,
      en: target === 'textContent' ? node.textContent : node.getAttribute(target) });
  }
}
const englishHeading = $('form-title').textContent;
const samples = {
  en: {
    partner: { name: 'Jamie', prompt: 'A moment that felt like the two of you', story: 'We got caught in the rain and shared one warm cinnamon roll under the bakery awning.' },
    friend: { name: 'Robin', prompt: 'A memory you still talk about', story: 'While we waited for the last train, you broke your last square of chocolate in two.' },
    child: { name: 'Pip', prompt: 'One moment to celebrate', story: 'Pip sat down beside a friend and showed them how to tie their shoes.' },
    family: { name: 'Gran', prompt: 'A family moment you want to keep', story: 'You wrote your dumpling recipe on the back of an envelope so I could make it at home.' },
    other: { name: 'Alex', prompt: 'Something you would like to thank them for or remember', story: 'On my first day in the workshop, you saved me a seat by the window.' }
  },
  zh: {
    partner: { name: '阿远', prompt: '哪一刻让你觉得，这就是你们俩？', story: '那次散步碰上大雨，我们挤在屋檐下，分吃了一个还热着的烤红薯。' },
    friend: { name: '小禾', prompt: '你们至今还会提起哪件事？', story: '那天在站台等末班车，你掰开最后一块巧克力，分了我一半。' },
    child: { name: '小满', prompt: '今年值得表扬的一件小事', story: '小满看见朋友的鞋带松了，蹲下来教他打了一个蝴蝶结。' },
    family: { name: '外婆', prompt: '哪个家里的小瞬间，你想一直记着？', story: '我出门前，你在旧信封背面写下饺子馅的配方，还特意圈出了姜末的分量。' },
    other: { name: '陈老师', prompt: '哪件事让你想向对方道谢，或送上一句祝福？', story: '我第一次来上陶艺课时，您帮我留了靠窗的位置，让我慢慢试。' }
  }
};

let language;
let focus = '';
let validated = false;
let previousDetails = '';
let drafts = {};
form.reset();
editor.value = '';

function details() {
  return { name: controls.name.value.trim(), story: controls.story.value.trim(), relationship: $('relationship').value, focus };
}

function updatePrompts() {
  const relationship = $('relationship').value;
  const example = samples[language][relationship];
  const isChinese = language === 'zh';
  $('name-label').textContent = relationship === 'child'
    ? (isChinese ? '孩子的昵称' : 'Child’s nickname')
    : (isChinese ? zh.name : 'What do you call them?');
  controls.name.placeholder = (isChinese ? '例如：' : 'e.g. ') + example.name;
  $('story-label').textContent = example.prompt;
  controls.story.placeholder = example.story;
}

function updateSample() {
  const relationship = $('sample-relationship').value;
  const example = samples[language][relationship];
  $('sample-title').textContent = language === 'zh' ? '一封写给' + example.name + '的信' : 'A letter for ' + example.name;
  $('sample-text').textContent = makeGreeting({ ...example, relationship }, language);
}

function showErrors() {
  const errors = validateGreeting(details(), language);
  if (!controls.adult.checked) errors.adult = messages[language].adultError;
  for (const [key, input] of Object.entries(controls)) {
    const error = $(key + '-error');
    error.textContent = errors[key] || '';
    error.hidden = !errors[key];
    input.setAttribute('aria-invalid', String(Boolean(errors[key])));
  }
  return errors;
}

function renderEditor() {
  editor.value = drafts[language] ?? makeGreeting(details(), language);
  $('download').disabled = !editor.value.trim();
}

function switchLanguage(next) {
  if (language === next) return;
  if (!result.hidden && language) drafts[language] = editor.value;
  language = next;
  const copy = messages[language];
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en-US';
  document.title = copy.title;
  document.querySelector('meta[name="description"]').content = copy.description;
  for (const { node, key, target, en } of localized) {
    const value = language === 'zh' ? (zh[key] ?? en) : en;
    if (target === 'textContent') node.textContent = value;
    else node.setAttribute(target, value);
  }
  for (const id of ['en', 'zh']) $(id).setAttribute('aria-pressed', String(language === id));
  $('result-status').textContent = '';
  updatePrompts();
  updateSample();
  if (!result.hidden) {
    $('form-title').textContent = copy.result;
    renderEditor();
  }
  if (validated) showErrors();
}

const langParam = new URLSearchParams(location.search).get('lang');
switchLanguage(['zh', 'en'].includes(langParam) ? langParam : (/^zh/i.test(navigator.language) ? 'zh' : 'en'));
for (const id of ['en', 'zh']) {
  $(id).addEventListener('click', () => {
    switchLanguage(id);
    const url = new URL(location.href);
    url.searchParams.set('lang', id);
    history.replaceState(null, '', url);
  });
}

$('relationship').addEventListener('change', updatePrompts);
$('sample-relationship').addEventListener('change', updateSample);

for (const chip of document.querySelectorAll('[data-focus]')) {
  chip.addEventListener('click', () => {
    focus = focus === chip.dataset.focus ? '' : chip.dataset.focus;
    for (const item of document.querySelectorAll('[data-focus]')) item.setAttribute('aria-pressed', String(item.dataset.focus === focus));
  });
}

form.addEventListener('input', () => { if (validated) showErrors(); });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  validated = true;
  const errors = showErrors();
  const first = Object.keys(errors)[0];
  if (first) { controls[first]?.focus(); return; }
  const current = JSON.stringify(details());
  if (current !== previousDetails) drafts = {};
  previousDetails = current;
  renderEditor();
  form.hidden = true;
  result.hidden = false;
  $('form-title').textContent = messages[language].result;
  $('result-status').textContent = '';
  editor.focus();
});

editor.addEventListener('input', () => {
  drafts[language] = editor.value;
  $('download').disabled = !editor.value.trim();
  $('result-status').textContent = '';
});
function showForm() {
  drafts[language] = editor.value;
  result.hidden = true;
  form.hidden = false;
  $('form-title').textContent = language === 'zh' ? zh.details : englishHeading;
}
$('edit-details').addEventListener('click', () => {
  showForm();
  $('relationship').focus();
});
$('download').addEventListener('click', () => {
  if (!editor.value.trim()) return;
  const url = URL.createObjectURL(new Blob(['\uFEFF', editor.value], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = messages[language].filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  $('result-status').textContent = messages[language].saved;
});

$('open-sample').addEventListener('click', () => {
  $('sample-relationship').value = $('relationship').value;
  updateSample();
  dialog.showModal();
});
$('close-sample').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
$('sample-write').addEventListener('click', () => {
  dialog.close();
  if (!result.hidden) showForm();
  $('relationship').value = $('sample-relationship').value;
  updatePrompts();
  $('write').scrollIntoView();
  controls.name.focus({ preventScroll: true });
});
