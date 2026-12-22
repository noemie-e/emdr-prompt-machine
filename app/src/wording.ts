// All user-visible text in one place. Edit here; never hardcode strings in components.
export const W = {
  // Naming screen
  namingPrompt: 'A few words that point to it.',
  namingPlaceholder: 'Memory label…',
  namingBegin: 'Begin',
  namingTestChime: 'Test chime',

  // Replay screen
  replayInstruction: 'Run through the memory once, like a movie in your mind. Tap Done when you have finished.',
  replayDone: 'Done',

  // Page screen
  pagePromptCycle1: 'Notice how you feel. Write the emotions that come up, and draw any images connected to the memory.',
  pagePromptCycles2to4: 'Continue to explore what you feel, your body sensations, and the memory.',
  pagePlaceholder: 'Write freely…',
  pageWritingArea: 'Writing area',
  toolWrite: 'Write',
  toolPen: 'Pen',
  toolEraser: 'Eraser',
  toolUndo: 'Undo',
  inkColor1: 'Ink color one',
  inkColor2: 'Ink color two',
  inkSwitch: 'Switch ink color',
  earlierPages: 'Earlier pages',
  openPage: (n: number) => `Open page ${n}`,
  cycleLabel: (cycle: number) => 'ABCD'[cycle - 1] ?? '', // cycles 1–4; the final page is unlabeled
  pagePromptCycle5: 'How would you like to respond differently next time?',

  // Rating screen
  ratingQuestion: 'How disturbing is it right now, counting the memory and what you just wrote or drew?',
  ratingScaleLow: '0 calm',
  ratingScaleHigh: '10 worst',
  ratingNotSet: 'Not yet set',

  // Tapping screen
  tappingFirst: "Tap left and right on your arms, shoulders or knees. Tap at your own rhythm. Slow down only if you're having trouble focusing. Stay with the memory.",
  tappingLater: "Tap at your own rhythm. Slow down only if you're having trouble focusing. Stay with the memory.",
  tappingRegrounding: 'Tap at your own rhythm. Let your mind wander somewhere safe.',

  // Breath screen
  breathInstruction: 'One deep breath. Refocus on the memory.',
  breathPageLabel: 'Your page, read-only',
  breathRegrounding: 'One deep breath. Let your mind rest somewhere safe.',

  // Pause screen
  stopResume: 'Resume',
  stopSettle: 'Settle',
  stopEnd: 'End session',
  stopOutsideHelp: 'Outside help',

  // Grounding step
  groundingTitle: 'Settle',
  groundingStep1: 'Feel your feet on the floor. Notice the weight of your body in the seat.',
  groundingStep2: "Orient yourself: name today's date, the place you're in, and five things you can see.",
  groundingStep3: 'Six slow breaths: in for four counts, out for six.',
  groundingStep4: "Imagine a calm place that is yours. You don't need to describe it.",
  groundingBreatheIn: 'In',
  groundingBreatheOut: 'Out',
  groundingBreathCount: (n: number) => `Breath ${n} of 6`,
  groundingBreathsDone: 'Take your time.',
  groundingDone: 'Done',

  // Outside help
  outsideHelpTitle: "If you're in danger",
  outsideHelpCrisis: 'Call or text 988 (Suicide & Crisis Lifeline) or call 911.',
  outsideHelpGroup: 'You can also bring whatever came up to your group or a clinician.',

  // Closing screen
  closingQuestion: 'What would you like to keep from this session? Anything you leave is wiped from this device.',
  closingSaveWriting: 'Save my writing',
  closingSaveDrawings: 'Save my drawings',
  closingSaveRatings: 'Save my ratings',
  closingSave: 'Save selected',
  closingDiscard: 'Discard everything',
  closingQuiet: 'The session is over. Take as long as you need.',
  closingFinish: 'Finish',

  // First-run notice
  firstRunTitle: 'Before you start',
  firstRunBody: `This app guides you through a timed bilateral tapping session on one memory. It is not therapy and is not a substitute for your group, a clinician, or a facilitator.

A session invites you to focus on the most distressing parts of a memory for about 45 minutes.

Please use this app alongside your group or a clinician. If you are in crisis, if a clinician has advised against solo memory work, or if memory work tends to leave you feeling cut off from your body or surroundings, have support in place before you begin.`,
  firstRunConfirm: 'I understand — continue',

  // Passcode
  passcodeSetTitle: 'Choose a passcode',
  passcodeSetBody: 'You will enter it each time you open the app. Anything you save is locked with it.',
  passcodeSetWarning: "If you forget it, nothing saved can be recovered — not even by the app's author. Resetting it wipes everything saved.",
  passcodeField: 'Passcode',
  passcodeConfirmField: 'Passcode again',
  passcodeTooShort: (n: number) => `Use at least ${n} characters.`,
  passcodeMismatch: "The two passcodes don't match.",
  passcodeSetButton: 'Set passcode',
  passcodeWorking: 'One moment…',
  loginTitle: 'Enter your passcode',
  loginButton: 'Unlock',
  loginWrong: "That passcode doesn't match.",
  loginForgot: 'Forgot passcode',
  loginResetWarning: 'Resetting wipes everything saved on this device. This cannot be undone.',
  loginResetConfirm: 'Wipe everything and start over',
  loginResetCancel: 'Cancel',

  // Recovery copy
  recoveryQuestion: 'Keep a temporary encrypted copy while a session runs, so it can resume if the app crashes?',
  recoveryYes: 'Yes, keep a copy',
  recoveryNo: 'No',
  recoveryNote: 'The copy is deleted when the session ends. You can change this in settings.',
  resumeTitle: 'A session was interrupted.',
  resumeBody: (label: string) => `“${label}” — resume restarts the step you were on, with your page restored.`,
  resumeButton: 'Resume',
  resumeDiscard: 'Discard',

  // Settings
  settingsTitle: 'Settings',
  settingsRecovery: 'Keep a recovery copy while a session runs',
  settingsDeleteAll: 'Delete everything',
  settingsDeleteWarning: 'This deletes all saved pages, ratings and any recovery copy, and removes your passcode. It is immediate and permanent.',
  settingsDeleteConfirm: 'Yes, delete everything',
  settingsBrowserNote: "Everything is kept only on this device. Clearing this browser's data also erases it.",

  // Saved history
  history: 'Saved sessions',
  historyEmpty: 'Nothing saved yet.',
  historyLoading: 'One moment…',
  historyRatings: 'Ratings',
  historyRatingNone: '–',
  historyNoRatings: 'Ratings not saved',
  historyPages: 'Pages',
  historyOpen: (label: string, date: string) => `Open ${label}, ${date}`,
  historyDelete: 'Delete this session',
  historyDeleteWarning: 'This deletes the saved pages and ratings of this session. It cannot be undone.',
  historyDeleteConfirm: 'Yes, delete it',
  historyExport: 'Export ratings',
  historyPrint: 'Printable summary',
  printTitle: 'Disturbance ratings',
  printIntro: 'Self-rated disturbance, 0 (calm) to 10 (worst), taken after each of the five pages of a guided bilateral tapping session. Pages are not included.',
  printGenerated: (date: string) => `Printed ${date}`,
  printDate: 'Date',
  printMemory: 'Memory',
  printRating: (n: number) => `${n}`,
  printButton: 'Print',
  printSaveNote: 'To keep it as a file, choose Save as PDF in the print dialog.',
  historyExportNote: 'A spreadsheet file of dates, memory labels and ratings, to show a clinician. Pages are never exported.',

  // Review mode banner
  reviewModeBanner: 'Review mode. Nothing is saved.',
  reviewExit: 'Exit',
  reviewSteps: 'Steps',
  reviewReadAll: 'Read all',
  reviewSampleLabel: 'Sample memory',
  reviewSamplePage: 'Sample page: what the user wrote and drew in this cycle appears here, read-only.',
  reviewChimeEnd: 'End chime',
  reviewChimeStart: 'Start chime',
  reviewChimeTapStart: 'Tap start chime',
  reviewChimeWarning: 'Warning chime',
  reviewTitleRecovery: 'Recovery copy',
  reviewTitleNaming: 'Name the memory',
  reviewTitleReplay: 'Replay',
  reviewTitlePage: (letter: string) => `Page ${letter}`,
  reviewTitleFinalPage: 'Final page',
  reviewTitleTap: 'Tapping',
  reviewTitleRating: 'Rating',
  reviewTitleTapFirst: 'Tapping, first',
  reviewTitleTapLater: 'Tapping, later',
  reviewTitleBreath: 'Breath',
  reviewTitleRegroundTap: 'Regrounding tap',
  reviewTitleRegroundBreath: 'Regrounding breath',
  reviewTitleStop: 'Pause',
  reviewTitleClosing: 'Closing: save choices',
  reviewTitleClosingQuiet: 'Closing: quiet screen',
  reviewCapFirstRun: 'First run only',
  reviewCapLogin: 'Each time the app opens',
  reviewCapNaming: 'Ends when the user taps Begin',
  reviewCapReplay: 'Ends when the user taps Done',
  reviewCapPage: 'Write or draw, 5:00 in a session, warning at 4:00',
  reviewCapRating: 'Rate, 0:45 in a session',
  reviewCapTap: 'Tap, 1:00 in a session',
  reviewCapBreath: 'Breathe, 0:10 in a session',
  reviewCapStop: 'Any step after naming, when the user taps Pause',
  reviewCapGrounding: 'From Pause, Settle; or from the closing screen',
  reviewCapHelp: 'From Pause, grounding, settings or the closing screen',
  reviewCapClosing: 'After regrounding, or Pause then End session',
  reviewCapClosingQuiet: 'After the save choices',
  reviewCapResume: 'After a crash, once the passcode is entered',
  settingsReview: 'Review mode',
  settingsLightTheme: 'Light theme',

  // General
  stop: 'Pause',
  back: 'Back',
  next: 'Next',
  close: 'Close',
  yes: 'Yes',
  no: 'No',
  settings: 'Settings',
  menu: 'Menu',
} as const
