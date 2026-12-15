# Office In 1 (OI1)

One office suite, one app:

| Module | Like | Status |
| --- | --- | --- |
| **In 1 Letter** | Word | Works for everyday letters and documents |
| **In 1 Class** | Excel | Works for everyday sheets, charts and Excel files |
| **In 1 ProDFos** | PDF reader and tools | Opens inside OI1 from its web version ([fisbal/prodfos](https://github.com/fisbal/prodfos), Flutter) |
| **In 1 Stage** | PowerPoint | Works for everyday decks, slide shows and PowerPoint files |
| **In 1 Assistant** | Copilot | Planned (Phase 6): AI help inside every module |
| **In 1 Notes** | OneNote | Planned (Phase 6) |
| **In 1 Plan** | Outlook calendar, To Do | Planned (Phase 6) |
| **In 1 Mail** | Outlook mail | Planned (Phase 7) |
| **In 1 Draw** | Visio, whiteboard | Planned (Phase 7) |
| **In 1 Form** | Microsoft Forms | Planned (Phase 7) |

## Try it

- **Online:** https://fisbal.github.io/oi1/ (built and published automatically on every push to `main`).
- **Android:** [OfficeIn1.apk](https://github.com/fisbal/oi1/releases/latest/download/OfficeIn1.apk)
- **Windows:** [OfficeIn1-Setup.exe](https://github.com/fisbal/oi1/releases/latest/download/OfficeIn1-Setup.exe)
- **Mac:** [OfficeIn1.dmg](https://github.com/fisbal/oi1/releases/latest/download/OfficeIn1.dmg)
- The installed apps update themselves. Every merge to `main` builds the web, Android, Windows and Mac versions, checks every app on phone, tablet, PC and Mac screens, checks that every tab has working buttons and every list at least 20 choices (`npm run check:content`, also opening each list on a phone), checks the ribbon folds away for more room (`npm run check:ribbon`), checks that no text overlaps or is cut in any of the 5 languages (`npm run check:text`), plays all 60 Code+ training exercises like a learner (`npm run check:training`), checks that a table shared between Class and Letter stays in step both ways, fast and after a reload (`npm run check:sync`), checks that spelling and grammar mistakes are underlined while typing in Letter and Stage and fixed from the bubble (`npm run check:proof`), checks that every word of every Doc adm/Mil letter, CV and design theme is readable on what is behind it (`npm run check:contrast`), checks that a Stage deck adapts to the audience picked, with before/after, keep and go back (`npm run check:audience`), checks that In 1 Class works out Excel's finance and statistics functions like Excel, finds a function by what it does and converts money with =DEVISE() (`npm run check:formulas`), checks that the Business tab adds ready finance and accounting sheets with working formulas and converts 300+ currencies with the day's rates, adds Economics sheets and writes audit reports (Benford, outliers, formula check) (`npm run check:metiers`), checks that two fingers or Ctrl + wheel zoom the sheet, page or slide, that "See it all" fits it on the screen and that the side scroll bar moves through it (`npm run check:zoom`), checks that changing the language asks whether to translate everything, only the menus or only the document, that the document keeps its layout, formulas and numbers and that one Undo brings it back (`npm run check:translate`), checks that Letter's References follow APA 7 in English and in French (et, Dans, dir., p., s. d.), show the layout rules and a model per type of document for all 23 styles, and that Check sources completes a citation everywhere (`npm run check:refs`), checks that with many documents open the last tab is reached with the little › arrow or the list of all open documents, that every strip that is cut gets its arrows, and that the language bubble fits the screen (`npm run check:arrows`), checks that the "I want…" capsule of every app finds the right buttons from everyday words in French or English, opens their tab and numbers them in order, and that the suggestion bubbles guide to the button and can be turned off (`npm run check:want`), checks that In 1 Class finds a loan amount with Goal Seek, solves the product mix with Solver, shows and sums up scenarios, and that a Data validation list shows its arrow and refuses a wrong entry (`npm run check:whatif`), checks that the Convert tab of Letter, Class, Stage and Code+ makes real Word, PDF, PNG, EPUB, CSV, JSON, Excel and PowerPoint files and opens the other Offices, that a picked language translates the result, that "Translate here" keeps the exact original and that "Convert a file…" turns a CSV into JSON (`npm run check:convert`), checks that every icon sits in the middle of its capsule in every ribbon tab of every app, on PC and phone (`npm run check:icons`), checks that In 1 Class prints the sheet, the selection, the active cell, whole columns or rows, the page of the active cell, the print area, formulas or the whole workbook, with a real page preview, fit to one page, rows repeated on every page, headings, landscape and Save as PDF, on PC, phone and phone sideways (`npm run check:print`), checks that every tab of Office In 1 can be renamed with a double-click, a right-click or ✎, that its document takes the name and keeps it after a reload (`npm run check:rename`), checks that the Tuto tab of every app lists its buttons by tab, explains every In 1 Class button, explains a ribbon button when it is clicked and runs it with "Try it" (`npm run check:tuto`), checks that every change is saved on the device and AutoSave writes the document's file by itself (`npm run check:autosave`), checks that with the cloud on every document is saved to the person's private GitHub repository by itself and opens again from there (`npm run check:cloud`), checks that each person can choose the AI behind the copilot, with their own key, on PC and phone (`npm run check:copilot`), drives In 1 Letter on the proving ground, In 1 Track: a 1-page letter, a 50-page and a 300-page report are opened, typed in, scrolled, saved as Word and opened again on PC and phone, every lap must finish with nothing of the Word file lost, and the scoreboard with its comparison against other offices must fit the screen (`npm run check:track`), opens the 3-page Conversion Test A in Letter on PC and phone and checks it prints to exactly 3 pages with its tab stops at 2″, 4″ and 6.5″, lists, footnote, link and table, and saves back to .docx without losing them (`npm run check:fidelity`), checks that the Tuto tab of every app lists its buttons by tab, explains every button of Letter, Class, Stage and Code+, explains a ribbon button when it is clicked and runs it with "Try it" (`npm run check:tuto`), and
  publishes them, with the source code, as a GitHub Release (see [docs/builds.md](docs/builds.md)).
- **On your computer:** install Node.js 22, then in this folder run `npm install` and `npm run dev`,
  and open the address it prints. `npm test` runs the tests, `npm run build` makes the site in `dist/`.

## Promo kit (Facebook, Instagram, TikTok, WhatsApp)

- **Kit:** https://fisbal.github.io/oi1/promo/ — the demo, MP4 videos (9:16, French and English), PDF guides,
  posters, the install QR code and ready-to-paste texts for each network.
- **Install page (QR target):** https://fisbal.github.io/oi1/get/ — Microsoft Store on Windows, APK on Android,
  Home Screen on iPhone, DMG on Mac. Its address never changes, so printed codes keep working.
- Every build makes the kit again from the real app (`node scripts/promo.mjs` after `npm run build`): the ready
  apps and their lines are read from the home screen, every app is screenshotted, the HTML demo
  (`public/promo/video.html`) is filmed into MP4 and the guide (`public/promo/guide.html`) printed to PDF.
  Links live in `public/promo/config.json`; texts and feature lines in `public/promo/kit.js`.
- **Printable poster:** `OfficeIn1-Affiche-FR.pdf` / `-EN.pdf` / `-FR-EN.pdf` (bilingual, 2 pages), light (and `-sombre`, black and gold), US Letter, from
  `public/promo/affiche.html`: what Office In 1 is, how it differs from Microsoft 365 and Google Docs, and two QR
  codes (all installs through `get/`, and the Microsoft Store page). Printed again at every build.

## In 1 Track: the proving ground

Office In 1 is tested like a new car on a track (Martin, 2026-12-14), and held to the line of the best offices.
It is Martin's own tool (2026-12-15: "just visible for me"): nobody sees it until it is turned on, on that device.
In **In 1 Letter**, press and hold the word count at the bottom for three seconds: the track opens, and from then on
**View > Test track** is there on that device ("Hide In 1 Track on this device", in the track, takes it away again):

- **The course:** three Word files in `public/track/letter/` (a one-page letter, a report of about 50 pages, the same
  report at about 300 pages). They are written by `scripts/track-course.py` with python-docx, an independent Word
  writer, and `course.json` says exactly what each file holds, so what In 1 Letter reads is compared with the truth.
- **The laps:** the real In 1 Letter is driven on each file (on a shell of its own: the person's documents are never
  touched). Six measures: opening, typing delay, smooth scrolling, saving as Word, what is kept on opening and what is
  kept after saving.
- **The score:** each measure out of 100 against a fixed line, not against Office In 1's own past: 0.1 s to feel
  instant, 1 s to keep the flow of thought, 10 s to keep attention (Nielsen, 1993), an interaction good up to 200 ms
  (Core Web Vitals), a frame over 50 ms seen as a jerk; fidelity 100 % is everything Microsoft Word shows in the file.
  A lap is speed 40 %, fidelity 40 %, reliability 20 %; everyday work is half of the app's score.
- **Against Microsoft 365 and the others:** the same files can be downloaded and timed by hand in Word, Google Docs,
  LibreOffice, WPS or Pages on the same device (a stopwatch is built in); the scoreboard says how many times faster or
  slower In 1 Letter is. The last runs and those times stay on the device; "Copy the report" gives them as text.
- The scoring is in `src/ui/track/score.ts` and the screen in `src/ui/track/Track.tsx`, shared by every app; In 1
  Letter's laps are in `src/modules/letter/trackLaps.tsx`. In 1 Class and In 1 Stage come next on the same engine.

## What works today

- **Scene look** (the ProDFos design): a breathing gold nebula, glass panels, 3D app slabs with small
  animated scenes, gold 3D ribbon keys, Playfair Display and DM Sans.
- **Dark or light:** the sun/moon button in the top bar switches the whole suite; the first visit follows the device.
- **Tabs and launcher:** open several documents at once; the 9-dot button opens any app from anywhere.
- **Spelling, grammar and style while typing** (Letter and Stage): red wavy line for spelling, blue for grammar,
  green for style. Each paragraph is checked in its own language (English, French, Spanish, Portuguese, German).
  Click or right-click the word for a bubble: pick a fix, Ignore, or Add to dictionary (kept on the device).
  Spelling works offline; grammar asks LanguageTool online (Review > Grammar online turns it off); Review >
  Check style asks Claude.
- **Which app, and saved:** a bar above each ribbon names the app in its color (Letter blue, Class green, Stage
  orange, Code+ lime, ProDFos red), like the tabs, and says "Saved on this device" after every change. Once a
  document is saved to a file, **AutoSave** (the switch in that bar) writes that file by itself after each pause.
- **Apps link together:** every app has an "Office In 1" tab. Send a Class table to a letter and keep it linked
  ("Update letter"), insert the cells selected in Class from Letter, edit a letter's table in Class, open ProDFos.
- **In 1 Letter** (TipTap / ProseMirror editor) with a Word-style ribbon:
  - **Home:** paste, cut, copy, format painter; font and size, grow/shrink, change case, clear formatting;
    bold, italic, underline, strikethrough, subscript, superscript, text and highlight colors; lists, indents,
    alignment, line and paragraph spacing, shading, borders, formatting marks; a styles gallery
    (Normal, Title, Subtitle, Headings, Quote); find and replace.
  - **Insert:** page break, table, picture, link, header, footer, page numbers ("Page X of Y"), date, line, symbols.
  - **Layout:** margins, orientation, paper size, page color, page border, indents and spacing.
  - **Fonts:** a real font menu (search, recent fonts, each font shown in its own face) with 40 free fonts that look
    the same on every device (Inter, Roboto, Lato, Montserrat, Poppins, Lora, Merriweather, EB Garamond, Playfair Display,
    Caveat, Dancing Script, JetBrains Mono and more), plus free look-alikes for Calibri, Cambria, Arial, Times New Roman and other Office fonts.
  - **Home** also has 20 ways to paste (plain text, fix a PDF's broken lines, as a list or a table from Excel/CSV,
    or corrected, translated, summarized or made formal by Claude), 20 case changes, 24 bullet shapes,
    21 numbering formats (§ 1., Art. 1 –, (a), ii)…), 20 line and paragraph spacings and 20 border presets.
  - **Table:** table styles (gold, blue, green, rose, gray, clean). **Picture:** align, size, alt text, change, delete.
  - **Layout:** hyphenation.
  - **Insert** also has 20 callouts, 20 letter parts in French or English (sender, recipient, references, greetings,
    closings, enclosures, "Without prejudice"…), 20 page number styles, table of contents, QR codes, and tables from Class.
  - **Layout:** 20 margin presets, 21 paper sizes (A3 to A6, B4, B5, Tabloid, envelopes, cards), 32 proofing languages,
    line numbers (every paragraph, every 5 or 10, kept in Word files) and right-to-left text.
  - **References:** citations in 22 styles (APA 7, MLA 9, Chicago, Harvard, IEEE, Vancouver, AMA, Nature, ISO 690,
    NF Z44-005, OSCOLA, Bluebook…). Each citation keeps its source inside the letter, so changing the style rewrites
    every citation and the bibliography follows. Paste a title, DOI, ISBN or link and Claude fills in the source.
    Notes styles add footnotes. Also 20 kinds of numbered captions (Figure, Table, Photo, Annex…) with a table of
    figures, cross-references ("see Figure 2, page 4"), and an index built from marked words.
  - **Design:** 20 one-click document themes (Office, Corporate, Academic, Official, Military, Newspaper, Handwritten…),
    20 paragraph spacing presets, page background.
  - **Smart:** command search (Alt+Q, about 60 commands), navigation pane, 21 clean-ups (quotes, spaces, empty lines,
    French spacing, repeated words, highlights, links, colors, fonts…),
    sort lines, text to table and back, dictation, read aloud, focus mode.
  - **Doc adm/Mil:** 35 ready-to-fill letters in French and English, professional (14 administrative, 6 government,
    10 military: memorandum, leave, posting, incident, release, SITREP, five-paragraph order…) and everyday (5),
    plus 20 CV templates (classic to creative, public service, NCM, officer, military to civilian, reservist, veteran).
    Details to fill are yellow [fields]: Fill fields answers them all at once, Next field jumps from one to the next,
    and My info (kept on the device) fills your name, address, rank and unit in by itself. With AI, Claude writes any
    letter in the same form, or fills the fields from a few words.
  - **Review:** comments in a side pane (reply, resolve, delete, previous/next; Ctrl+Alt+M), Track changes
    (Ctrl+Shift+E; every edit becomes a suggestion in its author's color, Accept or Reject one or all, show or hide markup),
    spelling on/off, proofing language, word count with reading and speaking time.
  - **References:** footnotes (Ctrl+Alt+F) shown at the bottom of their page like in Word, table of contents.
  - **Design** also has watermarks (CONFIDENTIAL, DRAFT, custom text and color). **View:** print layout with real pages, web layout, zoom, outline, focus.
  - **Real pages:** the letter is shown page by page with its header, footer and page numbers on every page,
    and prints (or saves as PDF) with exactly the same pages.
  - **Word files:** opens and saves `.docx` keeping page size, margins, page color and border, fonts, sizes, colors,
    letter spacing, styles, headers, footers, page numbers, lists, tables with shading, images, page breaks,
    comments with replies and resolved state, tracked changes with author and date, footnotes and watermarks.
    Also opens `.html` and `.txt`, and saves as web page or plain text.
  - **Files like a desktop app:** in Chrome and Edge, Save writes back to the file you opened; File › Save as
    asks where. Recent files are on the home screen and in the File menu. Everything autosaves in the browser.
- **In 1 Class v1**: a fast sheet with its own formula engine.
  - **Formulas:** 130 functions (lookups like VLOOKUP, XLOOKUP, INDEX/MATCH; SUMIFS and COUNTIFS; text, date,
    statistics and money functions), formulas across sheets (`Prices!B2`, `'My sheet'!A1:B3`), point-and-click formulas.
  - **Formatting like Excel:** fonts and sizes, bold, italic, underline, strikethrough, borders, fill and text colors,
    alignment (also vertical), wrap text (Alt+Enter for a new line), indent, Merge & Center, Format Painter, and number
    formats (number, currency, accounting, percent, fraction, scientific, dates and times, decimals, thousands).
  - **Working with data:** the fill handle (and Ctrl+D, Ctrl+R) continues numbers, dates, days, months and formulas;
    AutoFilter with sort and value lists; Remove Duplicates; Find and Replace (Ctrl+F, Ctrl+H); conditional formatting
    (highlight rules, top and bottom, data bars, color scales).
  - **Charts:** column, stacked, bar, line, area, pie, doughnut and scatter, with title, legend, data labels and color sets;
    send a chart to Letter as a picture or save it as PNG.
  - **View:** freeze panes, row heights and column widths (double-click to fit), gridlines, headings, zoom, text that runs
    over empty cells, print and PDF.
  - **Files:** `.xlsx` keeps all of the above, charts included (checked with openpyxl and LibreOffice);
    `.csv` open and save.
- **In 1 Code+** (phase 1): write websites and apps in the browser, nothing to install.
  - **Editor:** CodeMirror 6 with colors and completion for about 40 languages (HTML, CSS, JavaScript, TypeScript, JSX, JSON,
    Markdown, Python, SQL, Dart, Java, Kotlin, Swift, C/C++, C#, Rust, Go, PHP, Ruby, shell and more), a file tree
    (new file or folder, rename, delete, add files or a whole folder), file tabs with their own undo, find and replace,
    go to line, comment out, Tidy code (Prettier), word wrap and text size.
  - **Live preview** as you type: TypeScript and React (JSX/TSX) compiled in the page by Sucrase, npm packages from esm.sh,
    links between pages, `localStorage` kept between runs, a console with errors that jump to the right line,
    full width, tablet or phone frames (also sideways), and a new window.
  - **On your phone:** a QR code that carries the whole project in its link (small projects), or the published site's address.
  - **Templates:** web page, portfolio, little shop, blog, React + TypeScript app, empty.
  - **GitHub:** connect with a token (kept on the device only), link or create a repository, save to GitHub in one commit,
    get files from GitHub, and **Publish website** to GitHub Pages (TypeScript compiled to plain JavaScript on a `gh-pages` branch).
  - **Files:** save and open projects as `.zip`, save a ready-to-host site, open a folder.
  - **Linked:** send code to Letter; turn the cells selected in Class into a JSON data file; Class can ask Code+ for a JSON or CSV table.
- **In 1 Stage v1**: slides like PowerPoint.
  - **Themes:** 34 themes in a gallery by kind: 9 classic, 20 for everyday life (wedding, birthday, baby, family, travel,
    beach, cooking, garden, sport, fitness, school, graduation, faith, Christmas, the four seasons, music, health, home)
    and 5 military (army, navy, air force, camouflage, command). Each has its colors, fonts and decorations (stars,
    chevrons, roundels…), saved in the .pptx. Colors taken from a theme follow it when you change theme.
  - **Insert:** diagrams made from the slide's bullets (steps, cycle, timeline, pyramid, grid), WordArt titles,
    QR codes, slide numbers and a footer on every slide.
  - **Animations:** 28 effects to come in, get attention, leave, or keep moving (loops PowerPoint does not have), text
    all at once, word by word or letter by letter (typewriter), on a click, with or after the one before, duration and
    delay, an order list, numbers on the slide and a preview right on the slide. **Animated stickers:** 24 emojis and
    12 word badges ("Bonjour", "Merci", "Bravo"… in the app's language) that pop in and keep bouncing. **Animate for
    me** picks the animations by itself; Copilot can animate one slide or the whole deck from its meaning, or make a
    sticker from a few words. Saved in the .pptx (PowerPoint plays the closest standard effects).
  - **Slides:** 6 layouts (title, title and content, section, two columns, title only, blank), text boxes with
    full formatting and text that shrinks to fit, 20 shapes, pictures (insert, paste or drop), tables, a slide strip you
    reorder by dragging, speaker notes, backgrounds, duplicate, hide and reset slides.
  - **Moving things:** drag, resize, rotate, snapping guides, select several, align and arrange, copy and paste,
    arrow keys, undo and redo; typing on a selected box replaces its text, like PowerPoint.
  - **Slide show:** F5 from the start, Shift+F5 from this slide, 6 transitions in 3 speeds, keys, clicks or swipes,
    black or white screen, slide number + Enter; **presenter view** (Alt+F5) with the next slide, notes and a timer.
  - **Files:** `.pptx` open and save (themes, layouts, notes, tables, pictures, transitions and animations; checked with python-pptx and
    LibreOffice), PDF through print (one slide per page), and the outline to Letter.
  - **Fits every screen:** on a phone the slides move to a strip under the slide; held sideways, the slide gets the room.
  - **Linked:** Letter's **Make slides** turns headings into slides; Class sends a table (linked, so changes can follow)
    or a chart; Stage can take a table from Class and send a table back.
- **Copilot (Claude) in every app:** the gold Copilot key at the right of the ribbon (or Ctrl+Shift+Space) opens Claude beside
  your work. Letter: correct (fixes come back as tracked changes you accept or reject), rewrite, summarize, translate,
  continue. Class: write, explain or fix formulas, clean, analyze or complete a table. Stage: make a whole presentation about a subject
  (slides, diagrams and the theme that suits it), **create a new theme** or **choose fonts** from a description (kept in
  Design › My themes), **animate a slide or the whole deck**, make an animated sticker, pick the best theme, turn a slide into a diagram, improve a slide, write speaker notes for one or
  all slides, correct or translate the text. Code+: explain, fix, improve, comment
  or write code, with the console's errors. Every answer has buttons to put it back in place. It uses your own Claude API key,
  kept on your device only (see [docs/copilot.md](docs/copilot.md)).
- **Languages:** English, Français, Español, Português and Deutsch, picked automatically from the browser
  and changeable in the top bar.
- **Open any file:** the "Open a file" button on the home screen, or drag a file onto the window.
- **Letter to PDF:** the PDF button opens the print dialog; choose "Save as PDF". The text stays sharp and selectable.
- **Phones:** OI1 is an installable web app. On a phone, open the link and choose "Add to Home Screen".
  After the first visit it also opens without internet.

## How it is built

```
index.html               the page
public/                  icons, manifest and service worker (installable, works offline)
src/shell/               the launcher: home screen, tabs, languages, shared services
  contract.ts            the module contract (types)
  modules.ts             list of modules
  i18n.ts                interface text in every language
src/ui/                  shared ribbon, buttons, dialogs, file menu and the Copilot panel (the scene look)
  Copilot.tsx            Claude beside every app; each app describes itself with a CopilotHost
  proof/                 spelling (Hunspell in a worker), grammar (LanguageTool), style (Claude), the fix bubble
src/formats/             formula engine, sheet model, .xlsx and .csv, tables passed between apps
src/modules/letter/      In 1 Letter (React + TipTap; docx/ = Word open/save, pagination.ts = pages)
src/modules/class/       In 1 Class (the sheet)
src/modules/stage/       In 1 Stage (slides; Show.tsx = slide show and presenter view; formats/pptx.ts = PowerPoint files)
src/modules/code/        In 1 Code+ (build.ts = runs projects in the browser, github.ts = GitHub REST API)
src/modules/prodfos/     In 1 ProDFos (its Flutter web app in a tab)
docs/                    module contract and notes
```

Built with TypeScript, React and Vite. Main libraries: [TipTap](https://tiptap.dev) (MIT, on ProseMirror),
[JSZip](https://stuk.github.io/jszip/) (MIT, our own .docx and .xlsx readers), [docx](https://github.com/dolanmiu/docx) (MIT, writes .docx),
[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT),
[CodeMirror 6](https://codemirror.net) (MIT), [Sucrase](https://github.com/alangpierce/sucrase) (MIT), [es-module-lexer](https://github.com/guybedford/es-module-lexer) (MIT),
[Prettier](https://prettier.io) (MIT), [hunspell-asm](https://github.com/kwonoj/hunspell-asm) (MIT, Hunspell for the browser) with the [wooorm/dictionaries](https://github.com/wooorm/dictionaries) word lists (en MIT/BSD, fr MPL-2.0, es GPL/LGPL/MPL, pt LGPL/MPL, de GPL: each a separate data file loaded at run time), [LanguageTool](https://languagetool.org) (grammar, online, can be turned off), the [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript) (MIT, the copilot), [esm.sh](https://esm.sh) (npm packages for previews), and the DM Sans and Playfair Display fonts (SIL Open Font License) through Fontsource.

Every module plugs in through one small contract: see [docs/module-contract.md](docs/module-contract.md).
The full plan (architecture, stack choice, roadmap, sources) is in the blueprint document.

## Roadmap

0. Prototype: launcher + Letter (done)
1. Letter v1: ProseMirror editor, .docx open/save, languages (done)
2. Scene look, linked apps, Class v1 with charts, fill handle, freeze panes and filters (done); Code+ phase 1 (done); Copilot (Claude) in every app (done)
3. ProDFos joins the suite
4. Stage v1: slides, slide show, .pptx (done)
5. Windows and Android apps with Tauri, updating themselves (done); then cloud save and co-editing
6. In 1 Notes and Plan (the Assistant is already in every app as the Copilot)
7. In 1 Mail, Draw and Form

## License and security

Copyright (c) 2026 Martin Balla. All rights reserved: see [LICENSE](LICENSE). Libraries keep their own licences: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
Office In 1 is independent software. It is not affiliated with, sponsored by or endorsed by Microsoft. Microsoft, Microsoft Office, Word, Excel, PowerPoint and Outlook are trademarks of Microsoft Corporation; LibreOffice is a trademark of The Document Foundation. They are named only to describe file compatibility. / Office In 1 est un logiciel indépendant, ni affilié à Microsoft ni approuvé par Microsoft.

Terms of use and legal notice: [public/terms.html](public/terms.html) (live at https://fisbal.github.io/oi1/terms.html). Report a security problem privately: [SECURITY.md](SECURITY.md). How the app protects itself: [docs/securite.md](docs/securite.md).
