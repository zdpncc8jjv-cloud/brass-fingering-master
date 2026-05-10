/**
 * 統計・成績管理モジュール
 */

const STATS_KEY = 'brass_fingering_stats';

class StatsManager {
    constructor() {
        this.data = this.load();
    }

    load() {
        const saved = localStorage.getItem(STATS_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse stats", e);
            }
        }
        return {
            totalAnswers: 0,
            correctAnswers: 0,
            reactionTimes: [],
            bestTime: Infinity,
            dailyHistory: {},
            weakNotes: {},
            currentStreak: 0,
            maxStreak: 0,
            history: []
        };
    }

    save() {
        localStorage.setItem(STATS_KEY, JSON.stringify(this.data));
    }

    recordAnswer(note, isCorrect, time) {
        this.data.totalAnswers++;
        if (isCorrect) {
            this.data.correctAnswers++;
            this.data.currentStreak++;
            if (this.data.currentStreak > this.data.maxStreak) {
                this.data.maxStreak = this.data.currentStreak;
            }
            if (time < this.data.bestTime) {
                this.data.bestTime = time;
            }
            this.data.reactionTimes.push(time);
            if (this.data.reactionTimes.length > 50) this.data.reactionTimes.shift();
        } else {
            this.data.currentStreak = 0;
        }

        const today = new Date().toISOString().split('T')[0];
        this.data.dailyHistory[today] = (this.data.dailyHistory[today] || 0) + 1;

        if (!this.data.weakNotes[note]) {
            this.data.weakNotes[note] = { correct: 0, total: 0 };
        }
        this.data.weakNotes[note].total++;
        if (isCorrect) this.data.weakNotes[note].correct++;

        this.data.history.push({ note, isCorrect, time, date: new Date().getTime() });
        if (this.data.history.length > 100) this.data.history.shift();

        this.save();
    }

    getStats() {
        const avgTime = this.data.reactionTimes.length > 0 
            ? (this.data.reactionTimes.reduce((a, b) => a + b, 0) / this.data.reactionTimes.length).toFixed(2)
            : "-";
        
        const accuracy = this.data.totalAnswers > 0
            ? ((this.data.correctAnswers / this.data.totalAnswers) * 100).toFixed(1)
            : "0.0";

        return {
            ...this.data,
            avgTime,
            accuracy
        };
    }

    getWeakNotesSorted() {
        return Object.entries(this.data.weakNotes)
            .map(([note, stats]) => ({
                note,
                accuracy: (stats.correct / stats.total) * 100,
                total: stats.total
            }))
            .filter(item => item.total > 2)
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 5);
    }

    reset() {
        localStorage.removeItem(STATS_KEY);
        this.data = this.load();
    }
}

window.StatsManager = new StatsManager();
