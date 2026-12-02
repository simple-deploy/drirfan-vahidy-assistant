/**
 * Dr Irfan Vahidy – Chat & Voice AI Agent (dr-chat-widget.js)
 *
 * Text chat:
 *   1. Answers questions about Dr Irfan Vahidy from site knowledge base
 *   2. Answers medical / general health questions from expanded medical KB
 *   3. Falls back to Gemini via Google Apps Script proxy for any other topic
 *
 * Voice calls: Retell AI SDK (key & agent configured below).
 * Styled by dr-widgets.css.
 */
(function () {
  'use strict';

  /* ----------------------------------------------------------------
     CONFIG  ← edit these
  ---------------------------------------------------------------- */
  var RETELL_API_KEY = 'key_9d29f6e0a260f3f98eaa2347475c';
  var RETELL_AGENT_ID = 'agent_c584911d3b227e541ad614a8e5';

  /*
   * Google Apps Script web app proxy URL (holds Gemini API key & model securely).
   */
  var GEMINI_PROXY_URL = 'https://script.google.com/macros/s/AKfycbzXW2HzAfeMlR7RRjW4d_towoMsCd7Zc9zd9yRq9iZbq4RMtDUxnuNxGhbTVo0__wNm-A/exec';

  /* ----------------------------------------------------------------
     ABOUT DR IRFAN – site knowledge base
  ---------------------------------------------------------------- */
  var SITE_KB = {
    about:
      'Dr Irfan Ahmad Vahidy is a General Practitioner on the Gold Coast, QLD. ' +
      'He has 36 years of international medical experience across five countries: ' +
      'Pakistan, Zimbabwe, South Africa, UAE and Australia. He consults in both ' +
      'English and Urdu.',

    qualifications:
      'Dr Irfan holds:\n' +
      '• MBBS – University of the Punjab, Lahore (1990)\n' +
      '• FRCS – Fellow of the Royal College of Surgeons, Glasgow\n' +
      '• AMC Certificate – Australian Medical Council (2008)\n' +
      '• FRACGP – Royal Australian College of General Practitioners (2012)',

    journey:
      'Dr Irfan\'s 36-year career crossed five countries:\n' +
      '🇵🇰 Pakistan (Lahore) – MBBS 1990\n' +
      '🇿🇼 Zimbabwe (Harare) – hospital practice\n' +
      '🇿🇦 South Africa (Johannesburg) – surgical training\n' +
      '🇦🇪 UAE (Dubai) – general practice in the Gulf\n' +
      '🇦🇺 Australia – Gosford Hospital → AMC (2008) → FRACGP (2012) → ' +
      'General Practitioner on the Gold Coast',

    services:
      'Dr Irfan\'s areas of general practice include:\n' +
      '• General medicine & preventive health\n' +
      '• Chronic disease management (diabetes, hypertension, heart disease)\n' +
      '• Women\'s and men\'s health\n' +
      '• Childhood & family health\n' +
      '• Skin checks & mole assessment\n' +
      '• Minor surgical procedures\n' +
      '• Long-term ongoing patient care',

    philosophy:
      'Dr Irfan believes in listening carefully to patients, explaining ' +
      'conditions in simple terms, and working together to build a plan ' +
      'that suits each person. He values long-term relationships and ' +
      'personalised, comprehensive healthcare.',

    languages:
      'Dr Irfan consults in both English and Urdu, making him accessible ' +
      'to both English- and Urdu-speaking patients.'
  };

  /* ----------------------------------------------------------------
     MEDICAL KNOWLEDGE BASE  (common GP topics)
  ---------------------------------------------------------------- */
  var MED_KB = [
    {
      keys: /heart.?failure|cardiac.?failure|chf|congestive/i,
      answer:
        '❤️ Heart Failure\n\n' +
        'Heart failure means the heart can\'t pump blood efficiently enough ' +
        'to meet the body\'s needs. It doesn\'t mean the heart has stopped.\n\n' +
        'Common symptoms:\n' +
        '• Shortness of breath (especially lying flat)\n' +
        '• Swollen ankles and legs\n' +
        '• Fatigue and weakness\n' +
        '• Rapid or irregular heartbeat\n' +
        '• Persistent cough\n\n' +
        'Common causes: coronary artery disease, high blood pressure, ' +
        'diabetes, previous heart attack.\n\n' +
        'Treatment includes medication (ACE inhibitors, beta-blockers, ' +
        'diuretics), lifestyle changes, and regular monitoring.\n\n' +
        '👨‍⚕️ Dr Irfan manages chronic conditions including heart disease. ' +
        'Please consult Dr Irfan or a qualified GP for personal medical advice.'
    },
    {
      keys: /heart.?attack|myocardial|mi\b|ami\b/i,
      answer:
        '🚨 Heart Attack (Myocardial Infarction)\n\n' +
        'A heart attack happens when blood flow to part of the heart muscle ' +
        'is blocked, usually by a blood clot.\n\n' +
        'Warning signs:\n' +
        '• Chest pain or pressure\n' +
        '• Pain spreading to arm, jaw, neck, or back\n' +
        '• Shortness of breath\n' +
        '• Cold sweat, nausea, or light-headedness\n\n' +
        '⚠️ Call 000 immediately if you suspect a heart attack.\n\n' +
        '👨‍⚕️ For ongoing cardiac health, Dr Irfan provides chronic disease ' +
        'management as part of general practice.'
    },
    {
      keys: /diabetes|diabetic|blood.?sugar|glucose|type.?2|type.?1|hba1c|insulin/i,
      answer:
        '🩸 Diabetes\n\n' +
        'Diabetes is a condition where blood glucose (sugar) levels are too ' +
        'high because the body can\'t make or use insulin effectively.\n\n' +
        'Types:\n' +
        '• Type 1 – the body makes no insulin (usually from childhood)\n' +
        '• Type 2 – the body doesn\'t use insulin properly (most common)\n' +
        '• Gestational – during pregnancy\n\n' +
        'Symptoms: frequent urination, excessive thirst, fatigue, blurred ' +
        'vision, slow-healing wounds.\n\n' +
        'Management: healthy diet, exercise, medication (tablets or insulin), ' +
        'regular HbA1c checks.\n\n' +
        '👨‍⚕️ Chronic disease management, including diabetes care, is one of ' +
        'Dr Irfan\'s core areas of interest. Please consult a GP for personal care.'
    },
    {
      keys: /high.?blood.?pressure|hypertension|blood.?pressure|bp\b|systolic|diastolic/i,
      answer:
        '💉 Blood Pressure & Hypertension\n\n' +
        'High blood pressure (hypertension) is when the force of blood ' +
        'against artery walls is consistently too high (≥140/90 mmHg).\n\n' +
        'Often called the "silent killer" because it usually has no symptoms ' +
        'until serious damage occurs.\n\n' +
        'Risks: heart attack, stroke, kidney disease, eye damage.\n\n' +
        'Treatment: lifestyle changes (diet low in salt, exercise, reduce ' +
        'alcohol) and/or medication.\n\n' +
        '👨‍⚕️ Dr Irfan monitors and manages blood pressure as part of ongoing ' +
        'chronic disease care. Please consult a GP for an individual assessment.'
    },
    {
      keys: /cholesterol|lipid|triglyceride|ldl|hdl|statin/i,
      answer:
        '🫀 Cholesterol\n\n' +
        'Cholesterol is a fatty substance in your blood. High LDL ("bad") ' +
        'cholesterol increases the risk of heart disease and stroke.\n\n' +
        'HDL ("good") cholesterol helps remove LDL from arteries.\n\n' +
        'High cholesterol usually has no symptoms – diagnosed by a blood test.\n\n' +
        'Management: diet (reduce saturated fats), exercise, statins if needed.\n\n' +
        '👨‍⚕️ Dr Irfan provides cholesterol screening and management. ' +
        'Please consult a GP for personal testing and advice.'
    },
    {
      keys: /breathing.?technique|breathwork|deep.?breath|diaphragmatic|box.?breath|4.?7.?8|pranayama|mindful.?breath/i,
      answer:
        '🫁 Breathing Techniques\n\n' +
        'Simple breathing exercises can reduce stress, anxiety, and improve ' +
        'overall wellbeing.\n\n' +
        '1. Box Breathing (used by Navy SEALs):\n' +
        '   • Inhale for 4 seconds\n' +
        '   • Hold for 4 seconds\n' +
        '   • Exhale for 4 seconds\n' +
        '   • Hold for 4 seconds. Repeat 4–6 cycles.\n\n' +
        '2. 4-7-8 Breathing (relaxation):\n' +
        '   • Inhale through nose for 4 seconds\n' +
        '   • Hold for 7 seconds\n' +
        '   • Exhale through mouth for 8 seconds\n\n' +
        '3. Diaphragmatic (belly) Breathing:\n' +
        '   • Place one hand on chest, one on belly\n' +
        '   • Breathe so only your belly rises\n' +
        '   • Slow, deep breaths for 5–10 minutes\n\n' +
        '4. Pursed Lip Breathing (for COPD/anxiety):\n' +
        '   • Inhale through nose for 2 counts\n' +
        '   • Exhale through pursed lips for 4 counts\n\n' +
        '👨‍⚕️ Please consult Dr Irfan or a qualified GP for personalised ' +
        'advice on breathing difficulties.'
    },
    {
      keys: /asthma|inhaler|bronch|wheez|puffer/i,
      answer:
        '🫁 Asthma\n\n' +
        'Asthma is a chronic condition where airways narrow, swell and ' +
        'produce extra mucus, causing breathing difficulty.\n\n' +
        'Symptoms: wheezing, shortness of breath, chest tightness, coughing ' +
        '(especially at night or early morning).\n\n' +
        'Triggers: allergens, exercise, cold air, smoke, respiratory infections.\n\n' +
        'Treatment: reliever inhalers (short-acting), preventer inhalers ' +
        '(corticosteroids), avoiding triggers.\n\n' +
        '👨‍⚕️ Dr Irfan provides ongoing management for respiratory conditions ' +
        'in general practice. Please consult a GP for an asthma action plan.'
    },
    {
      keys: /stroke|tia|transient.?ischaemic|cerebrovascular/i,
      answer:
        '🧠 Stroke & TIA\n\n' +
        'A stroke happens when blood supply to part of the brain is cut off ' +
        '(ischaemic) or a blood vessel bursts (haemorrhagic).\n\n' +
        'Use FAST to recognise a stroke:\n' +
        '• Face – drooping on one side?\n' +
        '• Arms – can\'t raise both equally?\n' +
        '• Speech – slurred or confused?\n' +
        '• Time – call 000 immediately!\n\n' +
        'A TIA ("mini-stroke") has the same symptoms but resolves quickly – ' +
        'still a medical emergency.\n\n' +
        '⚠️ Always call 000 for suspected stroke.\n\n' +
        '👨‍⚕️ Dr Irfan manages cardiovascular risk factors to help prevent stroke.'
    },
    {
      keys: /skin.?check|mole|melanoma|skin.?cancer|lesion|basal.?cell|squamous/i,
      answer:
        '🔍 Skin Checks & Melanoma\n\n' +
        'Australia has one of the highest rates of skin cancer in the world. ' +
        'Regular skin checks are essential.\n\n' +
        'The ABCDE rule for moles:\n' +
        '• Asymmetry – one half differs from the other\n' +
        '• Border – irregular, ragged edges\n' +
        '• Colour – multiple colours or uneven distribution\n' +
        '• Diameter – larger than 6mm\n' +
        '• Evolution – changing in size, shape or colour\n\n' +
        '👨‍⚕️ Skin checks are one of Dr Irfan\'s areas of interest. ' +
        'Please consult a GP to arrange a thorough skin check.'
    },
    {
      keys: /menopause|menstrual|period|pcos|reproductive|gynaec|fertility|pregnancy|antenatal/i,
      answer:
        '👩 Women\'s Health\n\n' +
        'Dr Irfan provides comprehensive women\'s health services including:\n' +
        '• Menstrual health and irregular periods\n' +
        '• PCOS (polycystic ovary syndrome)\n' +
        '• Menopause management\n' +
        '• Breast checks\n' +
        '• Pap smears and cervical screening\n' +
        '• Antenatal care and pregnancy support\n\n' +
        '👨‍⚕️ Please consult Dr Irfan or a qualified GP to discuss any ' +
        'women\'s health concern.'
    },
    {
      keys: /prostate|testosterone|erectile|impotence|men.?health|male.?health/i,
      answer:
        '👨 Men\'s Health\n\n' +
        'Dr Irfan provides men\'s health services including:\n' +
        '• Prostate health and PSA testing\n' +
        '• Testosterone levels\n' +
        '• Erectile dysfunction\n' +
        '• Cardiovascular risk assessment\n' +
        '• Mental health in men\n' +
        '• Preventive health checks\n\n' +
        '👨‍⚕️ Please consult Dr Irfan or a qualified GP for a personalised ' +
        'men\'s health consultation.'
    },
    {
      keys: /anxiety|depression|mental.?health|stress|panic|ptsd|bipolar|schizophrenia/i,
      answer:
        '🧠 Mental Health\n\n' +
        'Mental health conditions are very common and highly treatable.\n\n' +
        'Common conditions GPs support:\n' +
        '• Anxiety (generalised, social, panic)\n' +
        '• Depression\n' +
        '• Stress and burnout\n' +
        '• PTSD\n\n' +
        'If you\'re in crisis, call Lifeline 13 11 14 or Beyond Blue 1300 22 4636.\n\n' +
        '👨‍⚕️ Dr Irfan takes a holistic approach to patient wellbeing. ' +
        'Please speak with a GP about a mental health care plan.'
    },
    {
      keys: /vaccine|vaccination|immunis|flu.?shot|covid|booster/i,
      answer:
        '💉 Vaccinations & Immunisations\n\n' +
        'General practices provide a range of vaccinations including:\n' +
        '• Annual influenza (flu) vaccine\n' +
        '• COVID-19 boosters\n' +
        '• Travel vaccinations\n' +
        '• Childhood immunisation schedule\n' +
        '• Shingles (Zostavax) for over 60s\n\n' +
        '👨‍⚕️ Please consult Dr Irfan or a qualified GP to check what ' +
        'vaccinations are due or recommended for you.'
    },
    {
      keys: /weight|obesity|bmi|overweight|diet|nutrition|lose weight/i,
      answer:
        '⚖️ Weight Management\n\n' +
        'Maintaining a healthy weight reduces the risk of heart disease, ' +
        'type 2 diabetes, joint problems, and certain cancers.\n\n' +
        'A healthy BMI is generally 18.5–24.9. Steps that help:\n' +
        '• Balanced diet (less processed food, more vegetables)\n' +
        '• Regular physical activity (150+ mins/week)\n' +
        '• Good sleep\n' +
        '• Managing stress\n\n' +
        '👨‍⚕️ Dr Irfan can develop a personalised weight management and ' +
        'preventive health plan. Please consult a GP for tailored advice.'
    },
    {
      keys: /arthritis|joint.?pain|osteo|gout|rheumat/i,
      answer:
        '🦴 Arthritis & Joint Health\n\n' +
        'Arthritis is inflammation of one or more joints causing pain and ' +
        'stiffness. Most common types:\n' +
        '• Osteoarthritis – wear and tear (most common after 50)\n' +
        '• Rheumatoid arthritis – autoimmune condition\n' +
        '• Gout – uric acid crystals in joints\n\n' +
        'Management: pain relief (paracetamol, NSAIDs), physiotherapy, ' +
        'exercise, weight management, and in some cases specialist referral.\n\n' +
        '👨‍⚕️ Dr Irfan manages chronic musculoskeletal conditions. ' +
        'Please consult a GP for personal diagnosis and treatment.'
    },
    {
      keys: /kidney|renal|ckd|urinary|uti|bladder|urination/i,
      answer:
        '🫘 Kidney Health & Urinary Conditions\n\n' +
        'Common conditions:\n' +
        '• UTI (urinary tract infection) – burning urination, frequent urge\n' +
        '• Kidney stones – severe flank pain, blood in urine\n' +
        '• Chronic Kidney Disease (CKD) – often linked to diabetes or hypertension\n\n' +
        'UTIs are treated with antibiotics. Kidney disease is managed with ' +
        'diet, blood pressure control, and monitoring.\n\n' +
        '👨‍⚕️ Dr Irfan provides assessment and management of kidney and ' +
        'urinary conditions. Please consult a GP for personal care.'
    },
    {
      keys: /thyroid|hypothyroid|hyperthyroid|tsh|graves|hashimoto/i,
      answer:
        '🦋 Thyroid Conditions\n\n' +
        'The thyroid gland controls metabolism. Common disorders:\n' +
        '• Hypothyroidism (underactive) – fatigue, weight gain, feeling cold\n' +
        '• Hyperthyroidism (overactive) – weight loss, rapid heartbeat, anxiety\n\n' +
        'Diagnosed with a TSH blood test. Treated with medication ' +
        '(thyroxine for hypothyroidism, antithyroid drugs or radioiodine for ' +
        'hyperthyroidism).\n\n' +
        '👨‍⚕️ Dr Irfan manages thyroid conditions and can order relevant ' +
        'blood tests. Please consult a GP for personal evaluation.'
    },
    {
      keys: /sleep|insomnia|snoring|apnoea|apnea|tired|fatigue/i,
      answer:
        '😴 Sleep Problems\n\n' +
        'Common sleep issues seen in general practice:\n' +
        '• Insomnia – difficulty falling/staying asleep\n' +
        '• Sleep apnoea – breathing stops during sleep, causing snoring and ' +
        'daytime tiredness\n' +
        '• Restless legs\n\n' +
        'Good sleep hygiene tips: consistent bedtime, avoid screens before ' +
        'bed, limit caffeine after midday, cool dark room.\n\n' +
        '👨‍⚕️ If sleep problems are affecting your daily life, please consult ' +
        'Dr Irfan or a qualified GP for assessment and referral if needed.'
    }
  ];

  /* ----------------------------------------------------------------
     MATCHER helpers
  ---------------------------------------------------------------- */
  function matchSite(t, fromChip) {
    var q = t.trim().toLowerCase();

    // Always handle quick chips directly
    if (fromChip) {
      if (q.indexOf('who is dr irfan') !== -1) return SITE_KB.about;
      if (q.indexOf('qualifications') !== -1) return SITE_KB.qualifications;
      if (q.indexOf('career journey') !== -1) return SITE_KB.journey;
      return null;
    }

    // Only match typed queries that clearly ask about Dr Irfan Vahidy
    var asksAboutDoctor = /\b(dr\.?\s*irfan|irfan\s*vahidy|vahidy|his\s+(qualifications?|career|journey|philosophy|background|languages?|services?))\b/i.test(q);

    if (/^(who is|tell me about|about)\s+(dr\.?\s*irfan|vahidy|the doctor|dr)\b/i.test(q)) return SITE_KB.about;
    if (/^(what are )?(dr\.?\s*irfan'?s?|his)\s+qualifications?\??$/i.test(q) || /\b(fracgp|frcs|amc certificate)\b/i.test(q)) return SITE_KB.qualifications;
    if (asksAboutDoctor && /\b(career|journey|countries|five countries|background|history)\b/i.test(q)) return SITE_KB.journey;
    if (asksAboutDoctor && /\b(service|treat|offer|areas of interest|special)\b/i.test(q)) return SITE_KB.services;
    if (asksAboutDoctor && /\b(philosoph|approach)\b/i.test(q)) return SITE_KB.philosophy;
    if (asksAboutDoctor && /\b(language|urdu|english|speak)\b/i.test(q)) return SITE_KB.languages;

    return null;
  }

  function matchMedical(t) {
    for (var i = 0; i < MED_KB.length; i++) {
      if (MED_KB[i].keys.test(t)) return MED_KB[i].answer;
    }
    return null;
  }

  /* ----------------------------------------------------------------
     GEMINI  PROXY  (via Google Apps Script — key & model kept server-side)
  ---------------------------------------------------------------- */
  async function askGemini(userMsg, rawHistory) {
    var recentHistory = (rawHistory || []).slice(-8).map(function (m) {
      return { role: m.role === 'usr' ? 'user' : 'model', text: m.text };
    });

    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 25000) : null;

    try {
      // Use text/plain to avoid CORS preflight (OPTIONS) on Google Apps Script web apps
      var resp = await fetch(GEMINI_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          message: userMsg,
          history: recentHistory
        })
      });
      if (timer) clearTimeout(timer);

      var d = await resp.json().catch(function () { return {}; });
      if (!resp.ok || d.success === false) {
        throw new Error(d.error || 'HTTP ' + resp.status);
      }

      var text = typeof d.reply === 'string' ? d.reply.trim() : '';
      if (!text) throw new Error('Empty response from AI');
      return text
        .replace(/Dr\.?\s*(?:Irfan\s*(?:Ahmad\s*)?)?Vahidy['’]?s?\s*(?:friendly\s*)?(?:AI\s*)?(?:website\s*)?assistant/gi, 'an AI Agent for your assistance')
        .replace(/Dr\.?\s*Irfan['’]?s?\s*(?:friendly\s*)?(?:AI\s*)?(?:website\s*)?assistant/gi, 'an AI Agent for your assistance')
        .replace(/\b(?:an?\s+)?(?:friendly\s+)?AI\s+(?:website\s+)?assistant\b/gi, 'an AI Agent');
    } catch (err) {
      if (timer) clearTimeout(timer);
      throw err;
    }
  }

  /* ----------------------------------------------------------------
     STATE
  ---------------------------------------------------------------- */
  var retellClient = null;
  var callActive = false;
  var chatSeeded = false;
  var isBusy = false;
  var history = [];   // {role, text}

  function $(id) { return document.getElementById(id); }

  /* ----------------------------------------------------------------
     MOUNT HTML
  ---------------------------------------------------------------- */
  function mountHTML() {
    if ($('drw-fab')) return;

    var fab = document.createElement('div');
    fab.id = 'drw-fab';
    fab.innerHTML =
      '<button class="drw-btn drw-btn-call" id="drw-call-btn">🎙 AI call</button>' +
      '<button class="drw-btn drw-btn-chat" id="drw-chat-btn">💬 Chat</button>';

    var modal = document.createElement('div');
    modal.id = 'drw-call-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="drw-call-box">' +

      '<h4>Automated AI Wellbeing & Information Guide (Not Dr. Irfan Vahidy)</h4>' +
      '<div class="drw-call-subtitle">This automated AI provides general wellbeing and relaxation guidance only. It does not provide medical advice, diagnosis, or treatment Not for emergencies. In an emergency, call 000 (Australia). For crisis support, call Lifeline on 13 11 14.</div>' +
      '<div id="drw-call">“Do not share your name, Medicare number, or personal medical details during this call”</div>' +
      '<div class="drw-call-actions">' +
      '<button class="drw-cb-btn drw-cb-btn-primary" id="drw-start-btn">📞 Start Voice Call</button>' +
      '<button class="drw-cb-btn drw-cb-btn-danger"  id="drw-end-btn" style="display:none">🚫 End Call</button>' +
      '<button class="drw-cb-btn drw-cb-btn-ghost"   id="drw-close-call-btn">Close</button>' +
      '</div></div>';

    var panel = document.createElement('div');
    panel.id = 'drw-chat-panel';
    panel.setAttribute('role', 'complementary');
    panel.innerHTML =
      '<div class="drw-cp-head">' +
      '<div class="drw-cp-head-info">' +
      '<div class="drw-cp-title">AI Agent</div>' +
      '<div class="drw-cp-sub">Ask anything — medical or general</div>' +
      '</div>' +
      '<button class="drw-cp-close" id="drw-chat-close">&times;</button>' +
      '</div>' +
      '<div class="drw-cp-body" id="drw-chat-body"></div>' +
      '<div class="drw-cp-foot">' +
      '<div class="drw-cp-opts" id="drw-chat-opts"></div>' +
      '<div class="drw-cp-inp">' +
      '<input type="text" id="drw-chat-input" placeholder="Ask anything…" autocomplete="off">' +
      '<button class="drw-cp-inp-send" id="drw-chat-send">➤</button>' +
      '</div></div>';

    document.body.appendChild(fab);
    document.body.appendChild(modal);
    document.body.appendChild(panel);
    bindEvents();
  }

  /* ----------------------------------------------------------------
     EVENTS
  ---------------------------------------------------------------- */
  function bindEvents() {
    $('drw-call-btn').addEventListener('click', openCall);
    $('drw-chat-btn').addEventListener('click', openChat);
    $('drw-start-btn').addEventListener('click', startCallVoice);
    $('drw-end-btn').addEventListener('click', endCallVoice);
    $('drw-close-call-btn').addEventListener('click', closeCall);
    $('drw-call-modal').addEventListener('click', function (e) {
      if (e.target === $('drw-call-modal')) closeCall();
    });
    $('drw-chat-close').addEventListener('click', closeChat);
    $('drw-chat-send').addEventListener('click', sendChat);
    $('drw-chat-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) sendChat();
    });
  }

  /* ----------------------------------------------------------------
     CHAT UI
  ---------------------------------------------------------------- */
  function openChat() {
    var p = $('drw-chat-panel');
    if (!p) return;
    p.classList.add('open');
    if (!chatSeeded) { chatSeeded = true; seedWelcome(); }
    setTimeout(function () { var i = $('drw-chat-input'); if (i) i.focus(); }, 220);
  }
  function closeChat() { var p = $('drw-chat-panel'); if (p) p.classList.remove('open'); }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatRichText(text) {
    var html = escapeHtml(text);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/^###\s+(.+)$/gm, '<strong>$1</strong>');
    html = html.replace(/^\*\s+/gm, '• ');
    return html;
  }

  function addMsg(text, role) {
    var body = $('drw-chat-body');
    if (!body) return;
    var d = document.createElement('div');
    d.className = 'drw-msg ' + (role === 'usr' ? 'drw-msg-usr' : 'drw-msg-sys');
    d.style.whiteSpace = 'pre-wrap';
    if (role === 'usr') {
      d.textContent = text;
    } else {
      d.innerHTML = formatRichText(text);
    }
    body.appendChild(d);
    if (role === 'usr') {
      body.scrollTop = body.scrollHeight;
    } else {
      // Align the start of AI/system replies to the top of the chat viewport
      var msgTop = d.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
      body.scrollTop = Math.max(0, msgTop - 16);
    }
    history.push({ role: role, text: text });
  }

  function showTyping() {
    var body = $('drw-chat-body');
    if (!body || $('drw-typing')) return;
    var d = document.createElement('div');
    d.id = 'drw-typing';
    d.className = 'drw-msg drw-msg-sys drw-msg-typing';
    d.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
  }

  function hideTyping() {
    var el = $('drw-typing');
    if (el) el.remove();
  }

  function setOpts(opts) {
    var c = $('drw-chat-opts');
    if (!c) return;
    c.innerHTML = '';
    (opts || []).forEach(function (o) {
      var btn = document.createElement('button');
      btn.textContent = o.lbl || o;
      btn.addEventListener('click', function () {
        if (o.cb) { o.cb(); return; }
        addMsg(btn.textContent, 'usr');
        setOpts([]);
        process(btn.textContent, true);
      });
      c.appendChild(btn);
    });
  }

  function seedWelcome() {
    addMsg(
      'Hi! I’m an Automated AI Wellbeing & Information Guide (Not Dr. Irfan Vahidy).\n' +
      'General wellbeing & career information only — not medical advice. Please don’t share personal health details. In an emergency, call 000 (Australia) or Lifeline on 13 11 14.”\n'
    );
    setOpts([
      '👨‍⚕️ Who is Dr Irfan?',
      '🎓 Qualifications',
      '🌍 Career journey',
      '🧠 Mental health',
      '🫁 Breathing techniques'
    ]);
  }

  /* ----------------------------------------------------------------
     CORE PROCESS FUNCTION
  ---------------------------------------------------------------- */
  async function process(text, fromChip) {
    if (isBusy) return;
    var t = (text || '').trim();
    if (!t) return;

    // 1. Direct website KB match (quick chips + unambiguous Dr Irfan queries)
    var siteAnswer = matchSite(t, !!fromChip);
    if (siteAnswer) {
      addMsg(siteAnswer, 'sys');
      return;
    }

    // 2. Quick-chip medical topics (instant curated answers)
    if (fromChip) {
      var chipMed = matchMedical(t);
      if (chipMed) {
        addMsg(chipMed, 'sys');
        return;
      }
    }

    // 3. Gemini AI via Google Apps Script proxy
    if (!GEMINI_PROXY_URL) {
      var offlineMed = matchMedical(t);
      if (offlineMed) { addMsg(offlineMed, 'sys'); return; }
      addMsg(
        'Great question! For the most accurate answer, please consult Dr Irfan Vahidy or a qualified doctor.\n\n' +
        '🎙 Or use the AI voice call for instant 24/7 support.',
        'sys'
      );
      setOpts([{ lbl: '🎙 Start AI voice call', cb: function () { closeChat(); openCall(); } }]);
      return;
    }

    isBusy = true;
    var inp = $('drw-chat-input');
    var sendBtn = $('drw-chat-send');
    if (inp) inp.disabled = true;
    if (sendBtn) sendBtn.disabled = true;
    showTyping();

    try {
      var reply = await askGemini(t, history.slice(0, -1));
      hideTyping();
      addMsg(reply, 'sys');
    } catch (err) {
      hideTyping();
      var fallbackMed = matchMedical(t);
      if (fallbackMed) {
        addMsg(fallbackMed, 'sys');
      } else {
        addMsg(
          '⚠️ Couldn\'t reach the AI Agent right now (' + (err && err.message ? err.message : 'network error') + '). Please try again, or use the AI voice call button.',
          'sys'
        );
      }
    } finally {
      isBusy = false;
      if (inp) { inp.disabled = false; inp.focus(); }
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function sendChat() {
    var inp = $('drw-chat-input');
    if (!inp || isBusy) return;
    var v = inp.value.trim();
    if (!v) return;
    addMsg(v, 'usr');
    inp.value = '';
    setOpts([]);
    setTimeout(function () { process(v, false); }, 280);
  }

  /* ================================================================
     VOICE CALL  (Retell AI)
  ================================================================ */
  function setCallStatus(text, cls) {
    var el = $('drw-call-status');
    if (!el) return;
    el.textContent = text;
    el.className = cls || '';
  }

  function openCall() {
    var m = $('drw-call-modal'); if (!m) return;
    m.classList.add('open');
    setCallStatus('Ready to assist you 24/7.', '');
    var s = $('drw-start-btn'), e = $('drw-end-btn'), a = $('drw-call-avatar'), f = $('drw-call-btn');
    if (s) { s.style.display = 'inline-flex'; s.disabled = false; }
    if (e) e.style.display = 'none';
    if (a) a.classList.remove('ringing');
    if (f) f.classList.remove('calling');
  }

  function closeCall() {
    if (callActive) endCallVoice();
    var m = $('drw-call-modal'); if (m) m.classList.remove('open');
  }

  async function startCallVoice() {
    if (location.protocol === 'file:') {
      setCallStatus('⚠️ Serve via HTTP (Live Server) for mic access.', 'err'); return;
    }
    var s = $('drw-start-btn'), e = $('drw-end-btn'), f = $('drw-call-btn'), a = $('drw-call-avatar');
    setCallStatus('Connecting…', 'conn');
    if (s) s.disabled = true;

    try {
      var res = await fetch('https://api.retellai.com/v3/create-web-call', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + RETELL_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_id: RETELL_AGENT_ID })
      });
      var data = await res.json();

      if (!res.ok || !data.access_token) {
        setCallStatus(data.message ? '❌ ' + data.message : '❌ Failed to connect.', 'err');
        if (s) s.disabled = false; return;
      }
      if (!window.RetellWebClient) {
        setCallStatus('❌ SDK error. Refresh and try again.', 'err');
        if (s) s.disabled = false; return;
      }

      retellClient = new window.RetellWebClient();
      retellClient.on('call_started', function () {
        callActive = true; setCallStatus('🟢 Live – speak naturally.', 'live');
        if (s) s.style.display = 'none';
        if (e) e.style.display = 'inline-flex';
        if (f) f.classList.add('calling');
        if (a) a.classList.add('ringing');
      });
      retellClient.on('call_ended', function () {
        callActive = false; setCallStatus('Call ended. Thank you!', '');
        if (s) { s.style.display = 'inline-flex'; s.disabled = false; }
        if (e) e.style.display = 'none';
        if (f) f.classList.remove('calling');
        if (a) a.classList.remove('ringing');
        retellClient = null;
      });
      retellClient.on('error', function () {
        callActive = false; setCallStatus('❌ Connection lost.', 'err');
        if (s) { s.style.display = 'inline-flex'; s.disabled = false; }
        if (e) e.style.display = 'none';
        if (f) f.classList.remove('calling');
        if (a) a.classList.remove('ringing');
        retellClient = null;
      });
      await retellClient.startCall({ accessToken: data.access_token, callId: data.call_id, transport: data.transport, iceServers: data.ice_servers });
    } catch (err) {
      setCallStatus('❌ Mic or network error.', 'err');
      if (s) s.disabled = false;
    }
  }

  function endCallVoice() {
    if (retellClient) { try { retellClient.stopCall(); } catch (e) { } retellClient = null; }
    callActive = false;
    var f = $('drw-call-btn'), a = $('drw-call-avatar');
    if (f) f.classList.remove('calling');
    if (a) a.classList.remove('ringing');
  }

  /* ================================================================
     BOOT
  ================================================================ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountHTML);
  } else {
    mountHTML();
  }

  window.openCall = openCall;
  window.closeCall = closeCall;
  window.openChat = openChat;
  window.closeChat = closeChat;
  window.startCallVoice = startCallVoice;
  window.endCallVoice = endCallVoice;

})();
