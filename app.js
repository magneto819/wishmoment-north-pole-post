import { countCharacters, makeCardMessage, makeGreeting, validateGreeting } from './greeting.js?v=3';
import { drawPostcard } from './postcard.js?v=3';

const $ = (id) => document.getElementById(id);
const form = $('letter-form');
const result = $('result');
const editor = $('letter-text');
const cardEditor = $('card-message');
const dialog = $('sample-dialog');
const controls = { name: $('child'), story: $('story'), adult: $('adult') };
const zh = {
  skip: '跳到明信片制作区', nav: '主导航', navWrite: '做张明信片', navFaq: '常见问题', language: '语言',
  edition: '北极邮局 · 圣诞明信片', hero1: '这个圣诞，', hero2: '寄你一张明信片。',
  intro: '和伴侣一起躲过的一场雨，老朋友掰给你的半块巧克力。把那个瞬间印在圣诞插画旁，存成图片，发给你想到的人。',
  write: '制作我的明信片', sample: '看明信片示例', cap: '圣诞老人的书桌', scene: '雪林旁的北极小屋里，圣诞老人手捧一封信。',
  stationery: '北极写信台', writeTitle: '把回忆印上去。', writeDesc: '选好收件人，写下一件你记得的小事。你可以在预览里修改祝福，然后把印有称呼和祝福的整张明信片下载为 PNG。',
  private: '填写的内容只保留在当前浏览器标签页。', postOffice: '北极邮政 · 圣诞明信片', details: '明信片资料',
  relationship: '这张卡片送给谁？', sampleRelationship: '选择示例收件人', relChild: '孩子', relPartner: '伴侣', relFriend: '朋友', relFamily: '家人', relOther: '其他人',
  name: '你怎么称呼对方？', story: '你还记得的一个瞬间',
  hint: '10–300 个字。请略去全名、住址等私人信息。', focus: '想送给对方的祝愿', optional: '（选填）',
  courage: '勇气', kindness: '善意', curiosity: '好奇心', adult: '我是成年人，并有权使用这些资料。', preview: '生成明信片',
  cardMessage: '卡片上的祝福（可编辑）', downloadCard: '下载明信片 PNG', shareCard: '分享图片', downloadSample: '下载示例 PNG',
  longLetter: '查看或保存完整长信', editLabel: '长信正文（可编辑）', download: '保存长信 TXT', back: '返回修改资料',
  questions: '关于明信片', q1: '生成后怎么发给对方？', a1: '点击「下载明信片 PNG」，就能把保存的图片发到聊天或邮件。支持文件分享的浏览器还会显示「分享图片」。需要更长的祝福时，可以展开完整长信并保存文字。',
  q2: '填写的资料会保存在哪里？', a2: '称呼、故事和卡片在当前浏览器里处理。刷新或关闭页面会清空草稿。你下载的图片或长信会保存在设备上。',
  q3: '可以制作英文明信片吗？', a3: '可以。点击顶部的 EN 或 中文即可切换。卡片上的节日问候会相应切换，你填写的称呼和故事保留原文。',
  foot: 'WishMoment 圣诞明信片', close: '关闭示例', sampleTag: '虚构故事 · 示例明信片'
};

const messages = {
  en: { title: document.title, description: document.querySelector('meta[name="description"]').content,
    result: 'Your Christmas postcard', adultError: 'Please confirm you’re an adult with permission to use these details.',
    saved: 'Your text file is ready to save.', filename: 'Christmas-letter.txt', imageFile: 'Christmas-postcard.png',
    preparing: 'Preparing your postcard…', limit: 'Enter a message of 1–500 characters.', layoutError: 'Try a shorter message or fewer line breaks to fit the postcard.',
    imageError: 'The image could not be prepared. Select download to try again.', downloaded: 'Your PNG is ready to save and send.', shareError: 'Download the PNG to share it from your device.' },
  zh: { title: '北极邮局 · 你的圣诞明信片', description: '把送给伴侣、朋友、家人或孩子的祝福印成中英文圣诞明信片，免费下载 PNG 图片。',
    result: '你的圣诞明信片', adultError: '请先确认你是成年人，并有权使用这些资料。', saved: '长信文本已准备好下载。', filename: '圣诞来信.txt', imageFile: '圣诞明信片.png',
    preparing: '正在制作明信片…', limit: '请输入 1 到 500 个字的祝福语。', layoutError: '请缩短祝福语或减少换行，让文字能完整印在卡片上。',
    imageError: '图片未能生成。点击下载按钮可重试。', downloaded: 'PNG 图片已准备好，可以保存后发送。', shareError: '请下载 PNG，再从设备分享图片。' }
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
const personalCard = { canvas: $('card-canvas'), save: $('download-card'), note: $('card-note'), revision: 0 };
const sampleCard = { canvas: $('sample-card'), save: $('download-sample'), note: $('sample-status'), revision: 0 };
let illustration;
form.reset();
editor.value = '';
cardEditor.value = '';

function getIllustration() {
  if (!illustration) {
    illustration = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Image unavailable'));
      image.src = new URL('./assets/north-pole.webp', import.meta.url).href;
    }).catch(error => {
      illustration = undefined;
      throw error;
    });
  }
  return illustration;
}

async function paint(view, name, message) {
  const revision = ++view.revision;
  const isPersonal = view === personalCard;
  const copy = messages[language];
  view.blob = null;
  view.save.disabled = true;
  if (isPersonal) {
    $('share-card').hidden = true;
    $('result-status').textContent = '';
  }
  const length = countCharacters(message);
  const valid = Boolean(message.trim()) && length <= 500;
  if (isPersonal) cardEditor.setAttribute('aria-invalid', String(!valid));
  if (!valid) {
    view.canvas.hidden = true;
    view.note.textContent = copy.limit;
    return;
  }
  view.note.textContent = copy.preparing;
  try {
    const image = await getIllustration();
    if (revision !== view.revision) return;
    drawPostcard(view.canvas, image, { name, message, language });
    view.canvas.hidden = false;
    view.canvas.setAttribute('aria-label', (language === 'zh' ? '圣诞明信片：' : 'Christmas postcard: ') + name + '\n' + message);
    const blob = await new Promise(resolve => view.canvas.toBlob(resolve, 'image/png'));
    if (revision !== view.revision) return;
    if (!blob) throw new Error('PNG encoding failed');
    view.blob = blob;
    view.save.disabled = false;
    view.note.textContent = isPersonal ? length + ' / 500' : '';
    if (isPersonal && typeof File === 'function' && navigator.share && navigator.canShare) {
      const files = [new File([blob], copy.imageFile, { type: 'image/png' })];
      try { $('share-card').hidden = !navigator.canShare({ files }); } catch { /* Download stays available. */ }
    }
  } catch (error) {
    if (revision !== view.revision) return;
    view.canvas.hidden = true;
    const layoutError = error instanceof RangeError;
    view.note.textContent = layoutError ? copy.layoutError : copy.imageError;
    view.save.disabled = layoutError;
  }
}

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
  $('sample-title').textContent = language === 'zh' ? '送给' + example.name + '的明信片' : 'A postcard for ' + example.name;
  const message = makeCardMessage({ ...example, relationship }, language);
  $('sample-text').textContent = message;
  if (dialog.open) return paint(sampleCard, example.name, message);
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
  const draft = details();
  editor.value = drafts[language]?.letter ?? makeGreeting(draft, language);
  cardEditor.value = drafts[language]?.card ?? makeCardMessage(draft, language);
  $('download').disabled = !editor.value.trim();
  paint(personalCard, draft.name, cardEditor.value);
}

function saveDraft() {
  drafts[language] = { letter: editor.value, card: cardEditor.value };
}

function switchLanguage(next) {
  if (language === next) return;
  if (!result.hidden && language) saveDraft();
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
  form.hidden = true;
  result.hidden = false;
  $('long-letter').open = false;
  renderEditor();
  $('form-title').textContent = messages[language].result;
  $('result-status').textContent = '';
  $('form-title').tabIndex = -1;
  $('form-title').focus();
});

cardEditor.addEventListener('input', () => paint(personalCard, details().name, cardEditor.value));
editor.addEventListener('input', () => {
  $('download').disabled = !editor.value.trim();
  $('result-status').textContent = '';
});
function showForm() {
  saveDraft();
  personalCard.revision++;
  personalCard.blob = null;
  result.hidden = true;
  form.hidden = false;
  $('form-title').textContent = language === 'zh' ? zh.details : englishHeading;
}
$('edit-details').addEventListener('click', () => {
  showForm();
  $('relationship').focus();
});
function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

$('download').addEventListener('click', () => {
  if (!editor.value.trim()) return;
  saveFile(new Blob(['\uFEFF', editor.value], { type: 'text/plain;charset=utf-8' }), messages[language].filename);
  $('result-status').textContent = messages[language].saved;
});

for (const view of [personalCard, sampleCard]) {
  view.save.addEventListener('click', async () => {
    if (!view.blob) {
      if (view === personalCard) await paint(view, details().name, cardEditor.value);
      else await updateSample();
    }
    if (!view.blob) return;
    saveFile(view.blob, messages[language].imageFile);
    (view === personalCard ? $('result-status') : view.note).textContent = messages[language].downloaded;
  });
}

$('share-card').addEventListener('click', async () => {
  if (!personalCard.blob) return;
  const file = new File([personalCard.blob], messages[language].imageFile, { type: 'image/png' });
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') $('result-status').textContent = messages[language].shareError;
  }
});

$('open-sample').addEventListener('click', () => {
  $('sample-relationship').value = $('relationship').value;
  dialog.showModal();
  updateSample();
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
