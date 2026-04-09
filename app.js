document.addEventListener('DOMContentLoaded', () => {
    
    // ✨ [기존] 로그인 화면 쫄깃한 상호작용 배경 로직 ✨
    function initInteractiveBackground() {
        const bg = document.getElementById('interactive-bg');
        if(!bg) return;
        bg.innerHTML = ''; // 초기화
        
        const treeCount = 150; // 나무 개수 넉넉하게!
        const trees = [];
        
        // 화면 곳곳에 나무 뿌리기
        for(let i=0; i<treeCount; i++) {
            const span = document.createElement('span');
            span.className = 'bg-tree';
            span.innerText = Math.random() > 0.8 ? '🌿' : '🌳'; // 풀과 나무 섞기
            
            // 초기 위치 랜덤 지정
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight;
            span.style.left = `${x}px`;
            span.style.top = `${y}px`;
            
            // 크기와 각도도 살짝 다르게 (디테일)
            const scale = 0.6 + Math.random() * 0.8;
            const rot = (Math.random() - 0.5) * 40;
            span.style.transform = `scale(${scale}) rotate(${rot}deg)`;
            
            bg.appendChild(span);
            trees.push({ el: span, baseX: x, baseY: y, scale: scale, rot: rot });
        }

        // 마우스 움직일 때마다 거리 계산해서 도망가게 하기
        window.addEventListener('mousemove', (e) => {
            const mx = e.clientX;
            const my = e.clientY;
            
            trees.forEach(t => {
                const dx = t.baseX - mx;
                const dy = t.baseY - my;
                const dist = Math.sqrt(dx*dx + dy*dy);
                
                // 마우스가 반경 120px 안에 들어오면 밀어냄!
                if(dist < 120) {
                    const angle = Math.atan2(dy, dx);
                    const force = (120 - dist) * 0.8; // 가까울수록 강하게 밀려남
                    const moveX = Math.cos(angle) * force;
                    const moveY = Math.sin(angle) * force;
                    
                    // 도망가면서 살짝 커지고 선명해짐 (역동적 효과)
                    t.el.style.transform = `translate(${moveX}px, ${moveY}px) scale(${t.scale * 1.5}) rotate(${t.rot}deg)`;
                    t.el.style.opacity = '0.4'; 
                } else {
                    // 멀어지면 원래 자리로 쫄깃하게 복귀
                    t.el.style.transform = `translate(0px, 0px) scale(${t.scale}) rotate(${t.rot}deg)`;
                    t.el.style.opacity = ''; 
                }
            });
        });
    }
    
    // 최초 실행
    initInteractiveBackground();
    // 창 크기 조절 시 다시 배치
    window.addEventListener('resize', initInteractiveBackground);


    // ==========================================
    // ✨ [새로 추가됨] 각 페이지별 정적 테마 배경 이모지 뿌리기 ✨
    // ==========================================
    function initStaticBackgrounds() {
        const pages = [
            { id: 'view-planner', emojis: ['📝', '📌', '✅', '📅', '✏️'] },
            { id: 'view-garden',  emojis: ['🌷', '🌼', '🦋', '🐝', '✨'] },
            { id: 'view-timer',   emojis: ['⏳', '⏰', '🍅', '⚡️', '🔥'] },
            { id: 'view-settings',emojis: ['⚙️', '🔧', '🎛️', '🎨', '📱'] }
        ];

        pages.forEach(page => {
            const section = document.getElementById(page.id);
            if(!section) return;

            // 이미 배경이 있다면 중복 생성 방지
            if(section.querySelector('.view-bg-container')) return;

            const bgContainer = document.createElement('div');
            bgContainer.className = 'view-bg-container';
            
            // 각 페이지당 이모지 35개씩 흩뿌리기
            for(let i = 0; i < 35; i++) {
                const span = document.createElement('span');
                span.className = 'bg-static-emoji';
                
                span.innerText = page.emojis[Math.floor(Math.random() * page.emojis.length)];
                
                const x = Math.random() * 100; 
                const y = Math.random() * 100;
                const scale = 0.5 + Math.random() * 1; 
                const rot = (Math.random() - 0.5) * 60; 
                
                span.style.left = `${x}%`;
                span.style.top = `${y}%`;
                span.style.transform = `scale(${scale}) rotate(${rot}deg)`;
                
                bgContainer.appendChild(span);
            }
            
            section.insertBefore(bgContainer, section.firstChild);
        });
    }

    initStaticBackgrounds();


    // ------------------------------------------
    // 기존 기능 로직들 (데이터, 인증, 플래너, 정원, 타이머)
    // ------------------------------------------
    let users = JSON.parse(localStorage.getItem('flowspace_users_v4')) || [];
    let currentUser = null;

    let currentTheme = localStorage.getItem('fs_global_theme') || 'dark';
    applyTheme(currentTheme);

    function applyTheme(theme) {
        const btn = document.getElementById('theme-toggle');
        if (theme === 'light') {
            document.body.classList.add('light-mode');
            if(btn) btn.innerText = "라이트 모드 켜짐";
        } else {
            document.body.classList.remove('light-mode');
            if(btn) btn.innerText = "다크 모드 켜짐";
        }
        localStorage.setItem('fs_global_theme', theme);
        currentTheme = theme;
    }

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('reset-data-btn')?.addEventListener('click', () => {
        if (!currentUser) return;
        if (confirm('정말 모든 데이터를 초기화하시겠습니까?')) {
            currentUser.tokens = 0; currentUser.tasks = []; currentUser.rewardClaimed = false;
            currentUser.garden = Array(64).fill(''); currentUser.subjects = { "기본 공부": 0 };
            saveData(); location.reload();
        }
    });

    let isLoginMode = true;
    const authId = document.getElementById('auth-id');
    const authPw = document.getElementById('auth-pw');
    const authMsg = document.getElementById('auth-msg');
    
    document.getElementById('tab-login').addEventListener('click', (e) => switchAuthTab(e, true));
    document.getElementById('tab-signup').addEventListener('click', (e) => switchAuthTab(e, false));

    function switchAuthTab(e, isLogin) {
        document.querySelectorAll('.auth-tabs button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active'); isLoginMode = isLogin;
        document.getElementById('auth-btn').innerText = isLogin ? "로그인" : "회원가입"; authMsg.innerText = '';
    }

    document.getElementById('auth-btn').addEventListener('click', () => {
        const id = authId.value.trim(); const pw = authPw.value.trim();
        if(!id || !pw) return showMsg('아이디와 비밀번호를 입력하세요.', 'error');

        if (isLoginMode) {
            const user = users.find(u => u.id === id && u.pw === pw);
            if (user) { currentUser = user; startApp(); } else { showMsg('정보가 일치하지 않습니다.', 'error'); }
        } else {
            if (users.find(u => u.id === id)) return showMsg('이미 존재하는 아이디입니다.', 'error');
            const newUser = { id, pw, tokens: 0, tasks: [], rewardClaimed: false, garden: Array(64).fill(''), subjects: { "기본 공부": 0 } };
            users.push(newUser); saveData(); showMsg('회원가입 성공! 로그인 해주세요.', 'success');
            document.getElementById('tab-login').click();
        }
    });

    function showMsg(msg, type) { authMsg.innerText = msg; authMsg.className = `msg-text ${type}`; }

    document.getElementById('logout-btn').addEventListener('click', () => {
        currentUser = null; document.getElementById('app-screen').classList.remove('active');
        document.getElementById('auth-screen').classList.add('active'); authId.value = ''; authPw.value = '';
    });

    function saveData() {
        if(currentUser) {
            const index = users.findIndex(u => u.id === currentUser.id);
            if(index !== -1) users[index] = currentUser;
        }
        localStorage.setItem('flowspace_users_v4', JSON.stringify(users)); updateTokenDisplay();
    }

    function startApp() {
        document.getElementById('auth-screen').classList.remove('active');
        document.getElementById('app-screen').classList.add('active');
        document.getElementById('display-user').innerText = currentUser.id;
        renderTasks(); renderGarden(); initSubjectsDropdown(); renderSubjectsStats(); updateTokenDisplay();
    }

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            e.currentTarget.classList.add('active');
            const targetId = e.currentTarget.getAttribute('data-target');
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
        });
    });

    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const rewardBtn = document.getElementById('claim-reward-btn');

    document.getElementById('add-task-btn').addEventListener('click', () => {
        if(!taskInput.value.trim()) return;
        currentUser.tasks.unshift({ text: taskInput.value.trim(), done: false });
        taskInput.value = ''; saveData(); renderTasks();
    });
    taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') document.getElementById('add-task-btn').click(); });

    function renderTasks() {
        taskList.innerHTML = ''; let allDone = true;
        if (currentUser.tasks.length === 0) allDone = false;
        const pendingTasks = []; const completedTasks = [];

        currentUser.tasks.forEach((task, i) => {
            if (!task.done) { allDone = false; pendingTasks.push({ ...task, originalIndex: i }); } 
            else { completedTasks.push({ ...task, originalIndex: i }); }
        });

        const renderList = [...pendingTasks, ...completedTasks];
        renderList.forEach((task) => {
            const i = task.originalIndex; const div = document.createElement('div');
            div.className = `task-item ${task.done ? 'done' : ''}`;
            div.innerHTML = `
                <div style="display:flex; gap:10px; align-items:center; flex: 1;">
                    <input type="checkbox" ${task.done ? 'checked' : ''} class="task-check" style="pointer-events: none;">
                    <span>${task.text}</span>
                </div>
                <button class="delete-btn" data-index="${i}">삭제</button>
            `;
            div.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-btn')) return;
                currentUser.tasks[i].done = !currentUser.tasks[i].done; saveData(); renderTasks();
            });
            taskList.appendChild(div);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); currentUser.tasks.splice(e.target.dataset.index, 1); saveData(); renderTasks();
            });
        });
        rewardBtn.classList.toggle('hidden', !(allDone && !currentUser.rewardClaimed));
    }

    rewardBtn.addEventListener('click', () => {
        currentUser.tokens += 10; currentUser.rewardClaimed = true;
        saveData(); renderTasks(); alert('🎉 잔디 토큰 10개를 획득했습니다!');
    });

    function updateTokenDisplay() {
        if(!currentUser) return;
        document.getElementById('token-balance-planner').innerText = currentUser.tokens;
        document.getElementById('token-balance-garden').innerText = currentUser.tokens;
    }

    let currentBrush = null; let brushPrice = 0;
    document.querySelectorAll('.shop-item').forEach(item => {
        item.addEventListener('click', (e) => {
            document.querySelectorAll('.shop-item').forEach(i => i.classList.remove('selected'));
            e.currentTarget.classList.add('selected'); currentBrush = e.currentTarget.dataset.type; brushPrice = parseInt(e.currentTarget.dataset.price);
            document.getElementById('current-brush').innerText = currentBrush === '' ? '지우개' : `${currentBrush} (설치 시 ${brushPrice}토큰 차감)`;
        });
    });

    function renderGarden() {
        const grid = document.getElementById('garden-grid'); grid.innerHTML = '';
        currentUser.garden.forEach((cell, index) => {
            const div = document.createElement('div'); div.className = 'garden-cell'; div.innerText = cell;
            div.addEventListener('click', () => plantItem(index)); grid.appendChild(div);
        });
    }

    function plantItem(index) {
        if (currentBrush === null) return alert('상점에서 아이템을 먼저 선택하세요!');
        if (currentBrush === '') { currentUser.garden[index] = ''; saveData(); renderGarden(); return; }
        if (currentUser.tokens >= brushPrice) {
            currentUser.tokens -= brushPrice; currentUser.garden[index] = currentBrush; saveData(); renderGarden();
        } else { alert('토큰이 부족합니다!'); }
    }

    let sessionSeconds = 0; let timerId = null; let isRunning = false; let lastPlantState = '🌱';
    function formatTime(totalSeconds) {
        const h = Math.floor(totalSeconds / 3600); const m = Math.floor((totalSeconds % 3600) / 60); const s = totalSeconds % 60;
        if(h > 0) return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        return `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }

    function initSubjectsDropdown() {
        const select = document.getElementById('subject-select'); select.innerHTML = '';
        for (const sub of Object.keys(currentUser.subjects)) {
            const opt = document.createElement('option'); opt.value = sub; opt.innerText = sub; select.appendChild(opt);
        }
    }

    function renderSubjectsStats() {
        const statsList = document.getElementById('stats-list'); statsList.innerHTML = '';
        for (const [sub, totalSecs] of Object.entries(currentUser.subjects)) {
            const row = document.createElement('div'); row.className = 'stat-row';
            row.innerHTML = `<span>${sub}</span> <span class="accent-text">${formatTime(totalSecs)}</span>`;
            statsList.appendChild(row);
        }
    }

    document.getElementById('add-subject-btn').addEventListener('click', () => {
        const val = document.getElementById('new-subject').value.trim();
        if(val && currentUser.subjects[val] === undefined) {
            currentUser.subjects[val] = 0; document.getElementById('new-subject').value = '';
            saveData(); initSubjectsDropdown(); renderSubjectsStats();
        }
    });

    function updateTimerUI() {
        document.getElementById('time-display').innerText = formatTime(sessionSeconds);
        let currentPlant = '🌱'; 
        if (sessionSeconds >= 3600) currentPlant = '🍎'; else if (sessionSeconds >= 1500) currentPlant = '🌳'; 
        else if (sessionSeconds >= 600) currentPlant = '🪴'; else if (sessionSeconds >= 60) currentPlant = '🌿'; 

        const visual = document.getElementById('plant-visual');
        if(currentPlant !== lastPlantState) {
            visual.innerText = currentPlant; lastPlantState = currentPlant; visual.classList.add('grow');
            setTimeout(() => visual.classList.remove('grow'), 300);
        }
    }

    document.getElementById('start-btn').addEventListener('click', () => {
        const btn = document.getElementById('start-btn');
        if (isRunning) { clearInterval(timerId); isRunning = false; btn.innerText = '계속'; btn.classList.replace('primary-btn', 'secondary-btn'); } 
        else {
            isRunning = true; btn.innerText = '일시정지'; btn.classList.replace('secondary-btn', 'primary-btn');
            timerId = setInterval(() => {
                sessionSeconds++; updateTimerUI();
                const selectedSub = document.getElementById('subject-select').value;
                currentUser.subjects[selectedSub]++; renderSubjectsStats(); 
                if(sessionSeconds % 10 === 0) saveData(); 
            }, 1000);
        }
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
        clearInterval(timerId); isRunning = false; sessionSeconds = 0; lastPlantState = '🌱';
        document.getElementById('plant-visual').innerText = '🌱'; updateTimerUI(); saveData(); 
        const btn = document.getElementById('start-btn'); btn.innerText = '시작'; btn.classList.replace('secondary-btn', 'primary-btn');
    });
});
