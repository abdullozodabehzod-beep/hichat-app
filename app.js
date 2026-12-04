// 1. Настройки
const firebaseConfig = {
  apiKey: "AIzaSyA_-AuIeIlu0zbb1IIQxPtmi7mkWEGINJk",
  authDomain: "hichat-e3500.firebaseapp.com",
  databaseURL: "https://hichat-e3500-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hichat-e3500",
  storageBucket: "hichat-e3500.firebasestorage.app",
  messagingSenderId: "276879786087",
  appId: "1:276879786087:web:2affc9ce964bdb205754c2",
  measurementId: "G-V84EERRCS6"
};
const CLOUDINARY_CLOUD_NAME = "bgqdatff";
const CLOUDINARY_UPLOAD_PRESET = "hichat_unsigned";

let db = null;
function initFirebase() {
  try {
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    db.settings({ ignoreUndefinedProperties: true });
    return true;
  } catch(e) { return false; }
}

// 2. Языки (i18n)
const I18N = {
  ru: {
    chats:'Чаты', settings:'Настройки', search_placeholder:'Поиск чатов…', no_chats:'Нет чатов', no_chats_hint:'Нажмите + чтобы начать',
    new_group:'Новая группа', new_contact:'Новый контакт', profile:'Профиль', name:'Имя', phone:'Телефон',
    change_photo:'Изменить фото', save:'Сохранить', appearance:'Внешний вид', theme:'Тема', light:'Светлая', dark:'Тёмная',
    language:'Язык', notifications:'Уведомления', notify_hint:'Включите, чтобы получать сообщения, когда сайт свернут.',
    enable_notify:'Включить уведомления', clear_data:'Очистка данных', clear_chats:'Очистить все чаты', clear_cache:'Очистить кэш (выйти)',
    logout:'Выйти из аккаунта', online:'в сети', typing:'печатает...', type_message:'Написать сообщение…', was_online:'был(а)'
  },
  en: {
    chats:'Chats', settings:'Settings', search_placeholder:'Search chats…', no_chats:'No chats', no_chats_hint:'Tap + to start',
    new_group:'New group', new_contact:'New contact', profile:'Profile', name:'Name', phone:'Phone',
    change_photo:'Change photo', save:'Save', appearance:'Appearance', theme:'Theme', light:'Light', dark:'Dark',
    language:'Language', notifications:'Notifications', notify_hint:'Enable to receive messages when site is minimized.',
    enable_notify:'Enable notifications', clear_data:'Clear data', clear_chats:'Clear all chats', clear_cache:'Clear cache (logout)',
    logout:'Logout', online:'online', typing:'typing...', type_message:'Type a message…', was_online:'was online'
  },
  tj: {
    chats:'Чатҳо', settings:'Танзимот', search_placeholder:'Ҷустуҷӯи чатҳо…', no_chats:'Чат нест', no_chats_hint:'+ -ро пахш кунед',
    new_group:'Гурӯҳи нав', new_contact:'Тамосҳои нав', profile:'Профил', name:'Ном', phone:'Телефон',
    change_photo:'Иваз кардани акс', save:'Нигоҳ доштан', appearance:'Намуди зоҳирӣ', theme:'Мавзӯъ', light:'Равшан', dark:'Торик',
    language:'Забон', notifications:'Огоҳиномаҳо', notify_hint:'Барои гирифтани паёмҳо ҳангоми пӯшида будани сайт фаъол кунед.',
    enable_notify:'Фаъол кардани огоҳиномаҳо', clear_data:'Тоза кардани маълумот', clear_chats:'Тоза кардани ҳамаи чатҳо', clear_cache:'Тоза кардани кэш (баромадан)',
    logout:'Баромадан аз аккаунт', online:'дар шабака', typing:'менависад...', type_message:'Паём нависед…', was_online:'дар шабака буд'
  }
};

const state = {
  phone: localStorage.getItem('hichat_phone') || '',
  profile: { name: '', photo: null },
  chats: [], activeChatId: null, 
  language: localStorage.getItem('hichat_lang') || 'ru', 
  theme: localStorage.getItem('hichat_theme') || 'light',
  unsubscribeChats: null, unsubscribeMessages: null, unsubscribeTyping: null, unsubscribeLastSeen: null
};

const $  = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const nowTime = () => { const d = new Date(); return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };
const escapeHtml = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const t = key => (I18N[state.language] && I18N[state.language][key]) || I18N.ru[key] || key;
const COLORS = ['#ef6c6c','#42a5f5','#66bb6a','#ab47bc','#ffa726','#26a69a','#8d6e63','#ec407a','#7e57c2','#5c6bc0'];
const pickColor = s => COLORS[Math.abs([...s].reduce((a,c)=>a+c.charCodeAt(0),0)) % COLORS.length];

function phoneDigits(str){ let d = String(str).replace(/\D/g,''); if(d.startsWith('992')) d = d.slice(3); return d.slice(0,9); }
function formatPhone(str){ const d = phoneDigits(str); let r = '+992'; if(d.length>0) r+=' '+d.slice(0,2); if(d.length>2) r+=' '+d.slice(2,5); if(d.length>5) r+=' '+d.slice(5,7); if(d.length>7) r+=' '+d.slice(7,9); return r; }
function isValidPhone(str){ return phoneDigits(str).length === 9; }

function applyI18n(){
  document.documentElement.lang = state.language;
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $$('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === state.language));
  $$('#themeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.themeVal === state.theme));
  document.documentElement.setAttribute('data-theme', state.theme);
}

function applyTheme(){
  document.documentElement.setAttribute('data-theme', state.theme);
  $$('#themeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.themeVal === state.theme));
}

// 3. Эмодзи
const EMOJIS = {
  '😀': ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🥵','🥶','😵','🤯','🤠','🥳','😎','🤓','🧐','😕','😟','🙁','😮','😯','😲','😳','🥺','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','💀','💩','🤡','👻','👽','🤖'],
  '👍': ['👍','👎','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👋','🤚','🖐️','✋','🖖','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦶','👂','👀','🧠','🫀'],
  '❤️': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','💋','💌','🫶'],
  '🐶': ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🦋','🐌','🐞','🐢','🐍','🐙','🦀','🐠','🐟','🐬','🐳','🦈','🌸','🌻','🌹','🌷','🌴','🌵','🍀','🌈','⭐','🌟','✨','🔥'],
  '🍕': ['🍏','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🥑','🥦','🥕','🌽','🌶️','🥒','🍞','🥐','🥨','🧀','🍳','🥞','🍔','🍟','🍕','🌭','🌮','🍣','🍜','🍝','🍦','🍩','🍪','🎂','🍰','🧁','🍫','🍬','🍭','☕','🍵','🧃','🥤'],
  '💡': ['💡','📱','💻','⌨️','🖥️','📷','🎥','📺','📻','⏰','⌚','📚','✏️','📝','📌','📎','🔑','🔒','🔔','🎁','🎈','🎉','🎊','🏆','⚽','🏀','🎮','🎧','🎵','🎶','🚗','🚕','🚌','✈️','🚀','🏠','🌍','☀️','🌙','⛅','🌧️','❄️','💧','⚡','💯','✅','❌','❗','❓','💤','💬','💰','💎']
};

function buildEmojiPicker(){
  const tabs = $('#emojiTabs'), grid = $('#emojiGrid');
  tabs.innerHTML = ''; grid.innerHTML = '';
  const keys = Object.keys(EMOJIS);
  keys.forEach((key,i) => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = key;
    if(i===0) btn.classList.add('active');
    btn.addEventListener('click', () => {
      [...tabs.children].forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderEmojiGrid(key);
    });
    tabs.appendChild(btn);
  });
  renderEmojiGrid(keys[0]);
}

function renderEmojiGrid(cat){
  const grid = $('#emojiGrid'); grid.innerHTML = '';
  EMOJIS[cat].forEach(e => {
    const b = document.createElement('button'); b.type='button'; b.textContent = e;
    b.addEventListener('click', () => { $('#msgInput').value += e; $('#msgInput').focus(); });
    grid.appendChild(b);
  });
}

// 4. РЕНДЕР ЧАТОВ
function renderChats(filter=''){
  const list = $('#chatList'); const empty = $('#emptyList'); list.innerHTML = '';
  const arr = state.chats.filter(c => c.name.toLowerCase().includes(filter.trim().toLowerCase()));
  if(arr.length === 0){ empty.style.display = 'flex'; return; }
  empty.style.display = 'none';

  arr.forEach(c => {
    const li = document.createElement('li');
    li.className = 'chat-item' + (c.id === state.activeChatId ? ' active' : '');
    const initials = (c.name || '?').trim().charAt(0).toUpperCase();
    
    li.innerHTML = `
      <div class="avatar" style="background:${c.color}">${c.photo ? `<img src="${c.photo}" alt="">` : escapeHtml(initials)}</div>
      <div class="chat-info">
        <div class="row"><span class="name">${escapeHtml(c.name)}</span><span class="time">${c.lastTime || ''}</span></div>
        <div class="row"><span class="preview">${escapeHtml(c.lastMessage || '')}</span></div>
      </div>
      <button class="chat-menu-btn">⋮</button>
    `;
    
    li.addEventListener('click', (e) => {
      if (e.target.closest('.chat-menu-btn')) return;
      openChat(c.id);
    });

    const menuBtn = li.querySelector('.chat-menu-btn');
    const dropdown = document.createElement('div');
    dropdown.className = 'chat-dropdown';
    dropdown.innerHTML = `<button>Удалить</button>`;
    
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      $$('.chat-dropdown').forEach(d => d.classList.remove('open'));
      dropdown.classList.toggle('open');
    });

    dropdown.querySelector('button').addEventListener('click', () => {
      deleteChat(c.id, c.name);
    });

    li.appendChild(dropdown);
    list.appendChild(li);
  });
}

document.addEventListener('click', () => {
  $$('.chat-dropdown').forEach(d => d.classList.remove('open'));
  $('#emojiPicker').classList.remove('open');
});

function renderProfile(){
  const ini = (state.profile.name || '?').trim().charAt(0).toUpperCase();
  const av = $('#profileAvatar');
  av.innerHTML = state.profile.photo ? `<img src="${state.profile.photo}" alt="">` : `<span id="profileInitial">${escapeHtml(ini)}</span>`;
  $('#profileName').value = state.profile.name || '';
  $('#profilePhone').value = state.phone || '';
}

// 5. ЛОГИКА ЧАТА
let typingTimer, mediaRecorder, audioChunks = [];

function openChat(chatId){
  state.activeChatId = chatId;
  const c = state.chats.find(x => x.id === chatId);
  if(!c) return;

  const otherPhone = (c.users || []).find(p => p !== state.phone) || state.phone;
  const initials = (c.name||'?').trim().charAt(0).toUpperCase();
  
  const av = $('#chatAvatar'); av.style.background = c.color;
  av.innerHTML = c.photo ? `<img src="${c.photo}" alt="" style="width:100%;height:100%;object-fit:cover">` : escapeHtml(initials);
  $('#chatName').textContent = c.name;
  $('#chatStatus').textContent = c.type === 'group' ? 'Группа' : t('online');
  
  $('#chatActive').hidden = false;
  renderChats($('#search').value);

  if(state.unsubscribeMessages) state.unsubscribeMessages();
  if(state.unsubscribeTyping) state.unsubscribeTyping();
  if(state.unsubscribeLastSeen) state.unsubscribeLastSeen();
  
  if (!db) return;

  if (c.type !== 'group') {
    state.unsubscribeLastSeen = db.collection('users').doc(otherPhone).onSnapshot(doc => {
      if (doc.exists && doc.data().lastSeen && !$('#chatStatus').classList.contains('typing')) {
        const lastSeenDate = doc.data().lastSeen.toDate();
        const diffMins = Math.floor((new Date() - lastSeenDate) / 60000);
        if (diffMins < 2) $('#chatStatus').textContent = t('online');
        else $('#chatStatus').textContent = `${t('was_online')} в ${lastSeenDate.getHours()}:${String(lastSeenDate.getMinutes()).padStart(2, '0')}`;
      }
    });

    const typingRef = db.collection('chats').doc(chatId).collection('typing').doc(otherPhone);
    state.unsubscribeTyping = typingRef.onSnapshot(doc => {
      if (doc.exists && doc.data().typing) {
        $('#chatStatus').textContent = t('typing');
        $('#chatStatus').classList.add('typing');
      } else {
        $('#chatStatus').textContent = t('online');
        $('#chatStatus').classList.remove('typing');
      }
    });
  }

  const msgRef = db.collection('chats').doc(chatId).collection('messages').orderBy('timestamp', 'asc');
  state.unsubscribeMessages = msgRef.onSnapshot(snapshot => {
    const box = $('#messages'); box.innerHTML = '';
    const unreadRefs = [];

    snapshot.forEach(doc => {
      const m = doc.data();
      const isMe = m.sender === state.phone;
      if (!isMe && !m.read) unreadRefs.push(doc.ref);

      const div = document.createElement('div');
      div.className = 'msg ' + (isMe ? 'out' : 'in');
      
      let content = '';
      if (m.type === 'image') content = `<img src="${m.url}" class="msg-image" onclick="window.open(this.src)">`;
      else if (m.type === 'audio') content = `<audio controls src="${m.url}" class="msg-audio"></audio>`;
      else content = escapeHtml(m.text);

      let ticksHTML = isMe ? (m.read ? ' <span class="ticks read">✓✓</span>' : ' <span class="ticks">✓✓</span>') : '';
      div.innerHTML = `${content}<span class="meta">${m.time}${ticksHTML}</span>`;
      box.appendChild(div);
    });
    
    box.scrollTop = box.scrollHeight;
    if (unreadRefs.length > 0) {
      const batch = db.batch();
      unreadRefs.forEach(ref => batch.update(ref, { read: true }));
      batch.commit();
    }
  });

  if(window.innerWidth <= 820) $('#view-chats').classList.add('show-chat');
}

function sendMessage(payload) {
  if(!state.activeChatId || !db) return;
  const chatRef = db.collection('chats').doc(state.activeChatId);
  const now = nowTime();
  
  chatRef.collection('messages').add({
    sender: state.phone, time: now, read: false,
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    ...payload 
  });

  let previewText = payload.type === 'image' ? '📷 Фото' : (payload.type === 'audio' ? '🎤 Голосовое' : payload.text);
  chatRef.update({ 
    lastMessage: previewText, lastTime: now, lastSender: state.phone,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp() 
  });

  clearTimeout(typingTimer);
  chatRef.collection('typing').doc(state.phone).set({ typing: false });
}

// 6. УДАЛЕНИЕ И АВТОРИЗАЦИЯ
async function deleteChat(chatId, chatName) {
  if (!confirm(`Удалить чат с "${chatName}"?`)) return;
  const chatRef = db.collection('chats').doc(chatId);
  const doc = await chatRef.get();
  if (doc.exists) {
    const data = doc.data();
    const newUsers = (data.users || []).filter(u => u !== state.phone);
    if (newUsers.length === 0) await chatRef.delete();
    else await chatRef.update({ users: newUsers });
  }
  if (state.activeChatId === chatId) {
    state.activeChatId = null;
    $('#chatActive').hidden = true;
    $('#view-chats').classList.remove('show-chat');
  }
}

$('#deleteChatBtn').addEventListener('click', () => {
  const c = state.chats.find(x => x.id === state.activeChatId);
  if (c) deleteChat(c.id, c.name);
});

$('#phoneInput').addEventListener('input', e => {
  e.target.value = formatPhone(e.target.value);
  if (isValidPhone(e.target.value)) {
    $('#pinWrap').style.display = 'block';
    $('#pinHint').style.display = 'block';
  }
});

$('#authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const phone = $('#phoneInput').value;
  const pin = $('#pinInput').value;
  
  if(!isValidPhone(phone)) return alert('Неверный номер');
  if(pin.length !== 4) return alert('PIN-код должен состоять из 4 цифр');
  if (!initFirebase()) return alert("Ошибка Firebase");

  const formattedPhone = formatPhone(phone);
  const userRef = db.collection('users').doc(formattedPhone);
  const doc = await userRef.get();

  if (doc.exists && doc.data().pin) {
    if (doc.data().pin !== pin) return alert('Неверный PIN-код!');
    login(formattedPhone, doc.data());
  } else {
    await userRef.set({ phone: formattedPhone, pin: pin, name: '', photo: null, lastSeen: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
    login(formattedPhone, { name: '', photo: null });
  }
});

function login(phone, profileData) {
  state.phone = phone; state.profile = profileData;
  localStorage.setItem('hichat_phone', phone);
  
  $('#auth').classList.remove('show'); 
  $('#app').classList.add('ready'); 
  
  db.collection('users').doc(phone).onSnapshot(doc => {
    if (doc.exists) state.profile = doc.data();
    renderProfile();
  });

  setInterval(() => {
    if (state.phone && db) db.collection('users').doc(state.phone).set({ lastSeen: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
  }, 30000);

  if (state.unsubscribeChats) state.unsubscribeChats();
  
  state.unsubscribeChats = db.collection('chats')
    .where('users', 'array-contains', phone)
    .orderBy('updatedAt', 'desc')
    .onSnapshot(snapshot => {
      const oldChats = [...state.chats];
      state.chats = [];
      
      snapshot.forEach(doc => {
        const data = doc.data();
        const otherPhone = (data.users || []).find(p => p !== phone);
        
        let chatName = data.name || otherPhone;
        let chatPhoto = data.photo || null;
        if (data.type !== 'group' && otherPhone) {
          chatName = (data.names && data.names[otherPhone]) || otherPhone;
          chatPhoto = (data.photos && data.photos[otherPhone]) || null;
        }

        state.chats.push({
          id: doc.id, name: chatName, photo: chatPhoto,
          type: data.type || 'private', color: pickColor(chatName),
          lastMessage: data.lastMessage || '', lastTime: data.lastTime || '', 
          lastSender: data.lastSender, users: data.users
        });

        const oldChat = oldChats.find(c => c.id === doc.id);
        if (oldChat && oldChat.lastTime !== data.lastTime && data.lastSender !== state.phone) {
          if (Notification.permission === "granted" && document.hidden) {
            new Notification(chatName, {
              body: data.lastMessage || (data.lastMessage === '📷 Фото' ? 'Отправил(а) фото' : 'Новое сообщение'),
              icon: chatPhoto || '/icon-192.png'
            });
          }
        }
      });
      renderChats($('#search').value);
    });
}

// 7. ОСТАЛЬНЫЕ ФУНКЦИИ
function saveProfile(){
  const name = $('#profileName').value.trim();
  if(!name) return alert(t('name'));
  state.profile.name = name;
  if(!db) return;

  db.collection('users').doc(state.phone).set({ name: name, photo: state.profile.photo }, { merge: true }).then(() => {
    db.collection('chats').where('users', 'array-contains', state.phone).get().then(snapshot => {
      snapshot.forEach(doc => {
        const chat = doc.data();
        if (chat.type === 'group') return;
        const names = chat.names || {}; const photos = chat.photos || {};
        names[state.phone] = name; photos[state.phone] = state.profile.photo;
        doc.ref.update({ names, photos });
      });
    });
    alert(t('save'));
  });
}
$('#saveProfileBtn').addEventListener('click', saveProfile);

$('#photoInput').addEventListener('change', async (e) => {
  const file = e.target.files[0]; if(!file) return;
  const loader = document.createElement('div');
  loader.textContent = 'Загрузка...';
  loader.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:10px;border-radius:5px;z-index:9999;';
  document.body.appendChild(loader);

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: formData });
    const data = await response.json();
    if (data.secure_url) { state.profile.photo = data.secure_url; renderProfile(); }
  } catch(err) { alert('Ошибка загрузки'); }
  loader.remove();
});

$('#fabBtn').addEventListener('click', () => $('#fabMenu').classList.toggle('open'));
$$('#fabMenu button').forEach(b => b.addEventListener('click', e => {
  $('#fabMenu').classList.remove('open');
  if (b.dataset.action === 'new-contact') openNewContact();
  if (b.dataset.action === 'new-group') openNewGroup();
}));

function openModal(title, bodyHTML){ $('#modalTitle').textContent = title; $('#modalBody').innerHTML = bodyHTML; $('#modalOverlay').classList.add('open'); }
function closeModal(){ $('#modalOverlay').classList.remove('open'); $('#modalBody').innerHTML = ''; }
$('#modalClose').addEventListener('click', closeModal);
$('#modalOverlay').addEventListener('click', e => { if(e.target.id === 'modalOverlay') closeModal(); });

function openNewContact(){
  openModal(t('new_contact'), `
    <label class="field"><span>${t('phone')}</span><input type="tel" id="ncPhone" placeholder="+992 __ ___ __ __"></label>
    <div class="modal-actions"><button class="btn-secondary" id="ncCancel">Отмена</button><button class="btn-primary" id="ncSave">Продолжить</button></div>
  `);
  const phoneInput = $('#ncPhone');
  phoneInput.addEventListener('input', () => { phoneInput.value = formatPhone(phoneInput.value); });
  $('#ncCancel').addEventListener('click', closeModal);
  $('#ncSave').addEventListener('click', () => {
    const phone = phoneInput.value;
    if(!isValidPhone(phone)) return alert('Неверный номер');
    const formattedPhone = formatPhone(phone);
    if (formattedPhone === state.phone) return alert('Это ваш номер!');

    db.collection('users').doc(formattedPhone).get().then(doc => {
      if (!doc.exists) return alert('Пользователь не найден');
      const contactData = doc.data();
      const chatId = [state.phone, formattedPhone].sort().join('_');
      const chatRef = db.collection('chats').doc(chatId);

      chatRef.get().then(chatDoc => {
        if (!chatDoc.exists) {
          chatRef.set({
            users: [state.phone, formattedPhone], type: 'private',
            names: { [state.phone]: state.profile.name || state.phone, [formattedPhone]: contactData.name || formattedPhone },
            photos: { [state.phone]: state.profile.photo || null, [formattedPhone]: contactData.photo || null },
            lastMessage: 'Чат создан', lastTime: nowTime(), updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
        closeModal();
        setTimeout(() => openChat(chatId), 500);
      });
    });
  });
}

function openNewGroup(){
  openModal(t('new_group'), `
    <label class="field"><span>Название</span><input type="text" id="ngName" placeholder="Семья"></label>
    <p style="margin-bottom:10px; font-size:14px; color:#666;">Номера через запятую:</p>
    <label class="field"><input type="text" id="ngPhones" placeholder="+992..., +992..."></label>
    <div class="modal-actions"><button class="btn-secondary" id="ngCancel">Отмена</button><button class="btn-primary" id="ngCreate">Создать</button></div>
  `);
  $('#ngCancel').addEventListener('click', closeModal);
  $('#ngCreate').addEventListener('click', async () => {
    const name = $('#ngName').value.trim();
    const phonesStr = $('#ngPhones').value;
    if(!name) return alert('Введите название');
    let phones = phonesStr.split(',').map(p => formatPhone(p.trim())).filter(p => isValidPhone(p));
    if (phones.length === 0) return alert('Введите номера');

    const validPhones = [state.phone];
    const names = { [state.phone]: state.profile.name || state.phone };
    const photos = { [state.phone]: state.profile.photo || null };

    for (let p of phones) {
      const doc = await db.collection('users').doc(p).get();
      if (doc.exists) { validPhones.push(p); names[p] = doc.data().name || p; photos[p] = doc.data().photo || null; }
    }
    if (validPhones.length < 2) return alert('Никто не найден');

    const chatId = 'group_' + Date.now();
    await db.collection('chats').doc(chatId).set({
      type: 'group', name: name, users: validPhones, names: names, photos: photos,
      lastMessage: 'Группа создана', lastTime: nowTime(), updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    closeModal();
    setTimeout(() => openChat(chatId), 500);
  });
}

// 8. НАСТРОЙКИ (Слушатели)
$('#enableNotifyBtn').addEventListener('click', () => {
  if (!("Notification" in window)) return alert("Браузер не поддерживает уведомления");
  Notification.requestPermission().then(permission => {
    if (permission === "granted") { alert("Уведомления включены!"); new Notification("Hichat", { body: "Уведомления настроены." }); }
  });
});

$('#clearChatsBtn').addEventListener('click', async () => {
  if (!confirm('Удалить ВСЕ чаты?')) return;
  for (let c of state.chats) { await deleteChat(c.id, c.name); }
});

$('#clearStorageBtn').addEventListener('click', () => {
  if (!confirm('Очистить кэш и выйти?')) return;
  localStorage.clear(); location.reload();
});

$('#logoutBtn').addEventListener('click', () => {
  if (!confirm('Выйти из аккаунта?')) return;
  localStorage.removeItem('hichat_phone'); location.reload();
});

$$('#themeSwitch button').forEach(b => {
  b.addEventListener('click', () => { state.theme = b.dataset.themeVal; localStorage.setItem('hichat_theme', state.theme); applyTheme(); });
});
$$('#langSwitch button').forEach(b => {
  b.addEventListener('click', () => { state.language = b.dataset.lang; localStorage.setItem('hichat_lang', state.language); applyI18n(); renderChats($('#search').value); });
});

// 9. СОБЫТИЯ ЧАТА И ЭМОДЗИ
$('#emojiBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  $('#emojiPicker').classList.toggle('open');
});
$('#emojiPicker').addEventListener('click', e => e.stopPropagation());

$('#attachBtn').addEventListener('click', () => $('#imageInput').click());
$('#imageInput').addEventListener('change', async (e) => {
  const file = e.target.files[0]; if(!file) return;
  const formData = new FormData();
  formData.append('file', file); formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: formData });
  const data = await response.json();
  if (data.secure_url) sendMessage({ type: 'image', url: data.secure_url });
});

$('#micBtn').addEventListener('click', async () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') { mediaRecorder.stop(); $('#micBtn').classList.remove('recording-active'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream); audioChunks = [];
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      stream.getTracks().forEach(track => track.stop());
      const formData = new FormData();
      formData.append('file', audioBlob, 'voice.webm'); formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (data.secure_url) sendMessage({ type: 'audio', url: data.secure_url });
    };
    mediaRecorder.start(); $('#micBtn').classList.add('recording-active');
  } catch(err) { alert('Нет доступа к микрофону'); }
});

$('#search').addEventListener('input', e => renderChats(e.target.value));
$('#sendBtn').addEventListener('click', () => {
  const text = $('#msgInput').value.trim();
  if(text) { sendMessage({ type: 'text', text: text }); $('#msgInput').value = ''; $('#msgInput').focus(); $('#emojiPicker').classList.remove('open'); }
});
$('#msgInput').addEventListener('input', () => {
  if (!state.activeChatId || !db) return;
  const chatRef = db.collection('chats').doc(state.activeChatId);
  chatRef.collection('typing').doc(state.phone).set({ typing: true });
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => chatRef.collection('typing').doc(state.phone).set({ typing: false }), 2000);
});
$('#backBtn').addEventListener('click', () => $('#view-chats').classList.remove('show-chat'));
$$('.rail-btn').forEach(b => b.addEventListener('click', () => { 
  $$('.rail-btn').forEach(x => x.classList.remove('active')); b.classList.add('active');
  $$('.view').forEach(v => v.classList.remove('active')); 
  $('#view-' + b.dataset.tab).classList.add('active');
}));

// 10. ЗАПУСК
setTimeout(() => {
  applyTheme(); applyI18n(); buildEmojiPicker();
  if(state.phone && isValidPhone(state.phone)){
    $('#auth').classList.remove('show'); $('#app').classList.add('ready');
    login(state.phone, { name: '', photo: null });
  }
}, 100);