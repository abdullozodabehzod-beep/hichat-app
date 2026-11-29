// 1. Настройки Firebase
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

// Твои ключи Cloudinary
const CLOUDINARY_CLOUD_NAME = "bgqdatif";
const CLOUDINARY_UPLOAD_PRESET = "hichat_unsigned";

let db = null;

function initFirebase() {
  try {
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    // Включаем игнорирование undefined на всякий случай
    db.settings({ ignoreUndefinedProperties: true });
    return true;
  } catch(e) { 
    console.error("Firebase initialization error:", e);
    return false; 
  }
}

// 2. i18n (остается без изменений)
const I18N = {
  ru: {
    loading:'Загрузка', enter_phone:'Введите номер', continue:'Продолжить', invalid_phone:'Неверный номер',
    chats:'Чаты', updates:'Актуальное', communities:'Сообщество', calls:'Звонки', settings:'Настройки',
    search_placeholder:'Поиск чатов…', no_chats:'Нет чатов', no_chats_hint:'Нажмите +',
    new_group:'Группа', new_contact:'Контакт', new_message:'Сообщение',
    profile:'Профиль', phone:'Телефон', change_photo:'Изменить фото', save:'Сохранить', saved:'Сохранено',
    appearance:'Внешний вид', theme:'Тема', light:'Светлая', dark:'Тёмная', language:'Язык',
    first_name:'Имя', cancel:'Отмена', online:'в сети', typing:'печатает...', 
    was_online:'был(а) недавно', type_message:'Сообщение…', updates_empty:'Истории', communities_empty:'Сообщества', calls_empty:'Звонки',
    err_fill_name:'Введите имя', err_fill_phone:'Неверный номер', user_not_found:'Пользователь не найден'
  },
  en: {
    loading:'Loading', enter_phone:'Enter phone', continue:'Continue', invalid_phone:'Invalid number',
    chats:'Chats', updates:'Updates', communities:'Communities', calls:'Calls', settings:'Settings',
    search_placeholder:'Search chats…', no_chats:'No chats', no_chats_hint:'Tap +',
    new_group:'Group', new_contact:'Contact', new_message:'Message',
    profile:'Profile', phone:'Phone', change_photo:'Change photo', save:'Save', saved:'Saved',
    appearance:'Appearance', theme:'Theme', light:'Light', dark:'Dark', language:'Language',
    first_name:'Name', cancel:'Cancel', online:'online', typing:'typing...', 
    was_online:'was online recently', type_message:'Message…', updates_empty:'Updates', communities_empty:'Communities', calls_empty:'Calls',
    err_fill_name:'Enter name', err_fill_phone:'Invalid number', user_not_found:'User not found'
  },
  tj: {
    loading:'Боргирӣ', enter_phone:'Рақамро ворид кунед', continue:'Идома', invalid_phone:'Рақами нодуруст',
    chats:'Чатҳо', updates:'Навоварӣ', communities:'Ҷомеа', calls:'Зангҳо', settings:'Танзимот',
    search_placeholder:'Ҷустуҷӯ…', no_chats:'Чат нест', no_chats_hint:'+ -ро пахш кунед',
    new_group:'Гурӯҳ', new_contact:'Тамос', new_message:'Паём',
    profile:'Профил', phone:'Телефон', change_photo:'Иваз кардани акс', save:'Нигоҳ доштан', saved:'Нигоҳ дошта шуд',
    appearance:'Намуди зоҳирӣ', theme:'Мавзӯъ', light:'Равшан', dark:'Торик', language:'Забон',
    first_name:'Ном', cancel:'Бекор', online:'дар шабака', typing:'менависад...', 
    was_online:'ба наздикӣ дар шабака буд', type_message:'Паём…', updates_empty:'Ҳикояҳо', communities_empty:'Ҷомеаҳо', calls_empty:'Зангҳо',
    err_fill_name:'Номро ворид кунед', err_fill_phone:'Рақами нодуруст', user_not_found:'Корбар ёфт нашуд'
  }
};

// 3. Утилиты
const state = {
  phone: localStorage.getItem('hichat_phone') || '',
  profile: { name: '', photo: null },
  chats: [], language: localStorage.getItem('hichat_lang') || 'ru', theme: localStorage.getItem('hichat_theme') || 'light',
  activeChatId: null, unsubscribeChats: null, unsubscribeMessages: null, unsubscribeTyping: null, unsubscribeLastSeen: null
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

// 4. Эмодзи
const EMOJIS = {
  '😀': ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🥵','🥶','😵','🤯','🤠','🥳','😎','🤓','🧐','😕','😟','🙁','😮','😯','😲','😳','🥺','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','💀','💩','🤡','👻','👽','🤖'],
  '👍': ['👍','👎','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👋','🤚','🖐️','✋','🖖','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦶','👂','👀','🧠','🫀'],
  '❤️': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','💋','💌','🫶']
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

// 5. Рендер чатов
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
      </div>`;
    li.addEventListener('click', () => openChat(c.id));
    list.appendChild(li);
  });
}

function renderProfile(){
  const ini = (state.profile.name || '?').trim().charAt(0).toUpperCase();
  const av = $('#profileAvatar');
  av.innerHTML = state.profile.photo ? `<img src="${state.profile.photo}" alt="">` : `<span id="profileInitial">${escapeHtml(ini)}</span>`;
  $('#profileName').value = state.profile.name || '';
  $('#profilePhone').value = state.phone || '';
}

// 6. ЛОГИКА ЧАТА
let typingTimer;
let mediaRecorder;
let audioChunks = [];

function openChat(chatId){
  state.activeChatId = chatId;
  const c = state.chats.find(x => x.id === chatId);
  if(!c) return;

  const otherPhone = (c.users || []).find(p => p !== state.phone) || state.phone;
  const initials = (c.name||'?').trim().charAt(0).toUpperCase();
  
  const av = $('#chatAvatar'); av.style.background = c.color;
  av.innerHTML = c.photo ? `<img src="${c.photo}" alt="" style="width:100%;height:100%;object-fit:cover">` : escapeHtml(initials);
  $('#chatName').textContent = c.name;
  $('#chatStatus').textContent = t('online');
  $('#chatStatus').classList.remove('typing');

  $('#chatActive').hidden = false;
  renderChats($('#search').value);

  if(state.unsubscribeMessages) state.unsubscribeMessages();
  if(state.unsubscribeTyping) state.unsubscribeTyping();
  if(state.unsubscribeLastSeen) state.unsubscribeLastSeen();
  
  if (!db) return;

  state.unsubscribeLastSeen = db.collection('users').doc(otherPhone).onSnapshot(doc => {
    if (doc.exists && doc.data().lastSeen) {
      const lastSeenDate = doc.data().lastSeen.toDate();
      const diffMins = Math.floor((new Date() - lastSeenDate) / 60000);
      if (!$('#chatStatus').classList.contains('typing')) {
        if (diffMins < 2) {
          $('#chatStatus').textContent = t('online');
        } else {
          $('#chatStatus').textContent = `${t('was_online')} в ${lastSeenDate.getHours()}:${String(lastSeenDate.getMinutes()).padStart(2, '0')}`;
        }
      }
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
      if (m.type === 'image') {
        content = `<img src="${m.url}" class="msg-image" onclick="window.open(this.src)">`;
      } else if (m.type === 'audio') {
        content = `<audio controls src="${m.url}" class="msg-audio"></audio>`;
      } else {
        content = escapeHtml(m.text);
      }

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
  
  const msgData = {
    sender: state.phone,
    time: now,
    read: false,
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    ...payload 
  };

  chatRef.collection('messages').add(msgData);

  let previewText = payload.type === 'image' ? '📷 Фото' : (payload.type === 'audio' ? '🎤 Голосовое' : payload.text);
  chatRef.update({ lastMessage: previewText, lastTime: now, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });

  clearTimeout(typingTimer);
  chatRef.collection('typing').doc(state.phone).set({ typing: false });
}

// 7. ОТПРАВКА ФОТО (С ПРОВЕРКАМИ)
$('#attachBtn').addEventListener('click', () => $('#imageInput').click());
$('#imageInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if(!file) return;
  $('#imageInput').value = ''; 

  const box = $('#messages');
  const loader = document.createElement('div');
  loader.className = 'msg out';
  loader.textContent = 'Загрузка фото...';
  box.appendChild(loader); box.scrollTop = box.scrollHeight;

  try {
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    
    const response = await fetch(url, { method: 'POST', body: formData });
    
    // ПРОВЕРКА 1: Если сервер вернул ошибку (например, 401)
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Ошибка сервера: ${response.status}`);
    }
    
    const data = await response.json();
    
    // ПРОВЕРКА 2: Если ссылки нет в ответе
    if (!data.secure_url) {
      throw new Error('Cloudinary не вернул ссылку (проверьте настройки пресета)');
    }

    loader.remove();
    sendMessage({ type: 'image', url: data.secure_url });
  } catch(err) {
    loader.remove();
    alert('Ошибка загрузки фото: ' + err.message);
  }
});

// 8. ЗАПИСЬ ГОЛОСА (С ПРОВЕРКАМИ)
$('#micBtn').addEventListener('click', async () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    $('#micBtn').classList.remove('recording-active');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      stream.getTracks().forEach(track => track.stop());

      const box = $('#messages');
      const loader = document.createElement('div');
      loader.className = 'msg out';
      loader.textContent = 'Загрузка аудио...';
      box.appendChild(loader); box.scrollTop = box.scrollHeight;

      try {
        const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;
        const formData = new FormData();
        formData.append('file', audioBlob, 'voice_message.webm');
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        const response = await fetch(url, { method: 'POST', body: formData });
        
        // ПРОВЕРКА 1
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || `Ошибка сервера: ${response.status}`);
        }
        
        const data = await response.json();
        
        // ПРОВЕРКА 2
        if (!data.secure_url) {
          throw new Error('Cloudinary не вернул ссылку (проверьте настройки пресета)');
        }

        loader.remove();
        sendMessage({ type: 'audio', url: data.secure_url });
      } catch(err) {
        loader.remove();
        alert('Ошибка загрузки аудио: ' + err.message);
      }
    };

    mediaRecorder.start();
    $('#micBtn').classList.add('recording-active');
  } catch(err) {
    alert('Нет доступа к микрофону. Разрешите доступ в браузере.');
  }
});

// 9. ОСТАЛЬНОЕ
function saveProfile(){
  const name = $('#profileName').value.trim();
  if(!name) return alert(t('err_fill_name'));
  state.profile.name = name;
  if(!db) return;

  db.collection('users').doc(state.phone).set({ name: name, photo: state.profile.photo, phone: state.phone }, { merge: true }).then(() => {
    db.collection('chats').where('users', 'array-contains', state.phone).get().then(snapshot => {
      snapshot.forEach(doc => {
        const chat = doc.data();
        const names = chat.names || {}; const photos = chat.photos || {};
        names[state.phone] = name; photos[state.phone] = state.profile.photo;
        doc.ref.update({ names, photos });
      });
    });
    alert(t('saved'));
  });
}

function openNewContact(){
  openModal(t('new_contact'), `
    <label class="field"><span>${escapeHtml(t('phone'))}</span><input type="tel" id="ncPhone" placeholder="+992 __ ___ __ __"></label>
    <div class="modal-actions"><button class="btn-secondary" id="ncCancel">${escapeHtml(t('cancel'))}</button><button class="btn-primary" id="ncSave">${escapeHtml(t('continue'))}</button></div>
  `);
  const phoneInput = $('#ncPhone');
  phoneInput.addEventListener('input', () => { phoneInput.value = formatPhone(phoneInput.value); });

  $('#ncCancel').addEventListener('click', closeModal);
  $('#ncSave').addEventListener('click', () => {
    const phone = phoneInput.value;
    if(!isValidPhone(phone)) return alert(t('err_fill_phone'));
    const formattedPhone = formatPhone(phone);

    db.collection('users').doc(formattedPhone).get().then(doc => {
      if (!doc.exists) return alert(t('user_not_found'));
      const contactData = doc.data();
      const chatId = [state.phone, formattedPhone].sort().join('_');
      const chatRef = db.collection('chats').doc(chatId);

      chatRef.get().then(chatDoc => {
        if (!chatDoc.exists) {
          chatRef.set({
            users: [state.phone, formattedPhone],
            names: { [state.phone]: state.profile.name || state.phone, [formattedPhone]: contactData.name || formattedPhone },
            photos: { [state.phone]: state.profile.photo || null, [formattedPhone]: contactData.photo || null },
            lastMessage: '', lastTime: '', updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
        closeModal(); switchTab('chats');
      });
    });
  });
}

function login(phone){
  state.phone = phone; localStorage.setItem('hichat_phone', phone);
  if (!initFirebase()) return alert("Настройте Firebase!");

  setInterval(() => {
    if (state.phone && db) db.collection('users').doc(state.phone).set({ lastSeen: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
  }, 30000);
  
  db.collection('users').doc(state.phone).set({ lastSeen: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });

  db.collection('users').doc(phone).onSnapshot(doc => {
    if (doc.exists) state.profile = doc.data();
    else { db.collection('users').doc(phone).set({ name: '', photo: null, phone: phone }); state.profile = { name: '', photo: null }; }
    renderProfile();
  });

  if (state.unsubscribeChats) state.unsubscribeChats();
  state.unsubscribeChats = db.collection('chats')
    .where('users', 'array-contains', phone)
    .orderBy('updatedAt', 'desc')
    .onSnapshot(snapshot => {
      state.chats = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        const otherPhone = data.users.find(p => p !== phone);
        state.chats.push({
          id: doc.id, name: (data.names && data.names[otherPhone]) || otherPhone,
          photo: (data.photos && data.photos[otherPhone]) || null, color: pickColor(otherPhone),
          lastMessage: data.lastMessage || '', lastTime: data.lastTime || '', users: data.users
        });
      });
      renderChats($('#search').value);
    });

  $('#auth').classList.remove('show'); $('#app').classList.add('ready'); switchTab('chats');
}

function openModal(title, bodyHTML){ $('#modalTitle').textContent = title; $('#modalBody').innerHTML = bodyHTML; $('#modalOverlay').classList.add('open'); }
function closeModal(){ $('#modalOverlay').classList.remove('open'); $('#modalBody').innerHTML = ''; }
function switchTab(tab){ $$('.rail-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab)); $$('.view').forEach(v => v.classList.remove('active')); if($('#view-' + tab)) $('#view-' + tab).classList.add('active'); if(tab !== 'chats') $('#view-chats').classList.remove('show-chat'); }
function closeEmojiPicker(){ $('#emojiPicker').classList.remove('open'); }
function toggleFab(force){ const m = $('#fabMenu'), b = $('#fabBtn'); const open = force !== undefined ? force : !m.classList.contains('open'); m.classList.toggle('open', open); b.classList.toggle('open', open); }

setTimeout(() => {
  $('#splash').classList.add('hide'); setTimeout(() => { const s = $('#splash'); if(s) s.remove(); }, 700);
  applyTheme(); applyI18n(); buildEmojiPicker();
  if(state.phone && isValidPhone(state.phone)){ login(state.phone); }
  else { $('#auth').classList.add('show'); $('#phoneInput').value = '+992 '; setTimeout(() => $('#phoneInput').focus(), 100); }
}, 2000);

$('#phoneInput').addEventListener('input', e => { e.target.value = formatPhone(e.target.value); $('#authError').classList.remove('show'); });
$('#authForm').addEventListener('submit', e => { e.preventDefault(); if(!isValidPhone($('#phoneInput').value)) return $('#authError').classList.add('show'); login(formatPhone($('#phoneInput').value)); });

$('#search').addEventListener('input', e => renderChats(e.target.value));
$('#sendBtn').addEventListener('click', () => {
  const text = $('#msgInput').value.trim();
  if(text) { sendMessage({ type: 'text', text: text }); $('#msgInput').value = ''; $('#msgInput').focus(); closeEmojiPicker(); }
});

$('#msgInput').addEventListener('input', () => {
  if (!state.activeChatId || !db) return;
  const chatRef = db.collection('chats').doc(state.activeChatId);
  chatRef.collection('typing').doc(state.phone).set({ typing: true });
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => chatRef.collection('typing').doc(state.phone).set({ typing: false }), 2000);
});

$('#msgInput').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); $('#sendBtn').click(); } });
$('#backBtn').addEventListener('click', () => $('#view-chats').classList.remove('show-chat'));
$$('.rail-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

$('#fabBtn').addEventListener('click', e => { e.stopPropagation(); toggleFab(); });
$$('#fabMenu button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); toggleFab(false); if(b.dataset.action === 'new-contact') openNewContact(); }));
document.addEventListener('click', () => toggleFab(false));
$('#fabMenu').addEventListener('click', e => e.stopPropagation());

$('#emojiBtn').addEventListener('click', e => { e.stopPropagation(); $('#emojiPicker').classList.toggle('open'); });
$('#emojiPicker').addEventListener('click', e => e.stopPropagation());
document.addEventListener('click', closeEmojiPicker);

$('#modalClose').addEventListener('click', closeModal);
$('#modalOverlay').addEventListener('click', e => { if(e.target.id === 'modalOverlay') closeModal(); });

$('#saveProfileBtn').addEventListener('click', saveProfile);
$('#photoInput').addEventListener('change', e => {
  const file = e.target.files[0]; if(!file) return;
  if(file.size > 900000) return alert('Фото слишком большое (макс 900 КБ)');
  const reader = new FileReader();
  reader.onload = ev => { state.profile.photo = ev.target.result; renderProfile(); };
  reader.readAsDataURL(file);
});

$$('#themeSwitch button').forEach(b => {
  b.addEventListener('click', () => { state.theme = b.dataset.themeVal; localStorage.setItem('hichat_theme', state.theme); applyTheme(); });
});
$$('#langSwitch button').forEach(b => {
  b.addEventListener('click', () => { state.language = b.dataset.lang; localStorage.setItem('hichat_lang', state.language); applyI18n(); renderChats($('#search').value); });
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}