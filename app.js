import { makeGreeting, validateGreeting } from './greeting.js';

const $ = (id) => document.getElementById(id);
const form = $('letter-form');
const result = $('result');
const editor = $('letter-text');
const dialog = $('sample-dialog');
const controls = { name: $('child'), story: $('story'), adult: $('adult') };
const zh = {
  skip: '跳到写信区', nav: '主导航', navWrite: '写封信', navFaq: '常见问题', language: '语言',
  edition: '圣诞祝福 · 台词体验', hero1: '今年的圣诞，', hero2: '有一封你的信。',
  intro: '第一次摇摇晃晃地骑车，或是悄悄帮了朋友一个忙。把孩子今年的一件小事，写进圣诞老人寄来的信里。',
  write: '写一封专属来信', sample: '读一封示例来信', cap: '圣诞老人的书桌', scene: '雪林旁的北极小屋里，圣诞老人手捧一封信。',
  stationery: '北极写信台', writeTitle: '从一件小事写起。', writeDesc: '写下一件你想让孩子知道、你一直记得的小事。预览后还可以逐字修改，再把这封信保存下来。',
  private: '填写的内容只保留在当前浏览器标签页。', postOffice: '北极邮政 · 圣诞来信', details: '来信资料',
  name: '孩子的昵称', namePh: '例如：小满', story: '今年值得表扬的一件小事', storyPh: '例如：小满看见朋友的鞋带松了，蹲下来教他打了一个蝴蝶结。',
  hint: '10–300 个字。请略去全名、住址和学校名称。', focus: '想送给孩子的祝愿', optional: '（选填）',
  courage: '勇气', kindness: '善意', curiosity: '好奇心', adult: '我是成年人，并有权使用这些资料。', preview: '预览专属来信',
  editLabel: '可以直接修改以下台词', download: '保存信件（.txt）', back: '返回修改资料',
  questions: '家长常见问题', q1: '体验版可以制作什么？', a1: '你可以免费生成、编辑并保存一封圣诞祝福台词。体验版在浏览器内使用本地模板，目前仅开放文字体验，暂不收款或制作视频。',
  q2: '孩子的资料会保存在哪里？', a2: '昵称、故事和信件都保留在当前标签页内。刷新或关闭页面会清空这些内容。点击保存后，文本文件会下载到你的设备。',
  q3: '可以写英文信吗？', a3: '可以。点击页面顶部的 EN 或 中文，就能切换界面和圣诞老人的来信语言。你填写的昵称和故事会保留原文。',
  foot: 'WishMoment 圣诞祝福台词体验', close: '关闭示例', sampleTag: '虚构故事 · 示例来信', sampleTitle: '一封写给小满的信'
};

const messages = {
  en: { title: 'North Pole Post · A letter from Santa', description: document.querySelector('meta[name="description"]').content,
    result: 'Your Christmas letter', adultError: 'Please confirm you’re an adult with permission to use these details.',
    saved: 'Your text file is ready to save.', filename: 'Christmas-letter.txt' },
  zh: { title: '北极邮局 · 圣诞老人的来信', description: '免费制作一封中英文个性化圣诞祝福台词，在浏览器中预览、编辑和保存。',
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
  en: { name: 'Robin', story: 'Robin spent all afternoon helping a friend learn to tie their shoes.', focus: 'kindness' },
  zh: { name: '小满', story: '小满看见朋友的鞋带松了，蹲下来教他打了一个蝴蝶结。', focus: 'kindness' }
};

let language;
let focus = '';
let validated = false;
let previousDetails = '';
let drafts = {};
form.reset();
editor.value = '';

function details() {
  return { name: controls.name.value.trim(), story: controls.story.value.trim(), focus };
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
    const value = language === 'zh' ? zh[key] : en;
    if (target === 'textContent') node.textContent = value;
    else node.setAttribute(target, value);
  }
  for (const id of ['en', 'zh']) $(id).setAttribute('aria-pressed', String(language === id));
  $('result-status').textContent = '';
  $('sample-text').textContent = makeGreeting(samples[language], language);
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
$('edit-details').addEventListener('click', () => {
  drafts[language] = editor.value;
  result.hidden = true;
  form.hidden = false;
  $('form-title').textContent = language === 'zh' ? zh.details : englishHeading;
  controls.name.focus();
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

$('open-sample').addEventListener('click', () => dialog.showModal());
$('close-sample').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
$('sample-write').addEventListener('click', () => {
  dialog.close();
  $('write').scrollIntoView();
  (result.hidden ? controls.name : editor).focus({ preventScroll: true });
});
