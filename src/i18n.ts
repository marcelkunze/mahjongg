import { Difficulty, Language, ThemeId } from './types';

export interface Translations {
  readonly appTitle: string;
  readonly tilesLeft: string;
  readonly movesLeft: string;
  readonly time: string;
  readonly newGame: string;
  readonly restartDeal: string;
  readonly layouts: string;
  readonly undo: string;
  readonly redo: string;
  readonly hint: string;
  readonly shuffle: string;
  readonly pause: string;
  readonly resume: string;
  readonly scores: string;
  readonly help: string;
  readonly highlightFree: string;
  readonly soundOn: string;
  readonly soundOff: string;
  readonly pausedTitle: string;
  readonly pausedDesc: string;
  readonly stuckTitle: string;
  readonly stuckDesc: string;
  readonly victoryTitle: string;
  readonly victoryDesc: string;
  readonly hintsUsed: string;
  readonly shufflesUsed: string;
  readonly finalTime: string;
  readonly playAgain: string;
  readonly chooseLayout: string;
  readonly chooseLayoutDesc: string;
  readonly scoresTitle: string;
  readonly scoresEmpty: string;
  readonly clearScores: string;
  readonly rankCol: string;
  readonly dateCol: string;
  readonly timeCol: string;
  readonly assistsCol: string;
  readonly close: string;
  readonly penaltyHintToast: string;
  readonly penaltyShuffleToast: string;
  readonly helpTitle: string;
  readonly helpRules: string;
  readonly shortcutNew: string;
  readonly shortcutUndo: string;
  readonly shortcutRedo: string;
  readonly shortcutHint: string;
  readonly shortcutShuffle: string;
  readonly shortcutPause: string;
  readonly difficultyLabel: Record<Difficulty, string>;
  readonly themeLabel: Record<ThemeId, string>;
}

const DE: Translations = {
  appTitle: 'Mahjongg',
  tilesLeft: 'Steine',
  movesLeft: 'Züge',
  time: 'Zeit',
  newGame: 'Neues Spiel',
  restartDeal: 'Neu starten',
  layouts: 'Aufbau',
  undo: 'Rückgängig',
  redo: 'Wiederholen',
  hint: 'Tipp',
  shuffle: 'Mischen',
  pause: 'Pause',
  resume: 'Fortsetzen',
  scores: 'Bestenliste',
  help: 'Hilfe',
  highlightFree: 'Freie Steine hervorheben',
  soundOn: 'Ton aktiv',
  soundOff: 'Ton stumm',
  pausedTitle: 'Spiel pausiert',
  pausedDesc: 'Die Steine sind verdeckt, solange die Uhr angehalten ist.',
  stuckTitle: 'Keine weiteren Züge möglich',
  stuckDesc: 'Mische die verbleibenden Steine (+60s) oder mache den letzten Zug rückgängig.',
  victoryTitle: 'Brett gemeistert!',
  victoryDesc: 'Alle 144 Steine wurden erfolgreich abgeräumt.',
  hintsUsed: 'Tipps',
  shufflesUsed: 'Gemischt',
  finalTime: 'Gesamtzeit',
  playAgain: 'Noch einmal spielen',
  chooseLayout: 'Spielaufbau wählen',
  chooseLayoutDesc: '10 klassische GNOME-Mahjongg-Aufbauten — jedes Spiel ist garantiert lösbar.',
  scoresTitle: 'Bestenliste',
  scoresEmpty: 'Noch keine Einträge für diesen Aufbau vorhanden.',
  clearScores: 'Liste leeren',
  rankCol: '#',
  dateCol: 'Datum',
  timeCol: 'Zeit',
  assistsCol: 'Hilfen',
  close: 'Schließen',
  penaltyHintToast: '+30s Zeitstrafe (Tipp)',
  penaltyShuffleToast: '+60s Zeitstrafe (Mischen)',
  helpTitle: 'Spielregeln & Tastenkürzel',
  helpRules:
    'Wähle zwei identische freie Steine aus, um sie vom Brett zu entfernen. Ein Stein ist frei, wenn kein anderer Stein auf ihm liegt und mindestens seine linke oder rechte Längsseite unberührt ist. Alle vier Blumensteine passen zueinander, ebenso alle vier Jahreszeitensteine.',
  shortcutNew: 'Neues Spiel starten',
  shortcutUndo: 'Zug rückgängig machen',
  shortcutRedo: 'Zug wiederholen',
  shortcutHint: 'Tipp anzeigen (+30s)',
  shortcutShuffle: 'Steine mischen (+60s)',
  shortcutPause: 'Spiel pausieren / fortsetzen',
  difficultyLabel: {
    easy: 'Leicht',
    medium: 'Mittel',
    hard: 'Schwer',
  },
  themeLabel: {
    jade: 'Porzellan & Jade',
    obsidian: 'Mitternachts-Obsidian',
    sakura: 'Kirschblüte',
    imperial: 'Kaiserliches Gold',
  },
};

const EN: Translations = {
  appTitle: 'Mahjongg',
  tilesLeft: 'Tiles',
  movesLeft: 'Moves',
  time: 'Time',
  newGame: 'New Game',
  restartDeal: 'Restart',
  layouts: 'Layout',
  undo: 'Undo',
  redo: 'Redo',
  hint: 'Hint',
  shuffle: 'Shuffle',
  pause: 'Pause',
  resume: 'Resume',
  scores: 'Scores',
  help: 'Help',
  highlightFree: 'Highlight free tiles',
  soundOn: 'Sound on',
  soundOff: 'Sound muted',
  pausedTitle: 'Game Paused',
  pausedDesc: 'Tiles are hidden while the timer is stopped.',
  stuckTitle: 'No More Moves Available',
  stuckDesc: 'Shuffle the remaining tiles (+60s) or undo your previous move.',
  victoryTitle: 'Board Cleared!',
  victoryDesc: 'All 144 tiles have been matched and cleared.',
  hintsUsed: 'Hints',
  shufflesUsed: 'Shuffles',
  finalTime: 'Total Time',
  playAgain: 'Play Again',
  chooseLayout: 'Choose Board Layout',
  chooseLayoutDesc: '10 classic GNOME Mahjongg layouts — every deal is guaranteed solvable.',
  scoresTitle: 'High Scores',
  scoresEmpty: 'No completed games recorded for this layout yet.',
  clearScores: 'Clear Scores',
  rankCol: '#',
  dateCol: 'Date',
  timeCol: 'Time',
  assistsCol: 'Assists',
  close: 'Close',
  penaltyHintToast: '+30s time penalty (Hint)',
  penaltyShuffleToast: '+60s time penalty (Shuffle)',
  helpTitle: 'Rules & Keyboard Shortcuts',
  helpRules:
    'Match pairs of identical free tiles to clear the board. A tile is free when no tile sits above it and at least its left or right side is open. Any two Flower tiles match each other, and any two Season tiles match each other.',
  shortcutNew: 'Start a new game',
  shortcutUndo: 'Undo move',
  shortcutRedo: 'Redo move',
  shortcutHint: 'Show hint (+30s)',
  shortcutShuffle: 'Shuffle remaining tiles (+60s)',
  shortcutPause: 'Pause / resume game',
  difficultyLabel: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  },
  themeLabel: {
    jade: 'Porcelain & Jade',
    obsidian: 'Midnight Obsidian',
    sakura: 'Sakura Blossom',
    imperial: 'Imperial Gold',
  },
};

export function t(lang: Language): Translations {
  return lang === 'de' ? DE : EN;
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
