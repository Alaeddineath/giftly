<p align="center"><img src="docs/banner.svg" alt="Giftly: birthdays, Eids and gift ideas, in one place" width="100%"></p>

# Giftly

A gift planner for the people you care about. Add them and their dates, and Giftly tells you what is coming up, keeps every gift idea until you need it, and remembers what you gave so you never give the same thing twice. Birthdays and anniversaries follow the Gregorian calendar, and the Eids and other Islamic occasions follow the Hijri calendar, so they move about eleven days earlier each year without you having to look them up.

No account, no server, no tracking. Everything stays in your browser and it works offline.

## Features

- **Everything coming up.** The next twelve months, month by month, with how many days are left, the age someone turns or the years since a wedding, and whether a gift is still missing, only an idea, ready or given. Occasions that are close and have nothing bought yet are listed at the top, and the tab shows how many there are.
- **Two calendars.** Every occasion repeats every year, every year in the Hijri calendar, or happens once (a wedding, a graduation, a new baby). Hijri dates use the Umm al-Qura calendar, and you can shift them by a day or two to match your local moon sighting. Each date is shown in both calendars.
- **Holidays in one tap.** Eid al-Fitr, Eid al-Adha, the Mawlid, the Islamic New Year, Yennayer, Christmas and Valentine's Day come with their dates filled in, for everyone or only the people you choose. 29 February birthdays fall on the 28th in other years.
- **Gift ideas that wait for the right day.** Save an idea for someone the moment you hear it, with a price and where to get it, either for a date or for "someday". When the day comes, the occasion shows their saved ideas so you can plan one for it. Move each gift from idea to bought, wrapped and given with one tap.
- **No repeats.** When you type a gift that sounds like one you already gave that person, Giftly tells you what it was and the year, in English, French or Arabic, even with accents or a different word ending.
- **People.** A colour for each person, their birthday with the year so it can show their age, what they like, their sizes and notes, their occasions, their ideas and everything you have given them, year by year. Share someone's idea list as plain text with whoever is buying with you.
- **Money.** A budget for the year and for each occasion, what you have spent and still plan to spend, a ring for how much of the budget is used, spending by month and by person, and which occasions went over. Nine currencies, including the Algerian dinar, the Moroccan dirham and the Tunisian dinar.
- **Your calendar too.** Export every occasion for the next three years as an .ics file, with a reminder before each one, for Google, Apple or Outlook calendar.
- **Undo.** Adding, editing, deleting, changing a status or erasing everything can be undone from the message that appears.
- **Your data, your files.** Save a full backup as JSON and restore it on another device.
- **Three languages.** English, French and Arabic, with right-to-left layout, Arabic plural forms and Algerian month names.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with a sample family** for four people, their birthdays, both Eids and a year of gifts.

## Keyboard

| Key | Action |
| --- | --- |
| N | New occasion, person or gift idea, depending on the screen |
| U | Coming up |
| P | People |
| G | Gifts |
| M | Money |
| Esc | Close a dialog |

## Run it

It's a static site with no build step and no dependencies.

```sh
npm start          # serves on http://localhost:8000
```

Or open `index.html` directly (the offline cache needs a server).

## Tests

```sh
npm test
```

The tests cover Gregorian and Hijri dates in both directions for every day of twelve years, the fallback calculation for browsers without an Islamic calendar, the local moon sighting shift, yearly and one-time occasions, ages, the coming-up list, gift statuses, the repeat warning, the money figures, the calendar file, loading saved data, the translations and the offline cache.

## How it's built

- `core.js`: dates in both calendars, occasions, gifts, money and the calendar file, with no access to the page so it can be tested in Node.
- `i18n.js`: the English, French and Arabic text.
- `app.js`: the screens, dialogs and storage.
- `sw.js`: the offline cache.

## License

MIT
