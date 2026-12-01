/* Dr Irfan: AI text assistant + Retell web voice assistant */
(function () {
  'use strict';

  var RETELL_API_KEY = 'key_9d29f6e0a260f3f98eaa2347475c';
  var RETELL_AGENT_ID = 'agent_29b9312d01d1d6d58d9a3cdc8d';
  var retellClient = null;
  var callActive = false;
  var callTimer = null;
  var greeted = false;

  function el(id) { return document.getElementById(id); }

  function addMessage(role, text) {
    var msgs = el('msgs');
    if (!msgs) return;
    var item = document.createElement('div');
    item.className = 'm ' + (role === 'user' ? 'u' : 'a');
    item.textContent = text;
    msgs.appendChild(item);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function drReply(text) {
    var t = text.toLowerCase();
    if (/emergency|chest pain|trouble breathing|stroke|severe bleeding|self-harm/i.test(t)) {
      return 'If this is an emergency, call 000 immediately. This assistant cannot provide emergency care.';
    }
    if (/phone|call|number|contact|ring/i.test(t)) {
      return 'Emerald Lakes Medical Clinic can be reached on (07) 5594 5551.';
    }
    if (/address|location|where|clinic/i.test(t)) {
      return 'Dr Irfan Vahidy practises at Emerald Lakes Medical Clinic in Carrara, Gold Coast.';
    }
    if (/qualification|mbbs|frcs|fracgp|trained|degree/i.test(t)) {
      return 'Dr Vahidy holds MBBS, FRCS (Glasgow), and FRACGP qualifications. He trained at the University of the Punjab and gained experience across Pakistan, Zimbabwe, South Africa, the UAE, and Australia.';
    }
    if (/language|urdu|english/i.test(t)) return 'Dr Vahidy speaks English and Urdu.';
    if (/experience|career|country|countries/i.test(t)) return 'Dr Vahidy has 36 years of medical experience across five countries and three continents.';
    if (/appointment|booking|book|visit/i.test(t)) return 'To request an appointment, please call Emerald Lakes Medical Clinic on (07) 5594 5551.';
    if (/interest|special|service|health/i.test(t)) return 'His interests include general medicine, childhood health, skin checks, chronic diseases, preventive care, and minor procedures.';
    if (/thank|thanks/i.test(t)) return 'You’re welcome.';
    if (/^hi\b|^hello|^hey/i.test(t)) return 'Hello! I can help with Dr Vahidy’s background, qualifications, clinic location, and appointments.';
    return 'I can help with Dr Vahidy’s experience, qualifications, languages, clinic location, and appointments. Please call (07) 5594 5551 for clinical enquiries. For medical advice, consult a qualified doctor.';
  }

  function sendText(text) {
    text = (text || '').trim();
    if (!text) return;
    addMessage('user', text);
    var chips = el('chips');
    if (chips) chips.style.display = 'none';
    setTimeout(function () { addMessage('assistant', drReply(text)); }, 300);
  }

  function openChat() {
    var chat = el('chat');
    if (!chat) return;
    chat.classList.add('on');
    if (!greeted) {
      greeted = true;
      addMessage('assistant', 'Hi! I’m the AI assistant for Dr Irfan Vahidy’s website. I can help with his background, qualifications, clinic information, and appointments.');
    }
    setTimeout(function () { var input = el('cin'); if (input) input.focus(); }, 50);
  }

  function closeChat() { var chat = el('chat'); if (chat) chat.classList.remove('on'); }

  function setCallState(text, mode) {
    var orb = el('orb');
    var stat = el('cstat');
    if (orb) orb.className = 'orb' + (mode ? ' ' + mode : '');
    if (stat) stat.textContent = text;
  }

  async function openCall() {
    var call = el('call');
    if (!call) return;
    call.classList.add('on');
    if (el('ctx')) el('ctx').textContent = '';
    window._callStart = Date.now();
    clearInterval(callTimer);
    callTimer = setInterval(function () {
      var seconds = Math.floor((Date.now() - window._callStart) / 1000);
      if (el('ctime')) el('ctime').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    }, 1000);

    if (location.protocol === 'file:') {
      setCallState('Please serve this page via HTTP for microphone access.', '');
      if (el('ctx')) el('ctx').textContent = 'You can also call (07) 5594 5551.';
      return;
    }

    setCallState('Connecting…', 'listen');
    try {
      var res = await fetch('https://api.retellai.com/v3/create-web-call', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + RETELL_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ agent_id: RETELL_AGENT_ID })
      });
      var data = await res.json();
      if (!res.ok || !data.access_token) throw new Error(data.message || 'Unable to connect');
      if (!window.RetellWebClient) throw new Error('Retell SDK unavailable');

      retellClient = new window.RetellWebClient();
      retellClient.on('call_started', function () {
        callActive = true;
        setCallState('Live — speak naturally', 'listen');
      });
      retellClient.on('agent_start_talking', function () { setCallState('Assistant speaking…', 'speak'); });
      retellClient.on('agent_stop_talking', function () { if (callActive) setCallState('Listening…', 'listen'); });
      retellClient.on('update', function (update) {
        if (update && update.transcript && el('ctx')) el('ctx').textContent = update.transcript;
      });
      retellClient.on('call_ended', function () {
        callActive = false;
        retellClient = null;
        setCallState('Call ended', '');
      });
      retellClient.on('error', function () {
        callActive = false;
        setCallState('Connection lost', '');
        if (el('ctx')) el('ctx').textContent = 'Please try again or call (07) 5594 5551.';
      });

      await retellClient.startCall({
        accessToken: data.access_token,
        callId: data.call_id,
        transport: data.transport,
        iceServers: data.ice_servers
      });
    } catch (err) {
      setCallState('Unable to start voice call', '');
      if (el('ctx')) el('ctx').textContent = 'Please check your microphone and connection, or call (07) 5594 5551.';
    }
  }

  function endCall() {
    if (retellClient) { retellClient.stopCall(); retellClient = null; }
    callActive = false;
    clearInterval(callTimer);
    var call = el('call');
    if (call) call.classList.remove('on');
  }

  function toggleMic() {
    if (callActive) setCallState('Live — speak naturally', 'listen');
  }

  window.openChat = openChat;
  window.closeChat = closeChat;
  window.openCall = openCall;
  window.endCall = endCall;
  window.toggleMic = toggleMic;

  var oldForm = el('cform');
  if (oldForm) {
    var form = oldForm.cloneNode(true);
    oldForm.replaceWith(form);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = el('cin');
      if (!input) return;
      var value = input.value;
      input.value = '';
      sendText(value);
    });
  }

  var chips = el('chips');
  if (chips) {
    chips.innerHTML = '';
    ['Dr Vahidy’s experience', 'Qualifications', 'Clinic location', 'Book an appointment'].forEach(function (q) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = q;
      button.onclick = function () { sendText(q); };
      chips.appendChild(button);
    });
  }
})();
