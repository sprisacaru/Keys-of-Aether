// Hooks the browser tests use (window.__koa). Loaded last.
'use strict';
window.__koa = {
  layout,
  tierOf,
  chordAbout,
  chordShape,
  songChords,
  songProg,
  PROGS,
  get card() {
    return cc;
  },
  sudOpen,
  kbScreen,
  syncSnaps,
  saveStatus,
  songsPend,
  pauseGame,
  resumeGame,
  failAdvice,
  bkMake,
  bkRead,
  syncUndo,
  ctxNow: () => ctx,
  startWarm,
  renderWarm,
  warmSave,
  mergeWarm,
  myF,
  peak,
  myLevel,
  myKey,
  myPrice,
  myTier,
  hardStep,
  arcLv,
  songsSync,
  get songsNote() {
    return songsNote;
  },
  impOpen,
  impSave,
  impSum,
  get imp() {
    return imp;
  },
  get mySongs() {
    return mySongs;
  },
  myLocked,
  scBar,
  get engraved() {
    return !!(game && game.sc && !game.scFail);
  },
  get samples() {
    return Object.keys(SMP).length;
  },
  mapColour,
  openHub,
  mastery,
  wallet,
  dailyGet,
  confetti,
  makeReps,
  setPedal,
  release,
  startArcade,
  renderArcade,
  get arcade() {
    return ARC;
  },
  feelPhrase,
  startTrial,
  get take() {
    return lastTake;
  },
  shrineState: () =>
    shrine && {
      quiz: shrine.quiz,
      do: (!shrine.quiz && shrine.S.pages[shrine.step].do) || null,
      quizAll: shrine.S.quiz,
    },
  cloudSync,
  mergeSaves,
  get cloud() {
    return cloud;
  },
  startMic,
  get mic() {
    return mic;
  },
  openSettings,
  openHands,
  get hf() {
    return hf;
  },
  openShrine,
  answer,
  get shrine() {
    return shrine;
  },
  get game() {
    return game;
  },
  press,
  release,
  lessons,
  startGame,
  openIntro,
  renderMap,
  get save() {
    return save;
  },
};
