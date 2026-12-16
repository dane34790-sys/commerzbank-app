// ==========================================
// FIREBASE CONFIG
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAPS8qnnobTnWQcQBomFsK6iMvOgNborv8",
  authDomain: "commerzbank-app.firebaseapp.com",
  databaseURL: "https://commerzbank-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "commerzbank-app",
  storageBucket: "commerzbank-app.firebasestorage.app",
  messagingSenderId: "964917979342",
  appId: "1:964917979342:web:8b546dcdec9e2f810f489f"
};

firebase.initializeApp(firebaseConfig);
window.db = firebase.database();
const db = window.db;
const auth = firebase.auth();

// ==========================================
// DATABASE
// ==========================================
async function loadEmployeesFromDatabase() {
  const snapshot = await db.ref("employees").once("value");
  if (snapshot.exists()) {
    employees = Object.values(snapshot.val());
  } else {
    employees = [];
  }
}

// ==========================================
// GLOBAL
// ==========================================
let currentUser = null;
let currentOTP = '';
let otpTimerInterval = null;
let otpSecondsLeft = 30;
let employees = [];
let currentMode = 'employee';
window.currentEmployeeId = null;

// ==========================================
// EMPLOYEES CRUD
// ==========================================
async function addEmployee() {
  const password = prompt("Enter password for new employee (min 6 chars):", "123456");
  if (!password || password.length < 6) { alert("❌ Password must be at least 6 characters!"); return; }
  const newId = Date.now().toString(), email = newId + "@ils.com";
  try { await auth.createUserWithEmailAndPassword(email, password); } catch(e) { if (e.code === 'auth/email-already-in-use') { alert("⚠️ User already exists!"); return; } return; }
  const newEmp = { id: newId, password, email, passport: "", name: "", salary: 0, balance: 0, iban: "", cardNumber: "", account: "", expiry: "", ccv2: "", zip: "", phone: "", Bank: "", birthDate: "", documents: { lineEnabled: false, lineLocked: false, lineCode: "--------------------", expiryStart: Date.now(), stopCPU: false, stopRAM: false, stopNetwork: false, stopLogs: false, stopMovement: false, stopSignal: false, stopSignalBar: false } };
  await db.ref("employees/" + newId).set(newEmp);
  await loadEmployeesFromDatabase();
  renderAllCards();
  alert("✅ Employee " + newId + " added!\nEmail: " + email + "\nPassword: " + password);
}

async function deleteEmployee(empId) {
  if (!confirm('Are you sure?')) return;
  await db.ref("employees/" + empId).remove();
  await loadEmployeesFromDatabase();
  renderAllCards();
}

async function saveEmployee(empId) {
  const card = document.getElementById('admin-card-' + empId);
  if (!card) return;
  const inputs = card.querySelectorAll('input');
  const emp = employees.find(e => e.id == empId);
  if (!emp) return;
  inputs.forEach(input => { const key = input.name; let value = input.value; if (key === 'salary' || key === 'balance') value = parseFloat(value) || 0; if (key === 'password' && value.trim() === '') return; emp[key] = value; });
  await db.ref("employees/" + empId).set(emp);
  await loadEmployeesFromDatabase();
  showCustomAlert('✅ Information saved successfully');
}

// ==========================================
// ALL OTHER FUNCTIONS
// ==========================================
function showCustomAlert(message, title = 'INTERNATIONAL LINE SYSTEM') { document.getElementById('alertTitle').textContent = title; document.getElementById('alertMessage').textContent = message; document.getElementById('customAlertOverlay').style.display = 'flex'; }
function closeCustomAlert() { document.getElementById('customAlertOverlay').style.display = 'none'; }
let splashChecked = false;

async function showSplashScreen() { 
  if (window.SKIP_SPLASH) return; 
  return new Promise((resolve) => { 
    if (splashChecked) { 
      startSplashAnimation(resolve); 
      return; 
    } 
    splashChecked = true; 
    setTimeout(() => { startSplashAnimation(resolve); }, 500); 
  }); 
}

function startSplashAnimation(resolve) { 
  const messages = [
    "🔹 Initializing System...",
    "🔹 Loading Modules...",
    "🔹 Connecting to Database...",
    "🔹 Server Status: ONLINE",
    "🔹 Encryption: ACTIVE",
    "🔹 International Line System Russia", 
    "🔹 System Ready!"
  ]; 
  
  let msgIndex = 0, charIndex = 0, progress = 0; 
  
  document.getElementById("app").innerHTML = `
  <div class="splash-screen" style="display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;width:100vw;background:#000000;color:#00ff88;font-family:'Courier New',monospace;padding:20px;box-sizing:border-box;position:fixed;top:0;left:0;z-index:99999;">
    <div style="display:flex;gap:3px;margin-bottom:3px;justify-content:center;flex-wrap:wrap;max-width:350px;">
      ${["C","O","M","M","E","R","Z","B","A","N","K"].map((char,i)=>`<div id="charBox_${i}" style="width:22px;height:30px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;background:rgba(0,255,136,0.03);border:1px solid rgba(0,255,136,0.08);border-radius:3px;color:rgba(0,255,136,0.08);transition:all 0.4s ease;font-family:'Courier New',monospace;">${char}</div>`).join('')}
    </div>
    <div style="display:flex;gap:3px;margin-bottom:3px;justify-content:center;flex-wrap:wrap;">
      ${["G","E","R","M","A","N","Y"].map((char,i)=>`<div id="charBox_${i+11}" style="width:22px;height:30px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;background:rgba(0,255,136,0.03);border:1px solid rgba(0,255,136,0.08);border-radius:3px;color:rgba(0,255,136,0.08);transition:all 0.4s ease;font-family:'Courier New',monospace;">${char}</div>`).join('')}
    </div>
    <div style="display:flex;gap:3px;margin-bottom:25px;justify-content:center;flex-wrap:wrap;">
      ${["A","P","P"].map((char,i)=>`<div id="charBox_${i+18}" style="width:22px;height:30px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;background:rgba(0,255,136,0.03);border:1px solid rgba(0,255,136,0.08);border-radius:3px;color:rgba(0,255,136,0.08);transition:all 0.4s ease;font-family:'Courier New',monospace;">${char}</div>`).join('')}
    </div>
    <div style="font-size:9px;color:rgba(0,255,136,0.3);margin-bottom:20px;letter-spacing:2px;">SECURE BANKING SYSTEM</div>
    <div style="font-size:10px;color:rgba(0,255,136,0.2);margin-bottom:20px;letter-spacing:3px;">─── SYSTEM INITIALIZATION ───</div>
    <div id="typingText" style="font-size:13px;min-height:150px;color:#00ff88;text-shadow:0 0 20px rgba(0,255,136,0.15);font-family:'Courier New',monospace;text-align:left;letter-spacing:1px;margin-bottom:20px;line-height:1.8;width:85%;max-width:350px;">
      <span id="cursor" style="display:inline-block;width:2px;height:16px;background:#00ff88;animation:blink 0.8s infinite;"></span>
    </div>
    <div style="width:60%;max-width:300px;height:3px;background:rgba(0,255,136,0.06);border-radius:2px;overflow:hidden;border:1px solid rgba(0,255,136,0.03);">
      <div id="progressBar" style="width:0%;height:100%;background:linear-gradient(90deg,#00ff88,#00c853,#00ff88);background-size:200% 100%;animation:progressGlow 1.5s ease-in-out infinite;border-radius:2px;transition:width 0.3s;"></div>
    </div>
    <div style="margin-top:12px;font-size:10px;color:rgba(0,255,136,0.35);letter-spacing:2px;"><span id="progressText">0%</span></div>
  </div>
  <style>@keyframes blink{0%,50%{opacity:1}51%,100%{opacity:0}}@keyframes progressGlow{0%{background-position:200% 0}100%{background-position:-200% 0}}.char-active{background:rgba(0,255,136,0.2)!important;border-color:#00ff88!important;color:#00ff88!important;box-shadow:0 0 25px rgba(0,255,136,0.25)!important;transform:scale(1.05)}</style>`; 
  
  const totalChars = 21; 
  let currentCharIndex = 0; 
  const typingElement = document.getElementById('typingText'), progressBar = document.getElementById('progressBar'), progressText = document.getElementById('progressText'); 
  
  function lightUpNextChar() { 
    if (currentCharIndex < totalChars) { 
      const box = document.getElementById(`charBox_${currentCharIndex}`); 
      if (box) box.classList.add('char-active'); 
      currentCharIndex++; 
      setTimeout(lightUpNextChar, 150); 
    } 
  } 
  setTimeout(lightUpNextChar, 300); 
  
  function typeMessage() { 
    if (msgIndex >= messages.length) { 
      setTimeout(() => { resolve(); }, 2000); 
      return; 
    } 
    const fullText = messages[msgIndex]; 
    const displayText = fullText.substring(0, charIndex); 
    let fullDisplay = ''; 
    for (let i = 0; i < msgIndex; i++) fullDisplay += messages[i] + '\n'; 
    fullDisplay += displayText; 
    typingElement.innerHTML = `${fullDisplay}<span id="cursor" style="display:inline-block;width:2px;height:16px;background:#00ff88;animation:blink 0.8s infinite;"></span>`; 
    progress = (msgIndex / messages.length) * 100 + (charIndex / fullText.length) * (100 / messages.length); 
    progressBar.style.width = Math.min(progress, 100) + "%"; 
    progressText.textContent = Math.floor(Math.min(progress, 100)) + "%"; 
    charIndex++; 
    if (charIndex <= fullText.length) { 
      setTimeout(typeMessage, 70); 
    } else { 
      msgIndex++; 
      charIndex = 0; 
      setTimeout(typeMessage, 400); 
    } 
  } 
  setTimeout(typeMessage, 300); 
}
window.alert = function(msg) { showCustomAlert(msg); };

// ==========================================
// LOGIN
// ==========================================
async function handleLogin() {
  if (!navigator.onLine) { showCustomAlert('⚠️ No internet connection', 'CONNECTION ERROR'); return; }
  const id = document.getElementById('loginId').value.trim();
  const pass = document.getElementById('loginPassword').value.trim();
  const error = document.getElementById('loginError');
  if (!id || !pass) { error.style.display = 'block'; return; }
  
  if (id === 'dani' && pass === '19831983') {
    currentMode = 'admin';
    window.isAdmin = true;
    document.getElementById('loginOverlay').style.display = 'none';
    showOTPOverlay();
    return;
  }
  
  try {
    const snap = await db.ref("employees").once("value");
    const list = snap.val();
    let emp = null;
    if (Array.isArray(list)) { emp = list.find(e => e && e.id === id); } else { emp = Object.values(list).find(e => e && e.id === id); }
    if (!emp) { error.style.display = 'block'; return; }
    if (emp.password && emp.password !== pass) { error.style.display = 'block'; return; }
    
    currentMode = 'employee';
    window.isAdmin = false;
    currentUser = { type: 'employee', emp: emp };
    window.currentEmployeeId = id; 
    
    document.getElementById('loginOverlay').style.display = 'none';
    showOTPOverlay();
  } catch(e) {
    console.error('Login error:', e);
    error.style.display = 'block';
  }
}

// ========== OTP ==========
function showOTPOverlay() { document.getElementById('otpOverlay').style.display = 'flex'; generateOTP(); startOTPTimer(); for (let i = 1; i <= 6; i++) { document.getElementById('otp' + i).value = ''; } document.getElementById('otp1').focus(); document.getElementById('otpError').style.display = 'none'; }
function generateOTP() { currentOTP = String(Math.floor(100000 + Math.random() * 900000)); const notif = document.getElementById('otpNotification'), notifCode = document.getElementById('otpNotificationCode'); notifCode.textContent = currentOTP; notif.style.display = 'block'; setTimeout(() => { notif.classList.add('show'); }, 100); setTimeout(() => { notif.classList.remove('show'); setTimeout(() => { notif.style.display = 'none'; }, 600); }, 5000); }
function verifyOTP() { 
  if (!navigator.onLine) { showCustomAlert('⚠️ No internet connection', 'CONNECTION ERROR'); return; } 
  let entered = ''; 
  for (let i = 1; i <= 6; i++) entered += document.getElementById('otp' + i).value; 
  if (entered === currentOTP) { 
    document.getElementById('otpOverlay').style.display = 'none'; 
    document.getElementById('otpNotification').style.display = 'none'; 
    clearInterval(otpTimerInterval); 
    showLoadingOverlay(); 
    setTimeout(() => { 
      hideLoadingOverlay(); 
      showWelcomeOverlay(); 
      setTimeout(() => { 
        hideWelcomeOverlay(); 
        document.getElementById('mainApp').style.display = 'flex'; 
        if (currentMode === 'admin') { 
          window.isAdmin = true; 
          switchMode('admin'); 
        } else { 
          window.isAdmin = false; 
          switchMode('employee'); 
          
          setTimeout(() => {
            if (typeof initVirtualCard === 'function') initVirtualCard();
            if (typeof openSettingsPanel === 'function') openSettingsPanel();
          }, 500);

          if (typeof listenForEmployeeNotice === 'function') {
              listenForEmployeeNotice();
          }
        } 
        showCustomAlert('✅ Access Granted', 'INTERNATIONAL LINE SYSTEM'); 
      }, 3000); 
    }, 7000); 
  } else { 
    document.getElementById('otpError').style.display = 'block'; 
  } 
}
function otpAutoFocus(input) { if (input.value.length === 1 && input.nextElementSibling) input.nextElementSibling.focus(); }
function hideLoadingOverlay() { document.getElementById('loadingOverlay').style.display = 'none'; }
function startOTPTimer() { otpSecondsLeft = 30; document.getElementById('resendBtn').disabled = true; document.getElementById('otpTimer').textContent = '⏳ ' + otpSecondsLeft + 's'; clearInterval(otpTimerInterval); otpTimerInterval = setInterval(() => { otpSecondsLeft--; document.getElementById('otpTimer').textContent = '⏳ ' + otpSecondsLeft + 's'; if (otpSecondsLeft <= 0) { clearInterval(otpTimerInterval); document.getElementById('resendBtn').disabled = false; document.getElementById('otpTimer').textContent = ''; } }, 1000); }
function resendOTP() { generateOTP(); startOTPTimer(); for (let i = 1; i <= 6; i++) document.getElementById('otp' + i).value = ''; document.getElementById('otp1').focus(); document.getElementById('otpError').style.display = 'none'; }
function otpPaste(e) { e.preventDefault(); const paste = (e.clipboardData || window.clipboardData).getData('text'); const digits = paste.replace(/\D/g, '').slice(0, 6); for (let i = 0; i < 6; i++) { const input = document.getElementById('otp' + (i + 1)); if (input) input.value = digits[i] || ''; } const lastFilled = digits.length; if (lastFilled < 6) document.getElementById('otp' + (lastFilled + 1))?.focus(); else document.getElementById('otp6')?.focus(); }
function otpKeyDown(e, input) { if (e.key === 'Backspace' && input.value === '') { if (input.previousElementSibling) input.previousElementSibling.focus(); } }
function showWelcomeOverlay() { const el = document.getElementById('welcomeOverlay'); el.style.display = 'flex'; el.style.backgroundImage = "url('images/auth-bg.png')"; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; el.style.backgroundRepeat = 'no-repeat'; el.style.backgroundColor = '#000'; }
function hideWelcomeOverlay() { document.getElementById('welcomeOverlay').style.display = 'none'; }
function formatNumber(num) { if (num === undefined || num === null) return '0'; return Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function row(icon, label, value) { return `<div class="field"><div class="field-label">${icon} ${label}</div><div class="field-value">${value}</div></div>`; }
function adminInput(icon, label, name, currentValue) { return `<div class="admin-field"><label>${icon} ${label}</label><input class="admin-input" name="${name}" value="${currentValue}" /></div>`; }
async function toggleLine(empId) { const emp = employees.find(e => e.id == empId); if (!emp) return; if (!emp.documents) emp.documents = {}; emp.documents.lineEnabled = !emp.documents.lineEnabled; await db.ref("employees/" + empId + "/documents/lineEnabled").set(emp.documents.lineEnabled); renderAllCards(); }

// ==========================================
// NOTICE
// ==========================================
function listenForEmployeeNotice() {
    if (!window.currentEmployeeId) return;
    db.ref("employees/" + window.currentEmployeeId + "/notice").on("value", (snapshot) => {
        const noticeData = snapshot.val();
        const overlay = document.getElementById("employeeReceiptOverlay");
        if (!overlay) return; 
        if (noticeData && noticeData.active === true) {
            overlay.style.display = "flex";
            document.getElementById("empNoticeProfit").innerText = "€" + noticeData.profit.toLocaleString();
            document.getElementById("empNoticeTax").innerText = "€" + noticeData.tax.toLocaleString();
            if (noticeData.date) {
                const dateObj = new Date(noticeData.date);
                document.getElementById("empNoticeDate").innerText = dateObj.toLocaleString();
            }
        } else {
            overlay.style.display = "none";
        }
    });
}

async function acknowledgeNotice() {
    if (!window.currentEmployeeId) return;
    await window.db.ref("employees/" + window.currentEmployeeId + "/notice/active").set(false);
    document.getElementById("employeeReceiptOverlay").style.display = "none";
    const customAlertHTML = `
        <div id="customMasterCardAlert" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); backdrop-filter:blur(10px); z-index:100001; display:flex; justify-content:center; align-items:center; font-family:'Courier New',monospace;">
            <div style="background:rgba(0,20,15,0.95); border:1px solid #00ff88; border-radius:15px; padding:25px; max-width:350px; width:90%; text-align:center; box-shadow:0 0 30px rgba(0,255,136,0.2);">
                <div style="font-size:30px; margin-bottom:10px;">✅</div>
                <div style="color:#00ff88; font-size:16px; font-weight:bold; margin-bottom:10px;">NOTICE ACKNOWLEDGED</div>
                <div style="color:rgba(255,255,255,0.7); font-size:12px; margin-bottom:20px; line-height:1.6;">
                    You have successfully read and understood the notice from <br><span style="color:#00bcd4;">Master Card Commerzbank</span>.
                </div>
                <button onclick="document.getElementById('customMasterCardAlert').remove();" style="width:100%; padding:12px; background:#00ff88; color:#000; border:none; border-radius:8px; font-weight:bold; font-size:14px; cursor:pointer; font-family:'Courier New',monospace;">
                    OK
                </button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', customAlertHTML);
}

// ==========================================
// VIRTUAL CARD
// ==========================================
function initVirtualCard() {
    const cardContainer = document.getElementById('virtualCardContainer');
    const card = document.getElementById('virtualCard');
    const shine = document.getElementById('cardShine');
    if (!cardContainer || !card) return;

    if (!window.isAdmin && currentUser && currentUser.emp) {
        cardContainer.style.display = 'block';
        const emp = currentUser.emp;
        const cardNum = emp.cardNumber || "0000000000000000";
        document.getElementById('vCardNumber').innerText = cardNum.replace(/(.{4})/g, '$1 ').trim();
        document.getElementById('vCardName').innerText = (emp.name || "UNKNOWN").toUpperCase();
        document.getElementById('vCardExpiry').innerText = emp.expiry || "MM/YY";
        document.getElementById('vCardCvv').innerText = emp.ccv2 || "***";
    }

    function handleMove(e) {
        const rect = card.getBoundingClientRect();
        let x, y;
        if (e.type === 'touchmove') { x = e.touches[0].clientX; y = e.touches[0].clientY; } else { x = e.clientX; y = e.clientY; }
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rotateX = ((y - centerY) / (rect.height / 2)) * -15;
        const rotateY = ((x - centerX) / (rect.width / 2)) * 15;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        const shineX = ((x - rect.left) / rect.width) * 100;
        const shineY = ((y - rect.top) / rect.height) * 100;
        shine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.6) 0%, transparent 60%)`;
        shine.style.opacity = '1';
    }

    function handleLeave() {
        card.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
        shine.style.opacity = '0';
    }

    card.addEventListener('mousemove', handleMove);
    card.addEventListener('mouseleave', handleLeave);
    card.addEventListener('touchmove', handleMove);
    card.addEventListener('touchend', handleLeave);
}

// ==========================================
// SETTINGS PANEL
// ==========================================
function openSettingsPanel() {
    if (!window.isAdmin) { const el = document.getElementById('settingsBtn'); if (el) el.style.display = 'flex'; }
    if (currentUser && currentUser.emp) {
        const pn = document.getElementById('profileName'); if (pn) pn.innerText = (currentUser.emp.name || 'UNKNOWN').toUpperCase();
        const pi = document.getElementById('profileId'); if (pi) pi.innerText = "ID: " + currentUser.emp.id;
    }
}

function toggleSettings() {
    const overlay = document.getElementById('settingsOverlay');
    if (!overlay) return;
    if (overlay.style.display === 'flex') { overlay.style.display = 'none'; } else { overlay.style.display = 'flex'; }
}

async function changePassword() {
    if (!currentUser || !currentUser.emp) return;
    const newPass = prompt("Enter new password (min 6 characters):");
    if (!newPass) return;
    if (newPass.length < 6) { alert("❌ Password must be at least 6 characters!"); return; }
    try {
        await db.ref("employees/" + currentUser.emp.id + "/password").set(newPass);
        currentUser.emp.password = newPass; 
        alert("✅ Password updated successfully!");
    } catch(e) { console.error(e); alert("❌ Error updating password."); }
}

function toggleDarkMode() { alert("Theme toggled! (Feature in development)"); }

function logoutUser() {
    if (confirm("Are you sure you want to logout?")) {
        window.isAdmin = false; currentUser = null; window.currentEmployeeId = null;
        document.getElementById('mainApp').style.display = 'none';
        const sb = document.getElementById('settingsBtn'); if (sb) sb.style.display = 'none';
        document.getElementById('virtualCardContainer').style.display = 'none';
        document.getElementById('loginOverlay').style.display = 'flex';
        document.getElementById('loginId').value = ''; document.getElementById('loginPassword').value = '';
    }
}

// ==========================================
// LINE PAGE
// ==========================================
function openLinePage(empId) { 
  const emp = employees.find(e => e.id == empId); 
  if (!emp) return; 
  if (!emp.documents) emp.documents = {}; 
  const start = emp.documents.expiryStart || Date.now(); 
  const end = start + (5 * 365 * 24 * 60 * 60 * 1000); 
  const fullName = emp.name || 'Unknown'; 
  const passport = emp.passport || '00000000'; 
  const lineCode = emp.documents.lineCode || ''; 
  const phone = emp.phone || 'Not Verified'; 
  const cardNumber = emp.cardNumber || ''; 
  const balance = emp.balance || 0; 
  const formattedBalance = Number(balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, ''); 
  
  const overlay = document.createElement('div'); 
  overlay.id = 'lineOverlay'; 
  overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:#000;z-index:9999;overflow-y:auto;color:#00ff88;font-family:'Courier New',monospace;"; 
  
  overlay.innerHTML = `<div style="position:relative;padding:15px;"><button onclick="closeLinePage()" style="position:sticky;top:10px;float:right;z-index:10;background:#ff1744;color:white;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">← Back</button><div style="clear:both;"></div><div class="scan"></div><div class="access">ACCESS GRANTED</div><div style="position:relative;z-index:2;padding:15px 15px 0 15px;"><div class="employee-info-card"><div class="emp-card-header"><div class="emp-avatar"><i class="fas fa-user-circle"></i></div><div class="emp-name-title"><div class="emp-fullname"><span class="blink-dot"></span> ${fullName}</div><div class="emp-badge blink">● ONLINE</div></div><div style="font-size:20px;font-weight:700;color:#00ff88;text-shadow:0 0 20px rgba(0,255,136,0.2);">€${formattedBalance}</div></div><div class="emp-info-grid-vertical">${currentMode === 'admin' ? `<div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-passport"></i> Passport</span><input id="passportEdit" type="text" value="${passport}" style="background:rgba(0,20,10,0.8);border:1px solid #00ff88;color:#00ff88;padding:8px;width:100%;font-family:monospace;border-radius:4px;"></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-barcode"></i> Line Code</span><input id="lineCodeEditTop" type="text" value="${lineCode}" style="background:rgba(0,20,10,0.8);border:1px solid #00ff88;color:#00ff88;padding:8px;width:100%;font-family:monospace;border-radius:4px;"></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-phone"></i> Phone</span><input id="phoneEdit" type="text" value="${phone}" style="background:rgba(0,20,10,0.8);border:1px solid #00ff88;color:#00ff88;padding:8px;width:100%;font-family:monospace;border-radius:4px;"></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-credit-card"></i> Card Number</span><input id="cardEdit" type="text" value="${cardNumber}" style="background:rgba(0,20,10,0.8);border:1px solid #00ff88;color:#00ff88;padding:8px;width:100%;font-family:monospace;border-radius:4px;"></div>` : `<div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-passport"></i> Passport</span><span class="emp-info-value">${passport}</span></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-barcode"></i> Line Code</span><span class="emp-info-value" style="font-family:monospace;letter-spacing:1px;word-break:break-all;">${lineCode||'—'}</span></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-phone"></i> Phone</span><span class="emp-info-value">${phone}</span></div><div class="emp-info-item"><span class="emp-info-label"><span class="blink-dot"></span> <i class="fas fa-credit-card"></i> Card Number</span><span class="emp-info-value" style="font-family:monospace;letter-spacing:2px;word-break:break-all;">${cardNumber||'—'}</span></div>`}</div></div></div><div class="dashboard" style="position:relative;z-index:1;padding-top:5px;"><div class="cyber-panel"><div class="cyber-title"><span class="blink-dot"></span> NETWORK ${emp.documents.Codeline||"Hanover 5690"}</div><div style="margin:6px 0;">ASIA: <span class="online-blink blink">${emp.documents.stopNetwork?"STOPPED":"ONLINE"}</span></div><div style="margin:6px 0;">EUROPE: <span class="online-blink blink">${emp.documents.stopNetwork?"STOPPED":"ONLINE"}</span></div><div style="margin:6px 0;">AMERICA: <span class="online-blink blink">${emp.documents.stopNetwork?"STOPPED":"ONLINE"}</span></div><div style="margin:6px 0;">AFRICA: <span class="online-blink blink">${emp.documents.stopNetwork?"STOPPED":"ONLINE"}</span></div></div><div class="cyber-panel"><div style="font-size:12px;opacity:.7;" class="blink-label">START DATE</div><input id="startDate" type="text" ${currentMode==='admin'?"":"readonly"} value="${new Date(start).toISOString().split('T')[0]}" style="width:100%;margin-bottom:10px;background:${currentMode==='admin'?'#001f12':'transparent'};border:${currentMode==='admin'?'1px solid #00ff88':'none'};outline:none;color:#00ff88;padding:6px;"><div style="font-size:12px;opacity:.7;" class="blink-label">END DATE</div><input id="endDate" type="text" ${currentMode==='admin'?"":"readonly"} value="${new Date(end).toISOString().split('T')[0]}" style="width:100%;margin-bottom:10px;background:${currentMode==='admin'?'#001f12':'transparent'};border:${currentMode==='admin'?'1px solid #00ff88':'none'};outline:none;color:#00ff88;padding:6px;"><div style="font-size:12px;opacity:.7;" class="blink-label">LINE CODE</div><input id="lineCodeEdit" ${currentMode==='admin'?"":"disabled"} value="${emp.documents.lineCode||''}" style="width:100%;background:${currentMode==='admin'?'#001f12':'transparent'};border:${currentMode==='admin'?'1px solid #00ff88':'none'};outline:none;color:#00ff88;padding:6px;font-size:14px;margin-bottom:10px;">${currentMode==='admin'?`<button onclick="saveLineData('${emp.id}')" style="width:100%;background:#009944;color:white;border:none;padding:10px;border-radius:8px;font-size:15px;font-weight:bold;margin-bottom:8px;cursor:pointer;">💾 SAVE</button><button onclick="toggleNetwork('${emp.id}')" style="width:100%;background:#9c27b0;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">⏸ NETWORK ${emp.documents.stopNetwork?'RESUME':'STOP'}</button><button onclick="toggleLogs('${emp.id}')" style="width:100%;background:#f44336;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">⏸ LOG ${emp.documents.stopLogs?'RESUME':'STOP'}</button><button onclick="toggleMovement('${emp.id}')" style="width:100%;background:#e91e63;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">⏸ MOVEMENT ${emp.documents.stopMovement?'RESUME':'STOP'}</button><button onclick="toggleSignal('${emp.id}')" style="width:100%;background:#3f51b5;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">📡 SIGNAL ${emp.documents.stopSignal?'RESUME':'STOP'}</button><button onclick="toggleSignalBar('${emp.id}')" style="width:100%;background:#e91e63;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">📊 SIGNAL BAR ${emp.documents.stopSignalBar?'RESUME':'STOP'}</button><button onclick="closeLinePage()" style="width:100%;background:#333;color:white;border:none;padding:10px;border-radius:8px;margin-bottom:8px;cursor:pointer;">🔙 BACK</button>`:`<div class="cyber-panel mini-monitor"><div class="cyber-title"><span class="blink-dot"></span> EMPLOYEE STATUS</div><div class="status-line">ACCESS <span style="color:#00ff88;">GRANTED</span></div><div class="status-line">SECURITY <span style="color:#00ff88;" class="blink">ACTIVE</span></div><div class="status-line">SESSION <span id="sessionTime">00:00:00</span></div><div class="status-line">SIGNAL <span id="signalValue">100%</span></div><div class="signal-bar"><div id="signalFill"></div></div></div>`}</div><div class="led"></div></div>`; 
  
  document.body.appendChild(overlay); 
  setTimeout(() => { startSessionTimer(); }, 100); 
}

function closeLinePage() { const overlay = document.getElementById('lineOverlay'); if (overlay) overlay.remove(); if (!window.isAdmin) { document.getElementById('mainApp').style.display = 'flex'; renderAllCards(); } }
async function saveLineData(empId) { const emp = employees.find(e => e.id == empId); if (!emp) return; if (currentMode === 'admin') { const passportInput = document.getElementById('passportEdit'), phoneInput = document.getElementById('phoneEdit'), cardInput = document.getElementById('cardEdit'), lineCodeTop = document.getElementById('lineCodeEditTop'); if (passportInput) emp.passport = passportInput.value; if (phoneInput) emp.phone = phoneInput.value; if (cardInput) emp.cardNumber = cardInput.value; if (lineCodeTop) emp.documents.lineCode = lineCodeTop.value; } const startDateInput = document.getElementById('startDate'); if (startDateInput) emp.documents.expiryStart = new Date(startDateInput.value + "T00:00:00").getTime(); await db.ref("employees/" + empId + "/documents").set(emp.documents); alert("✅ LINE UPDATED"); closeLinePage(); }
async function toggleNetwork(empId) { const e = employees.find(x => x.id == empId); if (!e) return; e.documents.stopNetwork = !e.documents.stopNetwork; await db.ref("employees/" + empId + "/documents/stopNetwork").set(e.documents.stopNetwork); closeLinePage(); openLinePage(empId); }
async function toggleLogs(empId) { const e = employees.find(x => x.id == empId); if (!e) return; e.documents.stopLogs = !e.documents.stopLogs; await db.ref("employees/" + empId + "/documents/stopLogs").set(e.documents.stopLogs); closeLinePage(); openLinePage(empId); }
async function toggleMovement(empId) { const e = employees.find(x => x.id == empId); if (!e) return; e.documents.stopMovement = !e.documents.stopMovement; await db.ref("employees/" + empId + "/documents/stopMovement").set(e.documents.stopMovement); closeLinePage(); openLinePage(empId); }
async function toggleSignal(empId) { const e = employees.find(x => x.id == empId); if (!e) return; e.documents.stopSignal = !e.documents.stopSignal; await db.ref("employees/" + empId + "/documents/stopSignal").set(e.documents.stopSignal); closeLinePage(); openLinePage(empId); }
async function toggleSignalBar(empId) { const e = employees.find(x => x.id == empId); if (!e) return; e.documents.stopSignalBar = !e.documents.stopSignalBar; await db.ref("employees/" + empId + "/documents/stopSignalBar").set(e.documents.stopSignalBar); closeLinePage(); openLinePage(empId); }

function startSessionTimer() { if (window.sessionInterval) clearInterval(window.sessionInterval); let s = 0; window.sessionInterval = setInterval(() => { s++; const el = document.getElementById("sessionTime"); if (el) { const h = String(Math.floor(s / 3600)).padStart(2, '0'), m = String(Math.floor((s % 3600) / 60)).padStart(2, '0'), sec = String(s % 60).padStart(2, '0'); el.textContent = `${h}:${m}:${sec}`; } }, 1000); }

// ==========================================
// RENDER CARDS (تم طلایی)
// ==========================================
function renderCard(emp, isAdmin) {
  const docs = emp.documents || {};
  let fieldsHtml = '';
  
  if (isAdmin) {
    fieldsHtml = `${adminInput("🆔","ID","id",emp.id)}${adminInput("📘","Passport","passport",emp.passport)}${adminInput("👤","Name","name",emp.name)}${adminInput("💰","Salary","salary",emp.salary)}${adminInput("💵","Balance","balance",emp.balance)}${adminInput("🏦","IBAN","iban",emp.iban)}${adminInput("💳","Card Number","cardNumber",emp.cardNumber)}${adminInput("📁","Account","account",emp.account)}${adminInput("📅","Expiry","expiry",emp.expiry)}${adminInput("🔐","CCV2","ccv2",emp.ccv2)}${adminInput("📍","ZIP","zip",emp.zip)}${adminInput("📱","Phone","phone",emp.phone)}${adminInput("🏦","Bank","Bank",emp.Bank||"")}${adminInput("🔑","Password","password",emp.password||"123456")}`;
  } else {
    const balanceDisplay = (emp && emp.activationInProgress) ? "€0.00 (Processing...)" : formatNumber(emp ? emp.balance || 0 : 0);
    const expiryDisplay = (emp && emp.activationInProgress) ? "0000/00/00 (Processing...)" : (emp.expiry || "0000/00/00");
    
    const glassRow = (icon, label, value) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid rgba(0,0,0,0.15);">
        <div style="color:rgba(0,0,0,0.7); font-size:13px; font-weight:bold; letter-spacing:1px;">${icon} ${label}</div>
        <div style="color:#000000; font-size:14px; font-weight:bold; font-family:'Courier New', monospace;">${value}</div>
      </div>
    `;

    fieldsHtml = `
      ${glassRow("🆔","ID",emp.id)}
      ${glassRow("📘","Passport",emp.passport)}
      ${glassRow("👤","Name",emp.name)}
      ${glassRow("💰","Salary",formatNumber(emp.salary))}
      ${glassRow("💵","Balance",balanceDisplay)}
      ${glassRow("📅","Expiry",expiryDisplay)}
      ${glassRow("🏦","IBAN",emp.iban)}
      ${glassRow("💳","Card Number",emp.cardNumber)}
      ${glassRow("📁","Account",emp.account)}
      ${glassRow("🔐","CCV2",emp.ccv2)}
      ${glassRow("📍","ZIP",emp.zip)}
      ${glassRow("📱","Phone",emp.phone)}
      ${glassRow("🏦","Bank",emp.Bank||"-")}
    `;
  }
  
  let lineHtml = '', adminButtons = '';
  if (isAdmin) {
    lineHtml = `<button class="line-btn ${docs.lineEnabled?'active':'inactive'}" onclick="toggleLine('${emp.id}')">${docs.lineEnabled?'🟢 Active':'🔴 Inactive'}</button>`;
    adminButtons = `<div class="btn-group"><button class="btn btn-save" onclick="saveEmployee('${emp.id}')">💾 Save</button><button class="btn btn-delete" onclick="deleteEmployee('${emp.id}')">🗑 Delete</button></div>`;
  } else {
    const lineStatus = docs.lineEnabled ? '🟢 LINE ACTIVE' : (emp.activationInProgress ? '⏳ ACTIVATING...' : '🔴 LINE INACTIVE');
    lineHtml = `<div class="line-status" style="background:rgba(0,0,0,0.1); border:1px solid rgba(0,0,0,0.3); color:#000; padding:10px; border-radius:10px; text-align:center; font-weight:bold; font-size:14px; box-shadow:0 0 10px rgba(0,0,0,0.1);"><span>${lineStatus}</span></div>`;
  }
  
  return `<div class="card" style="background: linear-gradient(135deg, #FFD700 0%, #DAA520 50%, #B8860B 100%); border-radius: 20px; padding: 20px 18px; margin-bottom: 20px; border: 1px solid #b8860b; box-shadow: 0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(255,215,0,0.3);" id="${isAdmin?'admin-card-'+emp.id:''}">${fieldsHtml}${adminButtons}<div class="line-section" style="margin-top:15px; border-top:1px solid rgba(0,0,0,0.15); padding-top:12px;">${lineHtml}</div></div>`;
}

window.checkLineActivation = async function(empId) {
    const snap = await db.ref("lineActivations/" + empId).once("value");
    const data = snap.val();
    if (!data || !data.active) return null;
    const now = Date.now(), remaining = data.endTime - now;
    if (remaining <= 0) {
        await db.ref("lineActivations/" + empId).set({ active: false });
        const empSnap = await db.ref("employees/" + empId).once("value");
        const emp = empSnap.val();
        if (emp) {
            const newBalance = (emp.balance || 0) - 1;
            const newExpiry = new Date();
            newExpiry.setFullYear(newExpiry.getFullYear() + 5);
            const newExpiryStr = newExpiry.toISOString().split('T')[0];
            const nowDate = new Date();
            const activateTime = nowDate.toLocaleDateString('en-GB') + ' ' + nowDate.toLocaleTimeString('en-GB');
            
            await db.ref("employees/" + empId).update({
                balance: newBalance,
                expiry: newExpiryStr,
                activationInProgress: false,
                "documents/lineEnabled": true,
                "documents/lineLocked": false,
                "documents/expiryStart": Date.now()
            });
            
            const overlay = document.createElement('div');
            overlay.id = 'activationCard';
            overlay.style.cssText = `position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.95); z-index:99999; display:flex; justify-content:center; align-items:center; font-family:'Courier New',monospace;`;
            overlay.innerHTML = `<div style="background:linear-gradient(160deg, #0d0d2b, #1a1a3e, #0f1a30); border:2px solid #ffd700; border-radius:20px; padding:30px 25px; max-width:380px; width:90%; text-align:center; box-shadow:0 0 60px rgba(255,215,0,0.2), 0 20px 50px rgba(0,0,0,0.8); position:relative; overflow:hidden;"><div style="position:absolute; top:-40%; right:-30%; width:200px; height:200px; background:radial-gradient(circle, rgba(255,215,0,0.1), transparent 70%); border-radius:50%;"></div><div style="position:relative; z-index:1;"><div style="font-size:40px; margin-bottom:10px;">🏦</div><div style="color:#ffd700; font-size:18px; font-weight:bold; letter-spacing:3px; margin-bottom:5px;">ILS RUSSIA</div><div style="color:rgba(255,215,0,0.6); font-size:11px; letter-spacing:2px; margin-bottom:20px;">INTERNATIONAL LINE SYSTEM</div><div style="background:rgba(0,255,136,0.05); border:1px solid rgba(0,255,136,0.3); border-radius:12px; padding:20px 15px; margin:15px 0;"><div style="display:flex; justify-content:center; align-items:center; margin-bottom:15px;"><div style="display:flex; align-items:center; animation:mcPulse 1.5s ease-in-out infinite;"><div style="width:35px; height:35px; background:#eb001b; border-radius:50%; opacity:0.9; margin-right:-8px;"></div><div style="width:35px; height:35px; background:#f79e1b; border-radius:50%; opacity:0.9;"></div></div></div><div style="color:#00ff88; font-size:18px; font-weight:bold; letter-spacing:2px; margin-bottom:15px;">✅ LINE ACTIVATED</div><div style="color:rgba(255,255,255,0.7); font-size:12px; line-height:2.2;"><div>📡 LINE: <span style="color:#00bcd4;">HANOVER 5690</span></div><div>⏰ Duration: <span style="color:#ffd700;">5 Years</span></div><div>📅 Expiry: <span style="color:#ffd700;">${newExpiryStr}</span></div><div>💳 Card: <span style="color:#fff;">**** ${(emp.cardNumber||'4537').slice(-4)}</span></div><div>💰 Balance: <span style="color:#00e676;">€${newBalance.toLocaleString('en-US')}</span></div><div>💸 Fee: <span style="color:#ff5252;">-€1.00</span></div></div><div style="display:flex; justify-content:center; margin-top:20px;"><div style="border:3px solid #00e676; color:#00e676; font-size:22px; font-weight:900; letter-spacing:3px; padding:8px 18px; border-radius:10px; transform:rotate(-15deg); text-shadow:0 0 20px rgba(0,230,118,0.5); box-shadow:0 0 30px rgba(0,230,118,0.3); background:rgba(0,230,118,0.1); animation:stampAppear 0.5s ease-out;">✔ APPROVED</div></div></div><div style="color:#ffd700; font-size:14px; font-weight:bold; margin-top:15px; animation:blink 0.8s infinite;">✨ Congratulations! Your card has been approved.</div><div style="color:#00ff88; font-size:11px; margin-top:5px; animation:blink 1s infinite;">From this date and time (${activateTime}), your card is online for 5 years.</div><button onclick="document.getElementById('activationCard').remove();" style="width:100%; padding:12px; margin-top:20px; background:#ffd700; color:#000; border:none; border-radius:10px; font-weight:bold; font-size:14px; cursor:pointer; letter-spacing:2px; font-family:'Courier New',monospace;">OK</button></div></div><style>@keyframes blink{0%,50%{opacity:1}51%,100%{opacity:0.5}}@keyframes mcPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}@keyframes stampAppear{0%{transform:rotate(-15deg) scale(0);opacity:0}60%{transform:rotate(-15deg) scale(1.2);opacity:1}100%{transform:rotate(-15deg) scale(1);opacity:1}}</style>`;
            document.body.appendChild(overlay);
            await loadEmployeesFromDatabase();
            renderAllCards();
        }
        return { status: 'complete' };
    }
    return { status: 'counting', remaining, total: data.duration, progress: Math.floor(((data.duration - remaining) / data.duration) * 100), minutes: Math.floor(remaining / 60000), seconds: Math.floor((remaining % 60000) / 1000) };
};

async function showActivationCountdown(empId) {
    const data = await checkLineActivation(empId);
    if (!data) return '';
    if (data.status === 'complete') return `<div class="card" style="text-align:center; background:rgba(0,255,136,0.1); border:2px solid #00ff88;"><div style="font-size:40px;">🎉</div><div style="color:#00ff88; font-size:20px;">✅ LINE ACTIVATED!</div><div style="color:#ffcc00;">📡 HANOVER 5690 - 5 Years</div><div style="color:#ff5252;">💸 -€1.00 Fee</div></div>`;
    const min = String(data.minutes).padStart(2, '0'), sec = String(data.seconds).padStart(2, '0');
    return `<div class="card" style="text-align:center; background:rgba(0,0,0,0.8); border:1px solid #00ff88; padding:25px;"><div style="color:#00bcd4;">⏳ LINE VERIFICATION</div><div style="color:#ffcc00;">📡 HANOVER 5690</div><div style="font-size:42px; color:#00ff88;">${min}:${sec}</div><div style="background:rgba(255,255,255,0.08); border-radius:10px; height:14px; margin:15px 0;"><div style="background:linear-gradient(90deg, #00c853, #00ff88); height:100%; border-radius:10px; width:${data.progress}%;"></div></div><div style="color:#00ff88;">${data.progress}% Complete</div></div>`;
}

function renderAllCards() {
  const container = document.getElementById('appContainer');
  if (!container) return;
  const isAdmin = (currentMode === 'admin');
  let html = '';
  if (isAdmin) { html += `<button onclick="addEmployee()" style="width:100%;padding:12px;margin-bottom:20px;background:#2196f3;color:#fff;border:none;border-radius:12px;font-weight:bold;font-size:15px;cursor:pointer;">➕ Add Employee</button>`; }
  if (employees.length === 0) { html += '<div class="no-data">⛔ No employees found</div>'; }
  else { if (isAdmin) { employees.forEach(emp => { html += renderCard(emp, isAdmin); }); } else { const empId = currentUser?.emp?.id; const emp = employees.find(e => e.id == empId); if (emp) { html += renderCard(emp, false); html += `<div id="activationCountdown" style="margin-top:15px;"></div>`; } } }
  if (isAdmin) { employees.forEach(emp => { const isLocked = emp?.documents?.lineLocked || false; html += `<div class="card" style="text-align:center;margin-top:10px;background:rgba(0,188,212,0.05);border:1px solid rgba(0,188,212,0.2);"><div style="font-size:14px;font-weight:bold;color:#00bcd4;margin-bottom:8px;">📡 LINE - ${emp.id}</div><button onclick="openLinePage('${emp.id}')" style="width:100%;padding:10px;background:#00bcd4;color:#000;border:none;border-radius:8px;font-weight:bold;cursor:pointer;margin-bottom:5px;">📡 OPEN LINE</button><button onclick="toggleLineLock('${emp.id}')" style="width:100%;padding:10px;background:${isLocked?'#ff5252':'#00c853'};color:white;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">${isLocked?'🔒 LOCKED':'🔓 UNLOCKED'}</button></div>`; }); }
  else { const empId = currentUser?.emp?.id; const emp = employees.find(e => e.id == empId); if (emp) { const isLocked = emp?.documents?.lineLocked || false; html += `<div class="card" style="text-align:center;margin-top:20px;background:rgba(10,25,47,0.7);border:1px solid rgba(100,200,255,0.3);"><div style="font-size:18px;font-weight:bold;color:#00bcd4;margin-bottom:10px;">📡 LINE</div>${isLocked ? `<div style="padding:10px;background:rgba(255,82,82,0.1);border-radius:8px;border:1px solid rgba(255,82,82,0.3);"><span style="color:#ff5252;font-weight:bold;">🔒 LINE IS LOCKED</span></div>` : `<button onclick="openLinePage('${empId}')" style="width:100%;padding:10px;background:#00bcd4;color:#000;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">📡 OPEN LINE</button>`}</div>`; } }
  container.innerHTML = html;
  if (!isAdmin && currentUser?.emp?.id) { updateCountdown(); setInterval(updateCountdown, 1000); }
  async function updateCountdown() { const cdHtml = await showActivationCountdown(currentUser.emp.id); const cdDiv = document.getElementById('activationCountdown'); if (cdDiv) cdDiv.innerHTML = cdHtml || ''; }
}

function switchMode(mode) { currentMode = mode; document.getElementById('mainApp').style.display = 'flex'; const mc = document.getElementById('modeSwitchContainer'); if (window.isAdmin) mc.style.display = 'block'; else mc.style.display = 'none'; document.getElementById('empModeBtn').classList.toggle('active', mode === 'employee'); document.getElementById('admModeBtn').classList.toggle('active', mode === 'admin'); renderAllCards(); }
async function loadData() { await loadEmployeesFromDatabase(); renderAllCards(); }
async function toggleLineLock(empId) { const emp = employees.find(e => e.id == empId); if (!emp) return; if (!emp.documents) emp.documents = {}; emp.documents.lineLocked = !emp.documents.lineLocked; await db.ref("employees/" + empId + "/documents/lineLocked").set(emp.documents.lineLocked); renderAllCards(); }
function showLoadingOverlay() { document.getElementById('loadingOverlay').style.display = 'flex'; }

// ==========================================
// 📡 NFC READER (Web NFC API) - اضافه شده
// ==========================================
let nfcScanning = false;
let nfcAbortController = null;

async function startNFCScan() {
  const statusLabel = document.getElementById('nfcStatusLabel');
  const subLabel = document.getElementById('nfcSubLabel');

  if (!('NDEFReader' in window)) {
    showCustomAlert('⚠️ NFC is not supported on this device/browser.\nPlease use Chrome on Android.', 'NFC ERROR');
    return;
  }

  if (nfcScanning) {
    if (nfcAbortController) {
      try { nfcAbortController.abort(); } catch(e) {}
    }
    nfcScanning = false;
    if (statusLabel) statusLabel.textContent = 'NFC READER';
    if (subLabel) subLabel.textContent = 'Tap card';
    return;
  }

  try {
    nfcScanning = true;
    if (statusLabel) statusLabel.textContent = 'SCANNING...';
    if (subLabel) subLabel.textContent = 'Tap NFC card now';
    showCustomAlert('📡 Hold your NFC card near the back of the phone', 'NFC SCANNING');

    const ndef = new NDEFReader();
    nfcAbortController = new AbortController();

    await ndef.scan({ signal: nfcAbortController.signal });

    ndef.onreading = (event) => {
      const message = event.message;
      let fullText = '';

      for (const record of message.records) {
        try {
          const decoder = new TextDecoder(record.encoding || 'utf-8');
          const text = decoder.decode(record.data);
          fullText += text + '\n';
        } catch (e) {
          fullText += '[Binary data: ' + record.data.byteLength + ' bytes]\n';
        }
      }

      fullText = fullText.trim();
      if (!fullText) {
        fullText = '⚠️ No text data found on this card.';
      }

      showNFCResult(fullText);

      // 🔥 اطلاع به ربات
      if (typeof window.notifyBotCardScanned === 'function') {
        window.notifyBotCardScanned(fullText);
      }

      if (nfcAbortController) {
        try { nfcAbortController.abort(); } catch(e) {}
      }
      nfcScanning = false;
      if (statusLabel) statusLabel.textContent = 'NFC READER';
      if (subLabel) subLabel.textContent = 'Tap card';
    };

    ndef.onreadingerror = () => {
      nfcScanning = false;
      if (statusLabel) statusLabel.textContent = 'NFC READER';
      if (subLabel) subLabel.textContent = 'Tap card';
      showCustomAlert('❌ Could not read the card. Try again.', 'NFC ERROR');
    };

  } catch (err) {
    console.error('NFC Error:', err);
    nfcScanning = false;
    if (statusLabel) statusLabel.textContent = 'NFC READER';
    if (subLabel) subLabel.textContent = 'Tap card';
    showCustomAlert('❌ NFC Error: ' + (err.message || 'Unknown error'), 'NFC ERROR');
  }
}

function showNFCResult(text) {
  const modal = document.getElementById('nfcResultModal');
  const content = document.getElementById('nfcResultContent');
  if (content) content.textContent = text;
  if (modal) modal.style.display = 'flex';
}

function closeNFCResult() {
  const modal = document.getElementById('nfcResultModal');
  if (modal) modal.style.display = 'none';
}

// ==========================================
// BOOT
// ==========================================
window.addEventListener('DOMContentLoaded', async () => {
  if (!navigator.onLine) { document.getElementById('app').innerHTML = `<div style="display:flex;justify-content:center;align-items:center;height:100vh;background:#000;color:#ff5252;font-family:'Courier New',monospace;text-align:center;flex-direction:column;"><div style="font-size:60px;margin-bottom:20px;">📡</div><div style="font-size:18px;letter-spacing:2px;">NO INTERNET</div><div style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:10px;">Please connect to the internet</div><button onclick="location.reload()" style="margin-top:30px;padding:12px 30px;background:rgba(255,82,82,0.2);border:1px solid #ff5252;color:#ff5252;border-radius:8px;cursor:pointer;font-family:'Courier New',monospace;">🔄 RETRY</button></div>`; return; }
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('loginOverlay').style.display = 'none';
  await loadData();
  await showSplashScreen();
  document.getElementById('app').innerHTML = ''; document.getElementById('app').style.display = 'none';
  document.body.classList.add('logged-in');
  document.getElementById('loginOverlay').style.display = 'flex';
});
window.addEventListener('offline', () => { showCustomAlert('⚠️ Internet connection lost', 'CONNECTION ERROR'); });
window.addEventListener('online', () => { console.log('✅ Online'); });
