/**
 * メインスクリプト
 */

class BrassApp {
    constructor() {
        this.currentInstrument = 'trumpet';
        this.currentType = 'bb';
        this.currentNote = null;
        this.pressedValves = new Set();
        this.startTime = null;
        this.isLocked = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateInstrumentOptions();
        this.nextQuestion();
        this.updateStatsDisplay();
    }

    setupEventListeners() {
        document.getElementById('instrument-select').addEventListener('change', (e) => {
            this.currentInstrument = e.target.value;
            this.updateTypeOptions();
            this.nextQuestion();
        });

        document.getElementById('type-select').addEventListener('change', (e) => {
            this.currentType = e.target.value;
            this.nextQuestion();
        });

        // 運指ボタン
        document.querySelectorAll('.valve-btn').forEach(btn => {
            const handleStart = (e) => {
                e.preventDefault();
                this.pressValve(btn.dataset.valve);
            };
            const handleEnd = (e) => {
                e.preventDefault();
                this.releaseValve(btn.dataset.valve);
            };
            btn.addEventListener('touchstart', handleStart, { passive: false });
            btn.addEventListener('touchend', handleEnd, { passive: false });
            btn.addEventListener('mousedown', handleStart);
            btn.addEventListener('mouseup', handleEnd);
            btn.addEventListener('mouseleave', handleEnd);
        });

        document.getElementById('reset-btn').addEventListener('click', () => this.resetStats());
        document.getElementById('stats-btn').addEventListener('click', () => this.showStatsModal());
        document.getElementById('fingering-chart-btn').addEventListener('click', () => this.showFingeringChart());
        
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
            });
        });
    }

    updateInstrumentOptions() {
        const select = document.getElementById('instrument-select');
        select.innerHTML = '';
        for (let id in FINGERING_DATA) {
            const opt = document.createElement('option');
            opt.value = id;
            opt.textContent = FINGERING_DATA[id].name;
            select.appendChild(opt);
        }
        this.updateTypeOptions();
    }

    updateTypeOptions() {
        const select = document.getElementById('type-select');
        select.innerHTML = '';
        const types = FINGERING_DATA[this.currentInstrument].types;
        for (let id in types) {
            const opt = document.createElement('option');
            opt.value = id;
            opt.textContent = types[id].name;
            select.appendChild(opt);
        }
        this.currentType = select.value;
        this.updateValveUI();
    }

    updateValveUI() {
        const container = document.getElementById('valves-container');
        const instrument = FINGERING_DATA[this.currentInstrument];
        
        if (this.currentInstrument === 'horn') {
            container.className = 'valves-layout-horn';
        } else {
            container.className = 'valves-layout-piston';
        }

        const valve4 = document.querySelector('.valve-btn[data-valve="4"]');
        const is4Piston = (this.currentInstrument === 'euphonium' || this.currentInstrument === 'tuba' || this.currentType === 'piccolo');
        valve4.style.display = is4Piston ? 'flex' : 'none';

        const valveT = document.querySelector('.valve-btn[data-valve="T"]');
        valveT.style.display = (this.currentInstrument === 'horn' && this.currentType === 'f_bb_double') ? 'flex' : 'none';
    }

    nextQuestion() {
        if (this.isLocked) return;
        
        const typeData = FINGERING_DATA[this.currentInstrument].types[this.currentType];
        const notes = Object.keys(typeData.fingerings);
        
        let newNote;
        do {
            newNote = notes[Math.floor(Math.random() * notes.length)];
        } while (newNote === this.currentNote && notes.length > 1);

        this.currentNote = newNote;
        this.renderScore(newNote, typeData.clef);
        this.startTime = Date.now();
        this.pressedValves.clear();
        this.updateValveVisuals();
        
        const feedback = document.getElementById('feedback');
        feedback.textContent = '';
        feedback.className = 'feedback-idle';
    }

    renderScore(noteName, clef) {
        const container = document.getElementById('score-container');
        container.innerHTML = '';
        
        const { Renderer, Stave, StaveNote, Accidental, Formatter } = Vex.Flow;
        const renderer = new Renderer(container, Renderer.Backends.SVG);
        
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.resize(width, height);
        const context = renderer.getContext();
        
        const stave = new Stave(0, 20, width);
        stave.addClef(clef).setContext(context).draw();

        const [name, octave] = noteName.split('/');
        const vexNoteName = name.toLowerCase() + '/' + octave;
        
        const note = new StaveNote({
            clef: clef,
            keys: [vexNoteName],
            duration: "q",
            auto_stem: true
        });

        if (name.includes('#')) {
            note.addModifier(new Accidental("#"), 0);
        } else if (name.includes('b')) {
            note.addModifier(new Accidental("b"), 0);
        }

        const voice = new Vex.Flow.Voice({num_beats: 1,  beat_value: 4});
        voice.addTickables([note]);
        new Formatter().joinVoices([voice]).format([voice], width - 50);
        voice.draw(context, stave);
    }

    pressValve(valve) {
        if (this.isLocked) return;
        this.pressedValves.add(valve);
        this.updateValveVisuals();
        this.checkAnswer();
    }

    releaseValve(valve) {
        if (this.isLocked) return;
        this.pressedValves.delete(valve);
        this.updateValveVisuals();
        this.checkAnswer();
    }

    updateValveVisuals() {
        document.querySelectorAll('.valve-btn').forEach(btn => {
            if (this.pressedValves.has(btn.dataset.valve)) {
                btn.classList.add('pressed');
            } else {
                btn.classList.remove('pressed');
            }
        });
    }

    checkAnswer() {
        const typeData = FINGERING_DATA[this.currentInstrument].types[this.currentType];
        const correctFingerings = typeData.fingerings[this.currentNote];
        
        const currentArr = Array.from(this.pressedValves).map(v => v === 'T' ? 'T' : parseInt(v)).sort();
        const judgeArr = currentArr.length === 0 ? [0] : currentArr;

        const isCorrect = correctFingerings.some(f => {
            const sortedF = [...f].sort();
            return JSON.stringify(sortedF) === JSON.stringify(judgeArr);
        });

        if (isCorrect) {
            this.handleCorrect();
        }
    }

    handleCorrect() {
        this.isLocked = true;
        const time = (Date.now() - this.startTime) / 1000;
        StatsManager.recordAnswer(this.currentNote, true, time);
        
        const feedback = document.getElementById('feedback');
        feedback.textContent = 'Correct!';
        feedback.className = 'feedback-correct';

        this.updateStatsDisplay();

        setTimeout(() => {
            this.isLocked = false;
            this.nextQuestion();
        }, 400);
    }

    updateStatsDisplay() {
        const stats = StatsManager.getStats();
        document.getElementById('stat-accuracy').textContent = stats.accuracy + '%';
        document.getElementById('stat-speed').textContent = stats.avgTime + 's';
        document.getElementById('stat-streak').textContent = stats.currentStreak;
    }

    showStatsModal() {
        const stats = StatsManager.getStats();
        const modal = document.getElementById('stats-modal');
        const content = modal.querySelector('.modal-body');
        
        const weakNotes = StatsManager.getWeakNotesSorted();
        const weakHtml = weakNotes.length > 0 
            ? weakNotes.map(n => `<li>${n.note}: ${n.accuracy.toFixed(1)}%</li>`).join('')
            : '<li>データ不足</li>';

        content.innerHTML = `
            <div class="stats-grid">
                <div class="stat-item"><span>累計回答</span><strong>${stats.totalAnswers}</strong></div>
                <div class="stat-item"><span>正答率</span><strong>${stats.accuracy}%</strong></div>
                <div class="stat-item"><span>平均速度</span><strong>${stats.avgTime}s</strong></div>
                <div class="stat-item"><span>最速記録</span><strong>${stats.bestTime === Infinity ? '-' : stats.bestTime.toFixed(2)}s</strong></div>
                <div class="stat-item"><span>最大コンボ</span><strong>${stats.maxStreak}</strong></div>
            </div>
            <h3>苦手な音</h3>
            <ul class="weak-notes-list">${weakHtml}</ul>
        `;
        
        modal.classList.add('active');
    }

    showFingeringChart() {
        const modal = document.getElementById('fingering-modal');
        const content = modal.querySelector('.modal-body');
        const typeData = FINGERING_DATA[this.currentInstrument].types[this.currentType];
        
        let html = '<table class="fingering-table"><thead><tr><th>音</th><th>運指</th></tr></thead><tbody>';
        for (let note in typeData.fingerings) {
            const f = typeData.fingerings[note].map(arr => arr.join('+')).join(' / ');
            html += `<tr><td>${note}</td><td>${f === '0' ? '開放' : f}</td></tr>`;
        }
        html += '</tbody></table>';
        
        content.innerHTML = html;
        modal.classList.add('active');
    }

    resetStats() {
        if (confirm('統計データをリセットしますか？')) {
            StatsManager.reset();
            this.updateStatsDisplay();
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.app = new BrassApp();
});
