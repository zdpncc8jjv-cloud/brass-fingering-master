/**
 * 金管楽器運指データ
 */

const FINGERING_DATA = {
    trumpet: {
        name: "トランペット",
        types: {
            bb: {
                name: "B♭管",
                clef: "treble",
                transposition: -2,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings()
            },
            c: {
                name: "C管",
                clef: "treble",
                transposition: 0,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings()
            },
            eb: {
                name: "E♭管",
                clef: "treble",
                transposition: 3,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings()
            },
            piccolo: {
                name: "ピッコロ (B♭)",
                clef: "treble",
                transposition: 10,
                range: { min: "Gb/3", max: "A/5" },
                fingerings: generatePistonFingerings(true)
            }
        }
    },
    cornet: {
        name: "コルネット",
        types: {
            bb: {
                name: "B♭管",
                clef: "treble",
                transposition: -2,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings()
            }
        }
    },
    flugelhorn: {
        name: "フリューゲルホルン",
        types: {
            bb: {
                name: "B♭管",
                clef: "treble",
                transposition: -2,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings()
            }
        }
    },
    horn: {
        name: "ホルン",
        types: {
            f_bb_double: {
                name: "F/B♭フルダブル",
                clef: "treble",
                transposition: -7,
                range: { min: "F/3", max: "C/6" },
                fingerings: generateHornFingerings(true)
            },
            bb_single: {
                name: "B♭シングル",
                clef: "treble",
                transposition: -2,
                range: { min: "A/3", max: "C/6" },
                fingerings: generateHornFingerings(false)
            }
        }
    },
    euphonium: {
        name: "ユーフォニアム",
        types: {
            bass_c: {
                name: "Bass Clef in C",
                clef: "bass",
                transposition: 0,
                range: { min: "E/2", max: "Bb/4" },
                fingerings: generateEuphTubaFingerings("C")
            },
            treble_bb: {
                name: "Treble Clef in B♭",
                clef: "treble",
                transposition: -14,
                range: { min: "Gb/3", max: "C/6" },
                fingerings: generatePistonFingerings(true)
            }
        }
    },
    tuba: {
        name: "チューバ",
        types: {
            bb: {
                name: "B♭管",
                clef: "bass",
                transposition: 0,
                range: { min: "E/1", max: "Bb/3" },
                fingerings: generateEuphTubaFingerings("Bb")
            },
            c: {
                name: "C管",
                clef: "bass",
                transposition: 0,
                range: { min: "E/1", max: "Bb/3" },
                fingerings: generateEuphTubaFingerings("C")
            },
            eb: {
                name: "E♭管",
                clef: "bass",
                transposition: 0,
                range: { min: "E/1", max: "Bb/3" },
                fingerings: generateEuphTubaFingerings("Eb")
            },
            f: {
                name: "F管",
                clef: "bass",
                transposition: 0,
                range: { min: "E/1", max: "Bb/3" },
                fingerings: generateEuphTubaFingerings("F")
            }
        }
    }
};

function generatePistonFingerings(is4Piston = false) {
    const patterns = {
        "Gb/3": [[1, 2, 3]], "G/3": [[1, 3]], "Ab/3": [[2, 3]], "A/3": [[1, 2]], "Bb/3": [[1]], "B/3": [[2]],
        "C/4": [[0]], "Db/4": [[1, 2, 3]], "D/4": [[1, 3]], "Eb/4": [[2, 3]], "E/4": [[1, 2]], "F/4": [[1]], "Gb/4": [[2]], "G/4": [[0]],
        "Ab/4": [[2, 3]], "A/4": [[1, 2]], "Bb/4": [[1]], "B/4": [[2]], "C/5": [[0]], "Db/5": [[1, 2], [2, 3]], "D/5": [[1]], "Eb/5": [[2]], "E/5": [[0]], "F/5": [[1]], "Gb/5": [[2]], "G/5": [[0]],
        "Ab/5": [[2, 3]], "A/5": [[1, 2]], "Bb/5": [[1]], "B/5": [[2]], "C/6": [[0]]
    };
    if (is4Piston) {
        patterns["Gb/3"].push([4]); patterns["G/3"].push([4]); patterns["Db/4"].push([4]); patterns["D/4"].push([4]);
    }
    return patterns;
}

function generateHornFingerings(isDouble = true) {
    const data = {
        "F/3": [[0]], "Gb/3": [[2]], "G/3": [[0]], "Ab/3": [[2, 3]], "A/3": [[1, 2]], "Bb/3": [[1]], "B/3": [[2]],
        "C/4": [[0]], "Db/4": [[1, 2, 3]], "D/4": [[1, 3]], "Eb/4": [[2, 3]], "E/4": [[1, 2]], "F/4": [[1]], "Gb/4": [[2]], "G/4": [[0]],
        "Ab/4": [[2, 3], ["T", 2, 3]], "A/4": [[1, 2], ["T", 1, 2]], "Bb/4": [[1], ["T", 1]], "B/4": [[2], ["T", 2]], "C/5": [[0], ["T", 0]],
        "Db/5": [["T", 1, 2]], "D/5": [["T", 1]], "Eb/5": [["T", 2]], "E/5": [["T", 0]], "F/5": [["T", 1]], "Gb/5": [["T", 2]], "G/5": [["T", 0]],
        "Ab/5": [["T", 2, 3]], "A/5": [["T", 1, 2]], "Bb/5": [["T", 1]], "B/5": [["T", 2]], "C/6": [["T", 0]]
    };
    if (!isDouble) {
        const bbPatterns = {};
        for (let note in data) {
            const fingerings = data[note].filter(f => f.includes("T") || note >= "Ab/4");
            if (fingerings.length > 0) bbPatterns[note] = fingerings.map(f => f.filter(v => v !== "T"));
        }
        return bbPatterns;
    }
    return data;
}

function generateEuphTubaFingerings(key) {
    const staticBb = {
        "E/1": [[1, 2, 3, 4]], "F/1": [[1, 3, 4]], "Gb/1": [[2, 3, 4]], "G/1": [[1, 2, 4]], "Ab/1": [[1, 4]], "A/1": [[2, 4]], "Bb/1": [[0], [4]],
        "B/1": [[1, 2, 3]], "C/2": [[1, 3]], "Db/2": [[2, 3]], "D/2": [[1, 2]], "Eb/2": [[1]], "E/2": [[2]], "F/2": [[0]],
        "Gb/2": [[2, 3]], "G/2": [[1, 2]], "Ab/2": [[1]], "A/2": [[2]], "Bb/2": [[0]], "B/2": [[1, 2]], "C/3": [[1]], "Db/3": [[2]], "D/3": [[0]],
        "Eb/3": [[1]], "E/3": [[2]], "F/3": [[0]], "Gb/3": [[2, 3]], "G/3": [[1, 2]], "Ab/3": [[1]], "A/3": [[2]], "Bb/3": [[0]]
    };
    // 他の管種も基本は同じ運指パターン（実音表記のため、楽器の管種によって音符の位置が変わるだけ）
    return staticBb;
}

window.FINGERING_DATA = FINGERING_DATA;
