/**
 * Dr Irfan Vahidy – Chat & Voice Widget (dr-chat-widget.js)
 *
 * Text chat:
 *   1. Answers questions about Dr Irfan from site knowledge base
 *   2. Answers medical / general health questions from expanded medical KB
 *   3. Falls back to Gemini gemini-3.1-flash-lite for any other topic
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
  var CLINIC_PHONE = '(07) 5594 5551';

  /*
   * Gemini API key for general questions (free – get yours in 30 sec at
   * https://aistudio.google.com/app/apikey  → "Create API key" → copy
   * Paste it below, replacing the empty string.
   */
  var GEMINI_KEY = 'AQ.Ab8RN6LeKNrOxnlgV4CXK00LZ4muP8bLzlMotc8qTK71Zlhg4A';
  var GEMINI_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite-preview',
    'gemini-3.6-flash',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest'
  ];

  /* ----------------------------------------------------------------
     ABOUT DR IRFAN – site knowledge base
  ---------------------------------------------------------------- */
  var SITE_KB = {
    about:
      'Dr Irfan Ahmad Vahidy is a General Practitioner at Emerald Lakes ' +
      'Medical Clinic, Carrara, Gold Coast QLD. He has 36 years of ' +
      'international medical experience across five countries: Pakistan, ' +
      'Zimbabwe, South Africa, UAE and Australia. He consults in both ' +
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
      'now at Emerald Lakes Medical Clinic, Carrara, Gold Coast',

    services:
      'Dr Irfan offers comprehensive general practice at Emerald Lakes ' +
      'Medical Clinic including:\n' +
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

    contact:
      'Emerald Lakes Medical Clinic\n' +
      'Location: Carrara, Gold Coast QLD, Australia\n' +
      'Phone: ' + CLINIC_PHONE + '\n\n' +
      'For appointments please call the clinic. Dr Irfan also offers a ' +
      '24/7 AI voice assistant – click "AI call" below.',

    languages:
      'Dr Irfan consults in both English and Urdu, making him an excellent ' +
      'choice for Urdu-speaking patients on the Gold Coast.'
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
        '👨‍⚕️ Dr Irfan manages chronic conditions including heart disease at ' +
        'Emerald Lakes Medical Clinic. Call ' + CLINIC_PHONE + ' to book.'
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
        'management at Emerald Lakes Medical Clinic, Carrara. Call ' + CLINIC_PHONE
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
        'Dr Irfan\'s core services. Call ' + CLINIC_PHONE + ' to book.'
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
        'chronic disease care. Call ' + CLINIC_PHONE + ' for an appointment.'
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
        'Call ' + CLINIC_PHONE + '.'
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
        '👨\u200d⚕️ Dr Irfan can assess breathing difficulties and provide ' +
        'personalised advice. Call ' + CLINIC_PHONE + '.'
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
        'at Emerald Lakes Medical Clinic. Call ' + CLINIC_PHONE + '.'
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
        '👨‍⚕️ Skin checks are one of Dr Irfan\'s areas of interest at Emerald ' +
        'Lakes Medical Clinic. Call ' + CLINIC_PHONE + ' to book your check.'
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
        '👨‍⚕️ To discuss any women\'s health concern with Dr Irfan, call ' +
        CLINIC_PHONE + '.'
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
        '👨‍⚕️ Call ' + CLINIC_PHONE + ' to book a men\'s health consultation ' +
        'with Dr Irfan at Emerald Lakes Medical Clinic.'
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
        'Book a mental health care plan at Emerald Lakes Medical Clinic, ' +
        CLINIC_PHONE + '.'
    },
    {
      keys: /vaccine|vaccination|immunis|flu.?shot|covid|booster/i,
      answer:
        '💉 Vaccinations & Immunisations\n\n' +
        'Dr Irfan\'s clinic provides a range of vaccinations including:\n' +
        '• Annual influenza (flu) vaccine\n' +
        '• COVID-19 boosters\n' +
        '• Travel vaccinations\n' +
        '• Childhood immunisation schedule\n' +
        '• Shingles (Zostavax) for over 60s\n\n' +
        '👨‍⚕️ Call Emerald Lakes Medical Clinic on ' + CLINIC_PHONE +
        ' to check what vaccinations are due or needed.'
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
        'preventive health plan. Call ' + CLINIC_PHONE + '.'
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
        'Call ' + CLINIC_PHONE + '.'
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
        'urinary conditions. Call ' + CLINIC_PHONE + '.'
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
        'blood tests. Call ' + CLINIC_PHONE + '.'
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
        '👨‍⚕️ If sleep problems are affecting your daily life, Dr Irfan can ' +
        'assess and refer for a sleep study if needed. Call ' + CLINIC_PHONE + '.'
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
      if (q.indexOf('contact & location') !== -1) return SITE_KB.contact;
      return null;
    }

    // Only match typed queries that clearly ask about Dr Irfan / Emerald Lakes Medical Clinic
    var asksAboutDoctor = /\b(dr\.?\s*irfan|irfan\s*vahidy|vahidy|his\s+(qualifications?|career|journey|philosophy|background|languages?|clinic|services?))\b/i.test(q);
    var asksAboutThisClinic = /\b(emerald\s*lakes|this\s+clinic|your\s+clinic|dr\.?\s*(irfan|vahidy).*(clinic|phone|number|address|location))\b/i.test(q);

    if (/^(who is|tell me about|about)\s+(dr\.?\s*irfan|vahidy|the doctor|dr)\b/i.test(q)) return SITE_KB.about;
    if (/^(what are )?(dr\.?\s*irfan'?s?|his)\s+qualifications?\??$/i.test(q) || /\b(fracgp|frcs|amc certificate)\b/i.test(q)) return SITE_KB.qualifications;
    if (asksAboutDoctor && /\b(career|journey|countries|five countries|background|history)\b/i.test(q)) return SITE_KB.journey;
    if (asksAboutDoctor && /\b(service|treat|offer|areas of interest|special)\b/i.test(q)) return SITE_KB.services;
    if (asksAboutDoctor && /\b(philosoph|approach)\b/i.test(q)) return SITE_KB.philosophy;
    if (asksAboutDoctor && /\b(language|urdu|english|speak)\b/i.test(q)) return SITE_KB.languages;
    if (asksAboutThisClinic || (asksAboutDoctor && /\b(phone|contact|address|location|where|reach|call)\b/i.test(q))) return SITE_KB.contact;

    return null;
  }

  function matchMedical(t) {
    for (var i = 0; i < MED_KB.length; i++) {
      if (MED_KB[i].keys.test(t)) return MED_KB[i].answer;
    }
    return null;
  }

  /* ----------------------------------------------------------------
     GEMINI  API  (for website Q&A + general ChatGPT-like questions)
  ---------------------------------------------------------------- */
  async function askGemini(userMsg, rawHistory) {
    var SYSTEM =
      'You are a friendly, intelligent AI assistant on Dr Irfan Ahmad Vahidy\'s website (acting like ChatGPT for general questions, and answering accurately from Dr Irfan\'s website info when asked about him).\n\n' +
      'WEBSITE KNOWLEDGE ABOUT DR IRFAN VAHIDY:\n' +
      '- Full Name: Dr Irfan Ahmad Vahidy\n' +
      '- Role: General Practitioner (GP) at Emerald Lakes Medical Clinic, Carrara, Gold Coast, Queensland, Australia (Phone: ' + CLINIC_PHONE + ')\n' +
      '- Experience: 36 years in medicine across 5 countries and 3 continents; speaks 2 languages (English and Urdu).\n' +
      '- Qualifications & Milestones: MBBS from University of the Punjab, Lahore (1990); FRCS (Fellow of the Royal College of Surgeons, Glasgow); Surgical training in South Africa including Johannesburg Hospital; Australian career starting in Richmond & Gosford Hospital; AMC Certificate (2008); Fellowship of the RACGP / FRACGP (2012).\n' +
      '- Career Journey (9 chapters): (1) 1990 MBBS University of the Punjab, Lahore; (2) Lahore, Pakistan; (3) Harare, Zimbabwe; (4) South Africa (Johannesburg Hospital); (5) Dubai, UAE; (6) Richmond & Gosford Hospital, Australia; (7) 2008 AMC Certificate; (8) 2012 FRACGP Fellowship; (9) Today at Emerald Lakes Medical Clinic, Carrara, Gold Coast.\n' +
      '- Philosophy: Believes in listening carefully to patients, explaining conditions in simple terms, and working together to build a plan that suits each person.\n' +
      '- Care & Areas of Interest: Comprehensive and personalised healthcare, preventive health and screening, ongoing and chronic condition management, women\'s and men\'s health, support through acute illness, long-term relationships with families, general medicine, childhood health, skin checks, chronic diseases, minor procedures.\n\n' +
      'RULES:\n' +
      '1. If the user asks about Dr Irfan Vahidy, his background, career, qualifications, clinic, or services, answer using the website facts above.\n' +
      '2. For any other question (medical, general knowledge, tech, pets, everyday questions, etc.), answer helpfully, clearly, and naturally like ChatGPT — do NOT force it back to Emerald Lakes Medical Clinic unless relevant.\n' +
      '3. For personal health/medical questions, provide accurate general educational information and add a brief reminder to consult a doctor (such as Dr Irfan or their GP) for personal medical advice.\n' +
      '4. Keep responses clear, well-structured, and concise (around 60-200 words unless more detail is asked). Avoid excessive markdown formatting.';

    // Build contents starting from the first user message
    var mapped = (rawHistory || []).map(function (m) {
      return { role: m.role === 'usr' ? 'user' : 'model', parts: [{ text: m.text }] };
    });
    var firstUserIdx = -1;
    for (var i = 0; i < mapped.length; i++) {
      if (mapped[i].role === 'user') { firstUserIdx = i; break; }
    }
    var contents = firstUserIdx >= 0 ? mapped.slice(firstUserIdx).slice(-8) : [];
    contents.push({ role: 'user', parts: [{ text: userMsg }] });

    var lastErr = null;
    for (var m = 0; m < GEMINI_MODELS.length; m++) {
      var model = GEMINI_MODELS[m];
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + GEMINI_KEY;
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 18000) : null;

      try {
        var resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM }] },
            contents: contents,
            generationConfig: { maxOutputTokens: 600, temperature: 0.7 }
          })
        });
        if (timer) clearTimeout(timer);

        if (!resp.ok) {
          var errBody = await resp.json().catch(function () { return {}; });
          lastErr = new Error((errBody.error && errBody.error.message) || 'HTTP ' + resp.status);
          // Retry next model on 404 / 429 / 500 / 503
          if (resp.status === 404 || resp.status === 429 || resp.status >= 500) continue;
          throw lastErr;
        }

        var d = await resp.json();
        var text = d.candidates && d.candidates[0] && d.candidates[0].content &&
          d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
        if (text) return text.trim();
      } catch (err) {
        if (timer) clearTimeout(timer);
        lastErr = err;
        // Try next model on network/abort/transient failure
        continue;
      }
    }

    throw lastErr || new Error('All models failed');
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
      '<div class="drw-call-avatar" id="drw-call-avatar">' +
      '<img src="images/drirfan.png" alt="Dr Irfan Vahidy" onerror="this.style.display=\'none\';this.parentElement.textContent=\'🩺\'">' +
      '</div>' +
      '<h3>Dr Irfan Vahidy</h3>' +
      '<div class="drw-call-subtitle">AI Assistant · Emerald Lakes Medical</div>' +
      '<div id="drw-call-status">Ready to assist you 24/7.</div>' +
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
      '<div class="drw-cp-head-avatar"><img src="images/drirfan.png" alt="Dr Irfan" onerror="this.style.display=\'none\'"></div>' +
      '<div class="drw-cp-head-info">' +
      '<div class="drw-cp-title">Dr Irfan\'s Assistant</div>' +
      '<div class="drw-cp-sub">Ask anything — medical, general or about Dr Irfan</div>' +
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
    body.scrollTop = body.scrollHeight;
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
      'Hi! I\'m Dr Irfan\'s AI assistant. I can answer:\n' +
      '• Questions about Dr Irfan, his career and the clinic\n' +
      '• Medical & health questions (Mental health, breathing techniques and more...)\n' +
      '• Any general question — just ask!\n\n' +
      'What would you like to know?',
      'sys'
    );
    setOpts([
      '👨‍⚕️ Who is Dr Irfan?',
      '🎓 Qualifications',
      '🌍 Career journey',
      '🧠 Mental health',
      '🫁 Breathing techniques',
      '📞 Contact & location'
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

    // 3. Gemini AI (answers nuanced site questions, medical questions, and general ChatGPT-style queries)
    if (!GEMINI_KEY) {
      var offlineMed = matchMedical(t);
      if (offlineMed) { addMsg(offlineMed, 'sys'); return; }
      addMsg(
        'Great question! For the most accurate answer, please consult Dr Irfan directly.\n\n' +
        '📞 Call Emerald Lakes Medical Clinic: ' + CLINIC_PHONE + '\n' +
        '🎙 Or use the AI voice call for instant 24/7 assistance.',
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
          '⚠️ Couldn\'t reach the AI right now (' + (err && err.message ? err.message : 'network error') + '). Please try again, or:\n' +
          '📞 Call ' + CLINIC_PHONE + '\n🎙 Use the AI voice call button',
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
