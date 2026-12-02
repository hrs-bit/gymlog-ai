const KEY='gymlog-data-v1';let data=JSON.parse(localStorage.getItem(KEY)||'{"workouts":[],"weights":[],"measurements":[],"routines":[]}');const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));render()};const today=()=>new Date().toISOString().slice(0,10);document.querySelector('#weightDate').value=today();document.querySelector('#measureDate').value=today();
function closeMoreDrawer(){const drawer=document.querySelector('#moreDrawer'),backdrop=document.querySelector('#drawerBackdrop'),toggle=document.querySelector('#menuToggle');if(drawer){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true')}if(backdrop)backdrop.hidden=true;if(toggle)toggle.setAttribute('aria-expanded','false')}
function openMoreDrawer(){const drawer=document.querySelector('#moreDrawer'),backdrop=document.querySelector('#drawerBackdrop'),toggle=document.querySelector('#menuToggle');if(drawer){drawer.classList.add('open');drawer.setAttribute('aria-hidden','false')}if(backdrop)backdrop.hidden=false;if(toggle)toggle.setAttribute('aria-expanded','true');document.querySelector('#closeDrawer')?.focus()}
function nav(view){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===view));document.querySelectorAll('.nav,.drawer-link').forEach(x=>x.classList.toggle('active',x.dataset.view===view));closeMoreDrawer();window.scrollTo(0,0)}
document.querySelectorAll('[data-view],[data-go]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.view||b.dataset.go)));
document.querySelector('#menuToggle')?.addEventListener('click',()=>{const drawer=document.querySelector('#moreDrawer');drawer?.classList.contains('open')?closeMoreDrawer():openMoreDrawer()});
document.querySelector('#closeDrawer')?.addEventListener('click',closeMoreDrawer);
document.querySelector('#drawerBackdrop')?.addEventListener('click',closeMoreDrawer);
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMoreDrawer()});
function addExercise(name=''){const box=document.createElement('div');box.className='exercise';box.innerHTML=`<div class="exercisehead"><strong>Exercise</strong><button class="remove" type="button">Remove</button></div><label>Name<input class="ename" placeholder="e.g. Squat" value="${name.replaceAll('"','&quot;')}" required></label><div class="grid"><label>Sets<input class="sets" type="number" min="1" value="3"></label><label>Reps<input class="reps" type="number" min="1" value="10"></label><label>Kg<input class="kg" type="number" step="0.5" min="0" value="0"></label><label>Rest (s)<input class="rest" type="number" min="0" value="90"></label></div>`;box.querySelector('.remove').onclick=()=>box.remove();document.querySelector('#exerciseRows').append(box)}addExercise();document.querySelector('#addExercise').onclick=()=>addExercise();
document.querySelector('#workoutForm').addEventListener('submit',e=>{e.preventDefault();const exercises=[...document.querySelectorAll('.exercise')].map(x=>({name:x.querySelector('.ename').value,sets:+x.querySelector('.sets').value,reps:+x.querySelector('.reps').value,kg:+x.querySelector('.kg').value,rest:+x.querySelector('.rest').value}));if(!exercises.length)return;data.workouts.unshift({id:Date.now(),date:today(),name:document.querySelector('#workoutName').value,notes:document.querySelector('#workoutNotes').value,exercises});document.querySelector('#workoutName').value='';document.querySelector('#workoutNotes').value='';document.querySelector('#exerciseRows').innerHTML='';addExercise();save();nav('history');});
document.querySelector('#weightForm').addEventListener('submit',e=>{e.preventDefault();data.weights.unshift({date:document.querySelector('#weightDate').value,kg:+document.querySelector('#weightInput').value});data.weights.sort((a,b)=>b.date.localeCompare(a.date));save();e.target.reset();document.querySelector('#weightDate').value=today()});document.querySelector('#measureForm').addEventListener('submit',e=>{e.preventDefault();const m={date:document.querySelector('#measureDate').value};['waist','chest','arms','thighs'].forEach(k=>{const v=document.querySelector('#'+k).value;if(v)m[k]=+v});data.measurements.unshift(m);data.measurements.sort((a,b)=>b.date.localeCompare(a.date));save();e.target.reset();document.querySelector('#measureDate').value=today()});document.querySelector('#routineForm').addEventListener('submit',e=>{e.preventDefault();data.routines.push({name:document.querySelector('#routineName').value,exercises:document.querySelector('#routineExercises').value.split('\n').map(x=>x.trim()).filter(Boolean)});e.target.reset();save()});
function fmtDate(d){return new Date(d+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}function render(){const w=data.workouts;document.querySelector('#totalSessions').textContent=w.length;const month=today().slice(0,7);document.querySelector('#monthCount').textContent=w.filter(x=>x.date.startsWith(month)).length;document.querySelector('#latestWeight').textContent=data.weights[0]?data.weights[0].kg+' kg':'—';let dates=[...new Set(w.map(x=>x.date))].sort().reverse(),streak=0,day=new Date();day.setHours(0,0,0,0);let check=today();if(!dates.includes(check)){day.setDate(day.getDate()-1);check=day.toISOString().slice(0,10)}while(dates.includes(check)){streak++;day.setDate(day.getDate()-1);check=day.toISOString().slice(0,10)}document.querySelector('#streak').textContent=streak+(streak===1?' day':' days');document.querySelector('#recent').innerHTML=w.slice(0,3).map(item=>workoutHTML(item)).join('')||'<div class="empty">No workouts logged yet.</div>';document.querySelector('#historyList').innerHTML=w.map(item=>workoutHTML(item,true)).join('')||'<div class="empty">Your sessions will appear here.</div>';document.querySelector('#weightHistory').innerHTML=data.weights.map(x=>`<div class="entry"><strong>${x.kg} kg</strong><small>${fmtDate(x.date)}</small></div>`).join('')||'<div class="empty">No weight entries yet.</div>';document.querySelector('#measureHistory').innerHTML=data.measurements.map(x=>`<div class="entry"><strong>${fmtDate(x.date)}</strong><small>${['waist','chest','arms','thighs'].filter(k=>x[k]).map(k=>k+': '+x[k]+' cm').join(' · ')||'No measurements'}</small></div>`).join('')||'<div class="empty">No measurements saved.</div>';document.querySelector('#routineList').innerHTML=data.routines.map((r,i)=>`<div class="card routine"><div><strong>${r.name}</strong><div class="muted">${r.exercises.join(', ')}</div></div><button onclick="loadRoutine(${i})">Use</button></div>`).join('')||'<div class="empty">Create a routine to reuse your workouts.</div>'}function workoutHTML(x,full=false){return `<div class="entry"><strong>${x.name} · ${fmtDate(x.date)}</strong><small>${x.exercises.map(e=>`${e.name}: ${e.sets}×${e.reps} @ ${e.kg} kg`).join(' · ')}</small>${full&&x.notes?`<small>Notes: ${x.notes}</small>`:''}</div>`}window.loadRoutine=i=>{const r=data.routines[i];nav('workout');document.querySelector('#workoutName').value=r.name;document.querySelector('#exerciseRows').innerHTML='';r.exercises.forEach(x=>addExercise(x));};document.querySelector('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gymlog-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href)};render();
if('serviceWorker' in navigator && location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').catch(console.error)}
// Equipment-based weekly plan generator
const defaultEquipment=['Chest Press Machine','Pec Deck / Chest Fly','Lat Pulldown','Seated Row','Shoulder Press Machine','Lateral Raise Machine','Cable Machine','Smith Machine','Leg Press','Leg Extension','Leg Curl','Hip Abductor','Hip Adductor','Calf Raise','Dumbbells','Barbell','Treadmill','Elliptical','Pull-up Bar'];
data.equipment=data.equipment||defaultEquipment;data.selectedEquipment=data.selectedEquipment||[];data.generatedPlan=data.generatedPlan||null;

window.addPlanExercise=name=>{const day=data.generatedPlan?.days.find(d=>d.name===name);if(!day)return;const exercise=prompt('Exercise name to add to '+name+':');if(!exercise||!exercise.trim())return;day.exercises.push({name:exercise.trim(),sets:3,reps:10,kg:0,rest:90});localStorage.setItem(KEY,JSON.stringify(data));renderPlan();};
function equipmentUI(){const choices=document.querySelector('#equipmentChoices');if(!choices)return;choices.innerHTML=data.equipment.map((e,i)=>`<label><input type="checkbox" data-eq="${i}" ${data.selectedEquipment.includes(e)?'checked':''}>${e}</label>`).join('');choices.querySelectorAll('[data-eq]').forEach(c=>c.onchange=()=>{const e=data.equipment[+c.dataset.eq];if(c.checked&&!data.selectedEquipment.includes(e))data.selectedEquipment.push(e);if(!c.checked)data.selectedEquipment=data.selectedEquipment.filter(x=>x!==e);localStorage.setItem(KEY,JSON.stringify(data));});}
document.querySelector('#addEquipment').onclick=()=>{const inp=document.querySelector('#customEquipment'),v=inp.value.trim();if(v&&!data.equipment.some(x=>x.toLowerCase()===v.toLowerCase())){data.equipment.push(v);inp.value='';save();equipmentUI();}};
function chooseExercise(eq,targets){const match=(needle)=>eq.some(x=>x.toLowerCase().includes(needle.toLowerCase()));const pick=(arr)=>arr.filter(x=>match(x[0]));const out=[];targets.forEach(t=>{let ps=pick(t.options);ps.slice(0,2).forEach(p=>out.push({name:p[1],sets:t.sets,reps:t.reps,kg:0,rest:90}));});return out;}
const templates={
Chest:{sets:3,reps:10,options:[['chest press','Chest Press Machine'],['pec deck','Pec Deck / Chest Fly'],['cable','Cable Chest Fly'],['dumbbell','Dumbbell Press'],['smith','Smith Machine Bench Press'],['barbell','Barbell Bench Press'],['dumbbell','Dumbbell Incline Press'],['cable','Cable Chest Press'],['pec deck','Pec Deck Fly'],['chest press','Single-Arm Chest Press']]},
Back:{sets:3,reps:10,options:[['lat pulldown','Lat Pulldown'],['seated row','Seated Row'],['pull-up','Pull-ups'],['cable','Cable Row'],['dumbbell','Dumbbell Row'],['barbell','Barbell Row'],['pull-up','Assisted Pull-up'],['seated row','Single-Arm Seated Row'],['lat pulldown','Neutral-Grip Pulldown']]},
Shoulders:{sets:3,reps:12,options:[['shoulder press','Shoulder Press Machine'],['lateral raise','Lateral Raise Machine'],['dumbbell','Dumbbell Shoulder Press'],['cable','Cable Lateral Raise'],['dumbbell','Dumbbell Lateral Raise'],['barbell','Barbell Overhead Press'],['smith','Smith Machine Shoulder Press'],['cable','Face Pull']]},
Legs:{sets:3,reps:10,options:[['leg press','Leg Press'],['smith','Smith Machine Squat'],['barbell','Barbell Squat'],['dumbbell','Dumbbell Squat'],['leg press','Single-Leg Press'],['smith','Smith Machine Split Squat'],['barbell','Barbell Front Squat'],['leg extension','Leg Extension'],['hip abductor','Hip Abductor']]},
Hamstrings:{sets:3,reps:12,options:[['leg curl','Leg Curl'],['barbell','Romanian Deadlift'],['dumbbell','Dumbbell Romanian Deadlift'],['leg curl','Lying Leg Curl'],['leg curl','Seated Leg Curl'],['barbell','Barbell Deadlift'],['smith','Smith Machine Romanian Deadlift']]},
Arms:{sets:3,reps:12,options:[['cable','Cable Triceps Pushdown'],['dumbbell','Dumbbell Curl'],['barbell','Barbell Curl'],['cable','Cable Curl'],['cable','Overhead Cable Triceps Extension'],['dumbbell','Hammer Curl'],['dumbbell','Overhead Dumbbell Triceps Extension'],['barbell','EZ-Bar Curl']]},
Glutes:{sets:3,reps:12,options:[['hip abductor','Hip Abductor'],['smith','Smith Machine Hip Thrust'],['dumbbell','Dumbbell Hip Thrust'],['leg press','Leg Press (glute emphasis)'],['smith','Smith Machine Glute Bridge'],['cable','Cable Kickback'],['dumbbell','Dumbbell Bulgarian Split Squat']]},
Core:{sets:3,reps:15,options:[['cable','Cable Crunch'],['treadmill','Plank'],['dumbbell','Weighted Crunch'],['smith','Plank'],['dumbbell','Russian Twist'],['cable','Cable Woodchop'],['treadmill','Mountain Climbers']]}
};
const splits={3:[['Full Body A',['Legs','Chest','Back','Core']],['Full Body B',['Hamstrings','Shoulders','Arms','Core']],['Full Body C',['Legs','Chest','Back','Glutes']]],4:[['Upper A',['Chest','Back','Shoulders','Arms']],['Lower A',['Legs','Hamstrings','Glutes','Core']],['Upper B',['Chest','Back','Shoulders','Arms']],['Lower B',['Legs','Hamstrings','Glutes','Core']]],5:[['Chest & Triceps',['Chest','Shoulders','Arms']],['Back & Biceps',['Back','Arms','Core']],['Legs',['Legs','Hamstrings','Glutes','Core']],['Shoulders & Arms',['Shoulders','Arms']],['Full Body',['Chest','Back','Legs','Core']]],6:[['Push',['Chest','Shoulders','Arms']],['Pull',['Back','Arms','Core']],['Legs',['Legs','Hamstrings','Glutes','Core']],['Push 2',['Chest','Shoulders','Arms']],['Pull 2',['Back','Arms','Core']],['Legs 2',['Legs','Hamstrings','Glutes','Core']]]};
document.querySelector('#generatePlan').onclick=()=>{const eq=data.selectedEquipment;if(!eq.length){alert('Select at least one machine or equipment first.');return;}const n=+document.querySelector('#trainingDays').value;const days=splits[n];const plan=days.map(([name,groups])=>{let exercises=[];groups.forEach(g=>{const target=templates[g];const chosen=chooseExercise(eq,[target]);if(chosen.length)exercises.push(...chosen);});if(!exercises.length)exercises=[{name:'No matching equipment for this workout focus — add equipment or adjust selections',sets:0,reps:0,kg:0,rest:0}];return{name,exercises};});data.generatedPlan={days:plan,created:today(),equipment:[...eq]};localStorage.setItem(KEY,JSON.stringify(data));renderPlan();};
function renderPlan(){const el=document.querySelector('#generatedPlan');if(!el)return;const p=data.generatedPlan;if(!p){el.innerHTML='<div class="empty">Select your equipment to generate a plan.</div>';return;}el.innerHTML=`<div class="card"><h3>Your ${p.days.length}-day plan</h3><small class="muted">Generated using ${p.equipment.join(', ')}</small>${p.days.map(d=>`<div class="plan-day"><h3>${d.name}</h3>${d.exercises.map(e=>`<div class="entry"><strong>${e.name}</strong><small>${e.sets} sets × ${e.reps} reps · ${e.rest}s rest</small></div>`).join('')}<button class="secondary" onclick="addPlanExercise('${d.name.replaceAll("'","\\'")}')">+ Add exercise manually</button><button class="secondary" onclick="usePlanDay('${d.name.replaceAll("'","\\'")}')">Edit & log this workout</button></div>`).join('')}</div>`;}
window.usePlanDay=name=>{const day=data.generatedPlan?.days.find(d=>d.name===name);if(!day)return;nav('workout');document.querySelector('#workoutName').value=name;document.querySelector('#exerciseRows').innerHTML='';day.exercises.forEach(e=>addExercise(e.name));const rows=[...document.querySelectorAll('.exercise')];day.exercises.forEach((e,i)=>{rows[i].querySelector('.sets').value=e.sets;rows[i].querySelector('.reps').value=e.reps;rows[i].querySelector('.rest').value=e.rest;});};
equipmentUI();renderPlan();

// Optional AI coach. Workout tracking remains fully usable when AI is unconfigured/offline.
const AI_CONFIG_KEY = 'gymlog-ai-config-v1';
const AI_CONFIG = (() => { try { return JSON.parse(localStorage.getItem(AI_CONFIG_KEY) || '{}'); } catch { return {}; } })();
let aiBusy = false;
const aiChatEl = document.querySelector('#aiChat');
const aiStatusEl = document.querySelector('#aiStatus');
const aiConfigStatusEl = document.querySelector('#aiConfigStatus');

function renderAIChat() {
  if (!aiChatEl) return;
  aiChatEl.replaceChildren();
  const messages = Array.isArray(data.aiChat) ? data.aiChat.slice(-40) : [];
  if (!messages.length) {
    const empty = document.createElement('div');
    empty.className = 'chat-empty';
    empty.textContent = 'Ask about your training, your plan or an exercise.';
    aiChatEl.append(empty);
    return;
  }
  for (const item of messages) {
    const bubble = document.createElement('div');
    bubble.className = `chat-message ${item.role === 'user' ? 'user' : 'assistant'}${item.error ? ' error' : ''}`;
    bubble.textContent = String(item.content || '');
    aiChatEl.append(bubble);
  }
  aiChatEl.scrollTop = aiChatEl.scrollHeight;
}

function updateAIConfigStatus() {
  if (!aiConfigStatusEl) return;
  const configured = Boolean(AI_CONFIG.endpoint && AI_CONFIG.token);
  aiConfigStatusEl.textContent = configured
    ? 'AI connection saved on this device. The provider key remains in your Cloudflare Worker.'
    : 'AI is not configured yet. Your tracker works without it.';
  const endpointInput = document.querySelector('#aiEndpoint');
  const tokenInput = document.querySelector('#aiToken');
  if (endpointInput) endpointInput.value = AI_CONFIG.endpoint || '';
  if (tokenInput) tokenInput.value = AI_CONFIG.token || '';
}

function buildTrainingContext() {
  return {
    goal: data.goal || 'Not specified',
    selectedEquipment: data.selectedEquipment || [],
    weeklyPlan: data.generatedPlan || null,
    recentWorkouts: (data.workouts || []).slice(0, 20).map(w => ({
      date: w.date, name: w.name,
      exercises: (w.exercises || []).map(e => ({ name: e.name, sets: e.sets, reps: e.reps, weightKg: e.kg, restSeconds: e.rest }))
    })),
    recentBodyWeight: (data.weights || []).slice(0, 8),
    recentMeasurements: (data.measurements || []).slice(0, 5)
  };
}

function setAIStatus(message) {
  if (aiStatusEl) aiStatusEl.textContent = message;
}

const saveAIConfigButton = document.querySelector('#saveAIConfig');
if (saveAIConfigButton) saveAIConfigButton.addEventListener('click', () => {
  const endpoint = document.querySelector('#aiEndpoint').value.trim().replace(/\/$/, '');
  const token = document.querySelector('#aiToken').value.trim();
  let valid = false;
  try { const url = new URL(endpoint); valid = url.protocol === 'https:'; } catch { /* invalid URL */ }
  if (!valid || !token) {
    setAIStatus('Enter a valid HTTPS Worker URL and your personal access token.');
    return;
  }
  AI_CONFIG.endpoint = endpoint;
  AI_CONFIG.token = token;
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(AI_CONFIG));
  updateAIConfigStatus();
  setAIStatus('Connection settings saved. Send a test question to check the gateway.');
});

const aiForm = document.querySelector('#aiChatForm');
if (aiForm) aiForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (aiBusy) return;
  const messageInput = document.querySelector('#aiMessage');
  const message = messageInput.value.trim();
  if (!message) return;
  if (!AI_CONFIG.endpoint || !AI_CONFIG.token) {
    setAIStatus('Configure the Cloudflare Worker URL and personal access token first.');
    return;
  }
  aiBusy = true;
  const sendButton = document.querySelector('#sendAI');
  sendButton.disabled = true;
  sendButton.textContent = 'Thinking…';
  messageInput.value = '';
  data.aiChat = Array.isArray(data.aiChat) ? data.aiChat : [];
  data.aiChat.push({ role: 'user', content: message, at: new Date().toISOString() });
  renderAIChat();
  save();
  setAIStatus(document.querySelector('#includeTrainingData').checked
    ? 'Sending your message and selected training summary to the AI provider…'
    : 'Sending your message only. Training history is not included.');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const payload = { message };
    if (document.querySelector('#includeTrainingData').checked) payload.context = buildTrainingContext();
    const response = await fetch(AI_CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${AI_CONFIG.token}` },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    let result = {};
    try { result = await response.json(); } catch { /* handled below */ }
    if (!response.ok) throw new Error(result.error || `AI gateway error (${response.status}).`);
    if (typeof result.reply !== 'string' || !result.reply.trim()) throw new Error('The AI returned an empty response.');
    data.aiChat.push({ role: 'assistant', content: result.reply.trim(), at: new Date().toISOString() });
    data.aiChat = data.aiChat.slice(-40);
    save();
    renderAIChat();
    setAIStatus(`Response received from ${result.model || 'the configured AI model'}. Check recommendations before following them.`);
  } catch (error) {
    const messageText = error.name === 'AbortError'
      ? 'The AI request timed out. Check your connection and try again.'
      : (error.message || 'AI request failed.');
    data.aiChat.push({ role: 'assistant', content: `Could not get an AI response: ${messageText}`, error: true, at: new Date().toISOString() });
    data.aiChat = data.aiChat.slice(-40);
    save();
    renderAIChat();
    setAIStatus('AI unavailable. Your workout records remain saved locally.');
  } finally {
    clearTimeout(timeout);
    aiBusy = false;
    sendButton.disabled = false;
    sendButton.textContent = 'Send to AI Coach';
  }
});

document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => {
  const messageInput = document.querySelector('#aiMessage');
  messageInput.value = button.dataset.prompt || '';
  messageInput.focus();
}));
const clearAIChatButton = document.querySelector('#clearAIChat');
if (clearAIChatButton) clearAIChatButton.addEventListener('click', () => {
  if (!confirm('Delete the saved GymLog AI conversation on this device?')) return;
  data.aiChat = [];
  save();
  renderAIChat();
  setAIStatus('AI conversation cleared from this device.');
});
updateAIConfigStatus();
renderAIChat();
