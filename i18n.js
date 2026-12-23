/* Giftly translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GiftlyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Giftly: birthdays, Eids and gift ideas',
      tagline: 'Never miss a birthday',
      skipLink: 'Skip to content', sections: 'Sections', language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saved: 'Saved', saveFailed: 'Could not save on this device',
      edit: 'Edit', delete: 'Delete', tabUpcoming: 'Coming up', people: 'People', gifts: 'Gifts', money: 'Money', show: 'Show', everyone: 'Everyone',

      welcomeTitle: 'Every birthday and Eid, with the right gift ready',
      welcomeHint: 'Add the people you buy for and their dates. Giftly tells you what is coming, keeps your gift ideas until you need them, and remembers what you gave so you never give the same thing twice.',
      pitch1: 'Birthdays, anniversaries and the Eids, in the Gregorian and Hijri calendars',
      pitch2: 'Save a gift idea the moment you hear it, for someone or for a date',
      pitch3: 'A warning before you give someone what they already got',
      pitch4: 'A budget for the year and for each occasion',
      addFirstPerson: 'Add someone', trySample: 'Try with a sample family',
      privacyNote: 'Everything stays on this device. No account, no server, no tracking.',
      sampleLoaded: 'Sample family added',

      comingUp: 'Coming up',
      needsGiftN: { one: '1 occasion soon with nothing bought yet', other: '{n} occasions soon with nothing bought yet' },
      next30: 'In the next 30 days', ideasSaved: 'Gift ideas saved', spentThisYear: 'Spent this year', ofBudget: 'of {budget}',
      nothingComing: 'Nothing in the next twelve months. Add a birthday or an Eid to get started.',
      addHolidays: 'Add holidays you celebrate',
      todayWord: 'Today', tomorrow: 'Tomorrow',
      daysAgo: { one: '1 day ago', other: '{n} days ago' },
      inDays: { one: 'in 1 day', other: 'in {n} days' },
      inMonths: { one: 'in about a month', other: 'in about {n} months' },
      turnsN: { one: 'turns 1', other: 'turns {n}' },
      yearsN: { one: '1 year', other: '{n} years' },
      ideasN: { one: '1 idea', other: '{n} ideas' },
      plan_none: 'No gift yet', plan_ready: 'Gift ready', plan_given: 'Given',

      noPeopleYet: 'Nobody is linked to this occasion yet. Edit it to choose who you buy for.',
      spentOfBudget: '{spent} of {budget}',
      giftsThisTime: 'Gifts this time', noGiftsYet: 'No gifts yet.', addGiftIdea: 'Add a gift', fromIdeaList: 'From their idea list',
      useForThis: 'Use for this', givenBefore: 'Given before', editOccasion: 'Edit occasion', markAs: 'Mark as {status}',
      status_idea: 'Idea', status_bought: 'Bought', status_wrapped: 'Wrapped', status_given: 'Given',
      hijriDate: '{d} {month} {y} AH',
      hm1: 'Muharram', hm2: 'Safar', hm3: 'Rabi al-Awwal', hm4: 'Rabi al-Thani', hm5: 'Jumada al-Ula', hm6: 'Jumada al-Akhira',
      hm7: 'Rajab', hm8: 'Shaaban', hm9: 'Ramadan', hm10: 'Shawwal', hm11: 'Dhu al-Qadah', hm12: 'Dhu al-Hijjah',

      noPeople: 'Nobody here yet.', birthdayWhen: 'Birthday {when}', nextWhen: '{what} {when}', noDates: 'No dates yet',
      givenN: { one: '1 given', other: '{n} given' },
      shareIdeas: 'Share ideas', occasions: 'Occasions', addOccasion: 'Add a date', passed: 'Already passed',
      noDatesHint: 'No dates yet. Add a birthday, an anniversary or an Eid.',
      ideasAndPlans: 'Ideas and plans', newIdea: 'New gift idea', someday: 'Someday', noIdeasPerson: 'No gift ideas yet.',
      about: 'About them', likes: 'Likes', sizes: 'Sizes', notes: 'Notes', givenHistory: 'Gifts given', noHistory: 'Nothing given yet. Gifts you mark as given show up here.',

      filter_open: 'To do', filter_idea: 'Ideas', filter_bought: 'Bought', filter_wrapped: 'Wrapped', filter_given: 'Given', filter_all: 'All',
      forWhom: 'For', noMatch: 'No gifts match.', noIdeas: 'No gift ideas yet. Tap "New gift idea" whenever one comes to mind.',
      giftsN: { one: '1 gift', other: '{n} gifts' },

      prevYear: 'Previous year', nextYear: 'Next year', spent: 'Spent', stillPlanned: 'Ideas not bought yet', left: 'Left', overBy: 'Over budget by',
      giftsGiven: 'Gifts given', yearlyBudget: 'Budget for the year', noBudget: 'No budget', byMonth: 'Spent by month', byPerson: 'Spent by person',
      nothingSpent: 'Nothing bought this year yet.', occasionBudgets: 'Occasions', noOccasionBudgets: 'Give an occasion a budget to see it here.',
      ringLabel: '{spent} spent of a {budget} budget', budgetSaved: 'Budget saved',

      name: 'Name', relation: 'Who they are to you', relationHint: 'Sister, friend, colleague…', colour: 'Colour',
      colour_rose: 'Rose', colour_coral: 'Coral', colour_amber: 'Amber', colour_olive: 'Olive', colour_teal: 'Teal', colour_sky: 'Sky', colour_indigo: 'Indigo', colour_plum: 'Plum',
      birthday: 'Birthday', day: 'Day', month: 'Month', yearOptional: 'Year (optional)', yearBorn: 'Year born', birthdayHint: 'With the year, Giftly shows the age they turn.',
      likesHint: 'Coffee, hiking, mystery novels…', sizesHint: 'Shirt M, shoes 39, ring 52…',
      nameNeeded: 'Please enter a name.', dayAndMonth: 'Choose both the day and the month.', noSuchDate: 'That date does not exist.',
      editPerson: 'Edit person', newPerson: 'New person', savedPerson: 'Saved {name}', addedPerson: 'Added {name}',

      kindLabel: 'Occasion',
      preset_birthday: 'Birthday', preset_anniversary: 'Wedding anniversary', preset_eid_fitr: 'Eid al-Fitr', preset_eid_adha: 'Eid al-Adha',
      preset_mawlid: 'Mawlid', preset_hijri_new_year: 'Islamic New Year', preset_yennayer: 'Yennayer', preset_christmas: 'Christmas',
      preset_valentines: "Valentine's Day", preset_graduation: 'Graduation', preset_wedding: 'Wedding', preset_new_baby: 'New baby', preset_other: 'Something else',
      addPeopleFirst: 'Add people first to choose who this is for.',
      titleLabel: 'Name of the occasion', titleHint: 'Leave empty to use the name shown.',
      calendar: 'Calendar', cal_greg: 'Every year', cal_hijri: 'Every year (Hijri)', cal_once: 'One time',
      remindMe: 'Remind me', daysBefore: { one: '1 day before', other: '{n} days before' }, onTheDay: 'On the day', budget: 'Budget',
      date: 'Date', yearStarted: 'Year it started', hijriHint: 'Moves about eleven days earlier each year. You can shift Hijri dates in Settings to match your local moon sighting.',
      yearHint: 'optional, to count the years',
      nextOn: 'Next: {date}, {when}', alreadyPassed: 'This date has passed.', pickDate: 'Choose a date.', titleNeeded: 'Give this occasion a name.',
      newOccasion: 'New occasion', savedOccasion: 'Saved {name}', addedOccasion: 'Added {name}',
      ofBirthday: "{name}'s birthday", ofAnniversary: "{name}'s anniversary", ofGraduation: "{name}'s graduation", ofWedding: "{name}'s wedding", ofNewBaby: "{name}'s new baby",

      giftLabel: 'Gift', giftHint: 'A book, a watch, a day out…', forWhen: 'For', somedayLong: 'Someday (no date yet)',
      price: 'Price', status: 'Status', where: 'Where to get it', whereHint: 'Shop, website or note',
      giftNeeded: 'Please describe the gift.', similarWarn: 'You gave {name} "{gift}" in {year}.',
      editGift: 'Edit gift', savedGift: 'Saved {name}', addedGift: 'Added {name}',

      theme: 'Appearance', theme_system: 'Same as device', theme_light: 'Light', theme_dark: 'Dark', currency: 'Currency', defaultRemind: 'Remind me by default',
      hijriShift: 'Hijri dates', dayLater: { one: '1 day later', other: '{n} days later' }, dayEarlier: { one: '1 day earlier', other: '{n} days earlier' },
      asCalculated: 'As calculated (Umm al-Qura)', hijriShiftHint: 'Today is {date}. Shift if your local moon sighting differs.',
      yourData: 'Your data', exportCalendar: 'Add to my calendar (.ics)', exportCalendarHint: 'Every occasion for the next three years, with reminders, for Google, Apple or Outlook calendar.',
      backup: 'Save a backup', restore: 'Restore a backup', eraseAll: 'Erase everything', eraseConfirm: 'Tap again to erase everything',
      restoreFailed: 'That file is not a Giftly backup.', restored: { one: 'Restored 1 person', other: 'Restored {n} people' },
      calendarSaved: 'Calendar file saved', backupSaved: 'Backup saved', erased: 'Everything erased',

      markedAs: '{name}: {status}', planned: '{name} planned for this occasion', deletedX: 'Deleted {name}',
      ideasFor: 'Gift ideas for {name}', copied: 'Copied', copyFailed: 'Could not copy'
    },

    fr: {
      pageTitle: 'Giftly : anniversaires, Aïds et idées cadeaux',
      tagline: 'Plus jamais d’anniversaire oublié',
      skipLink: 'Aller au contenu', sections: 'Rubriques', language: 'Langue', toggleTheme: 'Passer en clair ou en sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saved: 'Enregistré', saveFailed: 'Impossible d’enregistrer sur cet appareil',
      edit: 'Modifier', delete: 'Supprimer', tabUpcoming: 'À venir', people: 'Proches', gifts: 'Cadeaux', money: 'Budget', show: 'Afficher', everyone: 'Tout le monde',

      welcomeTitle: 'Chaque anniversaire et chaque Aïd, avec le bon cadeau prêt',
      welcomeHint: 'Ajoutez les personnes à qui vous offrez et leurs dates. Giftly vous dit ce qui arrive, garde vos idées cadeaux jusqu’au bon moment et se souvient de ce que vous avez offert pour ne jamais offrir deux fois la même chose.',
      pitch1: 'Anniversaires, mariages et Aïds, en calendrier grégorien et hégirien',
      pitch2: 'Notez une idée cadeau dès qu’elle vous vient, pour une personne ou une date',
      pitch3: 'Une alerte avant d’offrir ce que la personne a déjà reçu',
      pitch4: 'Un budget pour l’année et pour chaque occasion',
      addFirstPerson: 'Ajouter un proche', trySample: 'Essayer avec une famille exemple',
      privacyNote: 'Tout reste sur cet appareil. Pas de compte, pas de serveur, pas de pistage.',
      sampleLoaded: 'Famille exemple ajoutée',

      comingUp: 'À venir',
      needsGiftN: { one: '1 occasion proche sans rien d’acheté', other: '{n} occasions proches sans rien d’acheté' },
      next30: 'Dans les 30 prochains jours', ideasSaved: 'Idées cadeaux notées', spentThisYear: 'Dépensé cette année', ofBudget: 'sur {budget}',
      nothingComing: 'Rien dans les douze prochains mois. Ajoutez un anniversaire ou un Aïd pour commencer.',
      addHolidays: 'Ajoutez les fêtes que vous célébrez',
      todayWord: 'Aujourd’hui', tomorrow: 'Demain',
      daysAgo: { one: 'il y a {n} jour', other: 'il y a {n} jours' },
      inDays: { one: 'dans {n} jour', other: 'dans {n} jours' },
      inMonths: { one: 'dans environ un mois', other: 'dans environ {n} mois' },
      turnsN: { one: 'a {n} an', other: 'a {n} ans' },
      yearsN: { one: '{n} an', other: '{n} ans' },
      ideasN: { one: '{n} idée', other: '{n} idées' },
      plan_none: 'Pas encore de cadeau', plan_ready: 'Cadeau prêt', plan_given: 'Offert',

      noPeopleYet: 'Personne n’est encore lié à cette occasion. Modifiez-la pour choisir à qui vous offrez.',
      spentOfBudget: '{spent} sur {budget}',
      giftsThisTime: 'Cadeaux cette fois', noGiftsYet: 'Pas encore de cadeau.', addGiftIdea: 'Ajouter un cadeau', fromIdeaList: 'Dans sa liste d’idées',
      useForThis: 'Prévoir pour cette date', givenBefore: 'Déjà offert', editOccasion: 'Modifier l’occasion', markAs: 'Marquer comme {status}',
      status_idea: 'Idée', status_bought: 'Acheté', status_wrapped: 'Emballé', status_given: 'Offert',
      hijriDate: '{d} {month} {y} H',
      hm1: 'mouharram', hm2: 'safar', hm3: 'rabia al-awal', hm4: 'rabia ath-thani', hm5: 'joumada al-oula', hm6: 'joumada ath-thania',
      hm7: 'rajab', hm8: 'chaabane', hm9: 'ramadan', hm10: 'chawwal', hm11: 'dhou al-qi’da', hm12: 'dhou al-hijja',

      noPeople: 'Personne pour l’instant.', birthdayWhen: 'Anniversaire {when}', nextWhen: '{what} {when}', noDates: 'Pas encore de date',
      givenN: { one: '{n} offert', other: '{n} offerts' },
      shareIdeas: 'Partager les idées', occasions: 'Occasions', addOccasion: 'Ajouter une date', passed: 'Déjà passé',
      noDatesHint: 'Pas encore de date. Ajoutez un anniversaire, un mariage ou un Aïd.',
      ideasAndPlans: 'Idées et projets', newIdea: 'Nouvelle idée cadeau', someday: 'Un jour', noIdeasPerson: 'Pas encore d’idée cadeau.',
      about: 'À son sujet', likes: 'Aime', sizes: 'Tailles', notes: 'Notes', givenHistory: 'Cadeaux offerts', noHistory: 'Rien d’offert pour l’instant. Les cadeaux marqués comme offerts apparaissent ici.',

      filter_open: 'À faire', filter_idea: 'Idées', filter_bought: 'Achetés', filter_wrapped: 'Emballés', filter_given: 'Offerts', filter_all: 'Tous',
      forWhom: 'Pour', noMatch: 'Aucun cadeau ne correspond.', noIdeas: 'Pas encore d’idée cadeau. Touchez « Nouvelle idée cadeau » dès qu’une idée vous vient.',
      giftsN: { one: '{n} cadeau', other: '{n} cadeaux' },

      prevYear: 'Année précédente', nextYear: 'Année suivante', spent: 'Dépensé', stillPlanned: 'Idées pas encore achetées', left: 'Reste', overBy: 'Dépassement',
      giftsGiven: 'Cadeaux offerts', yearlyBudget: 'Budget de l’année', noBudget: 'Pas de budget', byMonth: 'Dépenses par mois', byPerson: 'Dépenses par personne',
      nothingSpent: 'Rien d’acheté cette année pour l’instant.', occasionBudgets: 'Occasions', noOccasionBudgets: 'Donnez un budget à une occasion pour la voir ici.',
      ringLabel: '{spent} dépensés sur un budget de {budget}', budgetSaved: 'Budget enregistré',

      name: 'Nom', relation: 'Qui est-ce pour vous', relationHint: 'Sœur, ami, collègue…', colour: 'Couleur',
      colour_rose: 'Rose', colour_coral: 'Corail', colour_amber: 'Ambre', colour_olive: 'Olive', colour_teal: 'Sarcelle', colour_sky: 'Ciel', colour_indigo: 'Indigo', colour_plum: 'Prune',
      birthday: 'Anniversaire', day: 'Jour', month: 'Mois', yearOptional: 'Année (facultatif)', yearBorn: 'Année de naissance', birthdayHint: 'Avec l’année, Giftly affiche l’âge atteint.',
      likesHint: 'Café, randonnée, romans policiers…', sizesHint: 'Chemise M, chaussures 39, bague 52…',
      nameNeeded: 'Indiquez un nom.', dayAndMonth: 'Choisissez le jour et le mois.', noSuchDate: 'Cette date n’existe pas.',
      editPerson: 'Modifier la personne', newPerson: 'Nouveau proche', savedPerson: '{name} enregistré', addedPerson: '{name} ajouté',

      kindLabel: 'Occasion',
      preset_birthday: 'Anniversaire', preset_anniversary: 'Anniversaire de mariage', preset_eid_fitr: 'Aïd el-Fitr', preset_eid_adha: 'Aïd el-Adha',
      preset_mawlid: 'Mawlid', preset_hijri_new_year: 'Nouvel an de l’Hégire', preset_yennayer: 'Yennayer', preset_christmas: 'Noël',
      preset_valentines: 'Saint-Valentin', preset_graduation: 'Remise de diplôme', preset_wedding: 'Mariage', preset_new_baby: 'Naissance', preset_other: 'Autre chose',
      addPeopleFirst: 'Ajoutez d’abord des proches pour choisir à qui c’est destiné.',
      titleLabel: 'Nom de l’occasion', titleHint: 'Laissez vide pour garder le nom affiché.',
      calendar: 'Calendrier', cal_greg: 'Chaque année', cal_hijri: 'Chaque année (hégirien)', cal_once: 'Une seule fois',
      remindMe: 'Me rappeler', daysBefore: { one: '{n} jour avant', other: '{n} jours avant' }, onTheDay: 'Le jour même', budget: 'Budget',
      date: 'Date', yearStarted: 'Année de début', hijriHint: 'Avance d’environ onze jours chaque année. Vous pouvez décaler les dates hégiriennes dans les réglages selon l’observation locale de la lune.',
      yearHint: 'facultatif, pour compter les années',
      nextOn: 'Prochaine fois : {date}, {when}', alreadyPassed: 'Cette date est passée.', pickDate: 'Choisissez une date.', titleNeeded: 'Donnez un nom à cette occasion.',
      newOccasion: 'Nouvelle occasion', savedOccasion: '{name} enregistré', addedOccasion: '{name} ajouté',
      ofBirthday: 'Anniversaire de {name}', ofAnniversary: 'Anniversaire de mariage de {name}', ofGraduation: 'Diplôme de {name}', ofWedding: 'Mariage de {name}', ofNewBaby: 'Naissance chez {name}',

      giftLabel: 'Cadeau', giftHint: 'Un livre, une montre, une sortie…', forWhen: 'Pour', somedayLong: 'Un jour (pas encore de date)',
      price: 'Prix', status: 'État', where: 'Où le trouver', whereHint: 'Magasin, site ou note',
      giftNeeded: 'Décrivez le cadeau.', similarWarn: 'Vous avez offert « {gift} » à {name} en {year}.',
      editGift: 'Modifier le cadeau', savedGift: '{name} enregistré', addedGift: '{name} ajouté',

      theme: 'Apparence', theme_system: 'Comme l’appareil', theme_light: 'Clair', theme_dark: 'Sombre', currency: 'Devise', defaultRemind: 'Rappel par défaut',
      hijriShift: 'Dates hégiriennes', dayLater: { one: '{n} jour plus tard', other: '{n} jours plus tard' }, dayEarlier: { one: '{n} jour plus tôt', other: '{n} jours plus tôt' },
      asCalculated: 'Selon le calcul (Umm al-Qura)', hijriShiftHint: 'Nous sommes le {date}. Décalez si l’observation locale de la lune diffère.',
      yourData: 'Vos données', exportCalendar: 'Ajouter à mon agenda (.ics)', exportCalendarHint: 'Toutes les occasions des trois prochaines années, avec rappels, pour Google, Apple ou Outlook.',
      backup: 'Enregistrer une sauvegarde', restore: 'Restaurer une sauvegarde', eraseAll: 'Tout effacer', eraseConfirm: 'Touchez encore pour tout effacer',
      restoreFailed: 'Ce fichier n’est pas une sauvegarde Giftly.', restored: { one: '{n} personne restaurée', other: '{n} personnes restaurées' },
      calendarSaved: 'Fichier agenda enregistré', backupSaved: 'Sauvegarde enregistrée', erased: 'Tout a été effacé',

      markedAs: '{name} : {status}', planned: '{name} prévu pour cette occasion', deletedX: '{name} supprimé',
      ideasFor: 'Idées cadeaux pour {name}', copied: 'Copié', copyFailed: 'Copie impossible'
    },

    ar: {
      pageTitle: 'Giftly: أعياد الميلاد والأعياد وأفكار الهدايا',
      tagline: 'لن تنسى عيد ميلاد بعد اليوم',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', language: 'اللغة', toggleTheme: 'التبديل بين الفاتح والداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تم التراجع', save: 'حفظ', saved: 'تم الحفظ', saveFailed: 'تعذّر الحفظ على هذا الجهاز',
      edit: 'تعديل', delete: 'حذف', tabUpcoming: 'القادم', people: 'الأحبّة', gifts: 'الهدايا', money: 'الميزانية', show: 'عرض', everyone: 'الجميع',

      welcomeTitle: 'كل عيد ميلاد وكل عيد، والهدية المناسبة جاهزة',
      welcomeHint: 'أضف من تهديهم ومناسباتهم. يخبرك Giftly بما هو قادم، ويحفظ أفكار الهدايا إلى أن تحتاجها، ويتذكّر ما أهديته حتى لا تهدي الشيء نفسه مرتين.',
      pitch1: 'أعياد الميلاد وذكريات الزواج والأعياد، بالتقويمين الميلادي والهجري',
      pitch2: 'دوّن فكرة الهدية لحظة سماعها، لشخص ما أو لمناسبة معيّنة',
      pitch3: 'تنبيه قبل أن تهدي شخصًا ما سبق أن أهديته',
      pitch4: 'ميزانية للسنة ولكل مناسبة',
      addFirstPerson: 'أضف شخصًا', trySample: 'جرّب بعائلة نموذجية',
      privacyNote: 'كل شيء يبقى على هذا الجهاز. بلا حساب ولا خادم ولا تتبّع.',
      sampleLoaded: 'تمت إضافة العائلة النموذجية',

      comingUp: 'القادم',
      needsGiftN: { zero: 'لا مناسبات قريبة بلا هدية', one: 'مناسبة قريبة لم يُشترَ لها شيء بعد', two: 'مناسبتان قريبتان لم يُشترَ لهما شيء بعد', few: '{n} مناسبات قريبة لم يُشترَ لها شيء بعد', many: '{n} مناسبة قريبة لم يُشترَ لها شيء بعد', other: '{n} مناسبة قريبة لم يُشترَ لها شيء بعد' },
      next30: 'خلال 30 يومًا القادمة', ideasSaved: 'أفكار هدايا محفوظة', spentThisYear: 'المصروف هذه السنة', ofBudget: 'من {budget}',
      nothingComing: 'لا شيء خلال الاثني عشر شهرًا القادمة. أضف عيد ميلاد أو عيدًا للبدء.',
      addHolidays: 'أضف الأعياد التي تحتفل بها',
      todayWord: 'اليوم', tomorrow: 'غدًا',
      daysAgo: { zero: 'اليوم', one: 'منذ يوم', two: 'منذ يومين', few: 'منذ {n} أيام', many: 'منذ {n} يومًا', other: 'منذ {n} يوم' },
      inDays: { zero: 'اليوم', one: 'بعد يوم', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' },
      inMonths: { zero: 'هذا الشهر', one: 'بعد شهر تقريبًا', two: 'بعد شهرين تقريبًا', few: 'بعد {n} أشهر تقريبًا', many: 'بعد {n} شهرًا تقريبًا', other: 'بعد {n} شهر تقريبًا' },
      turnsN: { zero: 'العمر {n}', one: 'العمر سنة', two: 'العمر سنتان', few: 'العمر {n} سنوات', many: 'العمر {n} سنة', other: 'العمر {n} سنة' },
      yearsN: { zero: '{n} سنة', one: 'سنة واحدة', two: 'سنتان', few: '{n} سنوات', many: '{n} سنة', other: '{n} سنة' },
      ideasN: { zero: 'لا أفكار', one: 'فكرة واحدة', two: 'فكرتان', few: '{n} أفكار', many: '{n} فكرة', other: '{n} فكرة' },
      plan_none: 'لا هدية بعد', plan_ready: 'الهدية جاهزة', plan_given: 'أُهديت',

      noPeopleYet: 'لم يُربط أحد بهذه المناسبة بعد. عدّلها لتختار من تهديهم.',
      spentOfBudget: '{spent} من {budget}',
      giftsThisTime: 'هدايا هذه المرة', noGiftsYet: 'لا هدايا بعد.', addGiftIdea: 'أضف هدية', fromIdeaList: 'من قائمة الأفكار',
      useForThis: 'خصّصها لهذه المناسبة', givenBefore: 'أُهدي من قبل', editOccasion: 'تعديل المناسبة', markAs: 'اجعلها: {status}',
      status_idea: 'فكرة', status_bought: 'اشتُريت', status_wrapped: 'غُلّفت', status_given: 'أُهديت',
      hijriDate: '{d} {month} {y} هـ',
      hm1: 'محرّم', hm2: 'صفر', hm3: 'ربيع الأول', hm4: 'ربيع الآخر', hm5: 'جمادى الأولى', hm6: 'جمادى الآخرة',
      hm7: 'رجب', hm8: 'شعبان', hm9: 'رمضان', hm10: 'شوّال', hm11: 'ذو القعدة', hm12: 'ذو الحجّة',

      noPeople: 'لا أحد هنا بعد.', birthdayWhen: 'عيد الميلاد {when}', nextWhen: '{what} {when}', noDates: 'لا مناسبات بعد',
      givenN: { zero: 'لا هدايا مُهداة', one: 'هدية مُهداة', two: 'هديتان مُهداتان', few: '{n} هدايا مُهداة', many: '{n} هدية مُهداة', other: '{n} هدية مُهداة' },
      shareIdeas: 'مشاركة الأفكار', occasions: 'المناسبات', addOccasion: 'أضف مناسبة', passed: 'مضت',
      noDatesHint: 'لا مناسبات بعد. أضف عيد ميلاد أو ذكرى زواج أو عيدًا.',
      ideasAndPlans: 'الأفكار والخطط', newIdea: 'فكرة هدية جديدة', someday: 'يومًا ما', noIdeasPerson: 'لا أفكار هدايا بعد.',
      about: 'نبذة', likes: 'الاهتمامات', sizes: 'المقاسات', notes: 'ملاحظات', givenHistory: 'الهدايا المُهداة', noHistory: 'لم تُهدِ شيئًا بعد. تظهر هنا الهدايا التي تضع عليها «أُهديت».',

      filter_open: 'المتبقّي', filter_idea: 'أفكار', filter_bought: 'اشتُريت', filter_wrapped: 'غُلّفت', filter_given: 'أُهديت', filter_all: 'الكل',
      forWhom: 'لِـ', noMatch: 'لا هدايا مطابقة.', noIdeas: 'لا أفكار هدايا بعد. اضغط «فكرة هدية جديدة» كلما خطرت لك فكرة.',
      giftsN: { zero: 'لا هدايا', one: 'هدية واحدة', two: 'هديتان', few: '{n} هدايا', many: '{n} هدية', other: '{n} هدية' },

      prevYear: 'السنة السابقة', nextYear: 'السنة التالية', spent: 'المصروف', stillPlanned: 'أفكار لم تُشترَ بعد', left: 'المتبقّي', overBy: 'تجاوز الميزانية بـ',
      giftsGiven: 'هدايا مُهداة', yearlyBudget: 'ميزانية السنة', noBudget: 'بلا ميزانية', byMonth: 'المصروف حسب الشهر', byPerson: 'المصروف حسب الشخص',
      nothingSpent: 'لم يُشترَ شيء هذه السنة بعد.', occasionBudgets: 'المناسبات', noOccasionBudgets: 'حدّد ميزانية لمناسبة لتظهر هنا.',
      ringLabel: 'صُرف {spent} من ميزانية {budget}', budgetSaved: 'تم حفظ الميزانية',

      name: 'الاسم', relation: 'صلة القرابة', relationHint: 'أخت، صديق، زميل…', colour: 'اللون',
      colour_rose: 'وردي', colour_coral: 'مرجاني', colour_amber: 'كهرماني', colour_olive: 'زيتوني', colour_teal: 'فيروزي', colour_sky: 'سماوي', colour_indigo: 'نيلي', colour_plum: 'برقوقي',
      birthday: 'عيد الميلاد', day: 'اليوم', month: 'الشهر', yearOptional: 'السنة (اختياري)', yearBorn: 'سنة الميلاد', birthdayHint: 'مع السنة، يعرض Giftly العمر الذي سيبلغه.',
      likesHint: 'القهوة، المشي، الروايات البوليسية…', sizesHint: 'قميص M، حذاء 39، خاتم 52…',
      nameNeeded: 'يرجى إدخال اسم.', dayAndMonth: 'اختر اليوم والشهر معًا.', noSuchDate: 'هذا التاريخ غير موجود.',
      editPerson: 'تعديل الشخص', newPerson: 'شخص جديد', savedPerson: 'تم حفظ {name}', addedPerson: 'تمت إضافة {name}',

      kindLabel: 'المناسبة',
      preset_birthday: 'عيد ميلاد', preset_anniversary: 'ذكرى الزواج', preset_eid_fitr: 'عيد الفطر', preset_eid_adha: 'عيد الأضحى',
      preset_mawlid: 'المولد النبوي', preset_hijri_new_year: 'رأس السنة الهجرية', preset_yennayer: 'يناير (رأس السنة الأمازيغية)', preset_christmas: 'عيد الميلاد المجيد',
      preset_valentines: 'عيد الحب', preset_graduation: 'تخرّج', preset_wedding: 'عرس', preset_new_baby: 'مولود جديد', preset_other: 'مناسبة أخرى',
      addPeopleFirst: 'أضف أشخاصًا أولًا لتختار لمن هذه المناسبة.',
      titleLabel: 'اسم المناسبة', titleHint: 'اتركه فارغًا لاستعمال الاسم المعروض.',
      calendar: 'التقويم', cal_greg: 'كل سنة', cal_hijri: 'كل سنة (هجري)', cal_once: 'مرة واحدة',
      remindMe: 'ذكّرني', daysBefore: { zero: 'في اليوم نفسه', one: 'قبل يوم', two: 'قبل يومين', few: 'قبل {n} أيام', many: 'قبل {n} يومًا', other: 'قبل {n} يوم' }, onTheDay: 'في اليوم نفسه', budget: 'الميزانية',
      date: 'التاريخ', yearStarted: 'سنة البداية', hijriHint: 'تتقدّم نحو أحد عشر يومًا كل سنة. يمكنك إزاحة التواريخ الهجرية في الإعدادات لتوافق رؤية الهلال عندك.',
      yearHint: 'اختياري، لعدّ السنوات',
      nextOn: 'المرة القادمة: {date}، {when}', alreadyPassed: 'مضى هذا التاريخ.', pickDate: 'اختر تاريخًا.', titleNeeded: 'أعطِ هذه المناسبة اسمًا.',
      newOccasion: 'مناسبة جديدة', savedOccasion: 'تم حفظ {name}', addedOccasion: 'تمت إضافة {name}',
      ofBirthday: 'عيد ميلاد {name}', ofAnniversary: 'ذكرى زواج {name}', ofGraduation: 'تخرّج {name}', ofWedding: 'عرس {name}', ofNewBaby: 'مولود جديد عند {name}',

      giftLabel: 'الهدية', giftHint: 'كتاب، ساعة، نزهة…', forWhen: 'لمناسبة', somedayLong: 'يومًا ما (بلا تاريخ بعد)',
      price: 'السعر', status: 'الحالة', where: 'من أين تُشترى', whereHint: 'متجر أو موقع أو ملاحظة',
      giftNeeded: 'يرجى وصف الهدية.', similarWarn: 'سبق أن أهديت {name} «{gift}» سنة {year}.',
      editGift: 'تعديل الهدية', savedGift: 'تم حفظ {name}', addedGift: 'تمت إضافة {name}',

      theme: 'المظهر', theme_system: 'مثل الجهاز', theme_light: 'فاتح', theme_dark: 'داكن', currency: 'العملة', defaultRemind: 'التذكير الافتراضي',
      hijriShift: 'التواريخ الهجرية', dayLater: { zero: 'بلا إزاحة', one: 'بعد يوم', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' },
      dayEarlier: { zero: 'بلا إزاحة', one: 'قبل يوم', two: 'قبل يومين', few: 'قبل {n} أيام', many: 'قبل {n} يومًا', other: 'قبل {n} يوم' },
      asCalculated: 'حسب الحساب (أم القرى)', hijriShiftHint: 'اليوم {date}. أزِح التاريخ إن اختلفت رؤية الهلال عندك.',
      yourData: 'بياناتك', exportCalendar: 'أضف إلى تقويمي (.ics)', exportCalendarHint: 'كل المناسبات للسنوات الثلاث القادمة مع التذكيرات، لتقويم Google أو Apple أو Outlook.',
      backup: 'حفظ نسخة احتياطية', restore: 'استعادة نسخة احتياطية', eraseAll: 'مسح كل شيء', eraseConfirm: 'اضغط مرة أخرى لمسح كل شيء',
      restoreFailed: 'هذا الملف ليس نسخة احتياطية من Giftly.', restored: { zero: 'لم يُستعَد أحد', one: 'تمت استعادة شخص واحد', two: 'تمت استعادة شخصين', few: 'تمت استعادة {n} أشخاص', many: 'تمت استعادة {n} شخصًا', other: 'تمت استعادة {n} شخص' },
      calendarSaved: 'تم حفظ ملف التقويم', backupSaved: 'تم حفظ النسخة الاحتياطية', erased: 'تم مسح كل شيء',

      markedAs: '{name}: {status}', planned: 'خُصّصت {name} لهذه المناسبة', deletedX: 'تم حذف {name}',
      ideasFor: 'أفكار هدايا لـ{name}', copied: 'تم النسخ', copyFailed: 'تعذّر النسخ'
    }
  };

  var SAMPLE = {
    en: {
      people: [
        { name: 'Sarah', relation: 'Sister', likes: 'Gardening, good tea, crime novels', sizes: 'Scarves over hats' },
        { name: 'Tom', relation: 'Brother-in-law', likes: 'Football, coffee gadgets' },
        { name: 'Maya', relation: 'Niece', likes: 'Space, drawing, cycling', sizes: 'Age 9' },
        { name: 'Helen', relation: 'Mum', likes: 'Reading in the evening, her garden' }
      ],
      gifts: ['Silk scarf', 'Pottery class voucher', 'Perfume', 'Science kit', 'Bike helmet', 'Reading lamp', 'Warm slippers', 'Leather wallet', 'Dress for Eid', 'Watch']
    },
    fr: {
      people: [
        { name: 'Sarah', relation: 'Ma sœur', likes: 'Jardinage, bon thé, polars', sizes: 'Plutôt foulards que bonnets' },
        { name: 'Karim', relation: 'Mon beau-frère', likes: 'Football, accessoires à café' },
        { name: 'Inès', relation: 'Ma nièce', likes: 'L’espace, le dessin, le vélo', sizes: '9 ans' },
        { name: 'Nadia', relation: 'Maman', likes: 'Lire le soir, son jardin' }
      ],
      gifts: ['Foulard en soie', 'Bon pour un atelier de poterie', 'Parfum', 'Kit de sciences', 'Casque de vélo', 'Lampe de lecture', 'Chaussons chauds', 'Portefeuille en cuir', 'Robe pour l’Aïd', 'Montre']
    },
    ar: {
      people: [
        { name: 'سارة', relation: 'أختي', likes: 'البستنة، الشاي الجيد، الروايات البوليسية', sizes: 'تفضّل الأوشحة' },
        { name: 'كريم', relation: 'زوج أختي', likes: 'كرة القدم، أدوات القهوة' },
        { name: 'ياسمين', relation: 'ابنة أختي', likes: 'الفضاء، الرسم، الدراجة', sizes: '9 سنوات' },
        { name: 'خديجة', relation: 'أمي', likes: 'القراءة مساءً، حديقتها' }
      ],
      gifts: ['وشاح حريري', 'قسيمة ورشة فخّار', 'عطر', 'علبة تجارب علمية', 'خوذة دراجة', 'مصباح قراءة', 'نعال دافئة', 'محفظة جلدية', 'فستان العيد', 'ساعة يد']
    }
  };

  var rules = {};
  function pluralForm(lang, n) {
    var loc = (LANGS[lang] || LANGS.en).locale;
    if (!rules[loc]) {
      try { rules[loc] = new Intl.PluralRules(loc); } catch (e) { rules[loc] = { select: function (x) { return x === 1 ? 'one' : 'other'; } }; }
    }
    return rules[loc].select(n);
  }

  function t(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = key in table ? table[key] : STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = vars && typeof vars.n === 'number' ? vars.n : 0;
      v = v[pluralForm(lang in STRINGS ? lang : 'en', n)] || v.other;
    }
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }

  function detect(list) {
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS[code]) return code;
    }
    return 'en';
  }

  function currencyFor(lang) { return { en: 'USD', fr: 'EUR', ar: 'DZD' }[lang] || 'USD'; }
  function samplePeople(lang) { return (SAMPLE[lang] || SAMPLE.en).people; }
  function sampleGifts(lang) { return (SAMPLE[lang] || SAMPLE.en).gifts; }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, detect: detect, currencyFor: currencyFor, samplePeople: samplePeople, sampleGifts: sampleGifts };
});
