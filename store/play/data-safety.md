# Google Play: "Data safety" and "App content" answers

Written from the app as it is built (public/privacy.html, src/ui/proof, src/shell/providers.ts, src/modules/mail).
Facts: no account, no server of ours, no ads, no analytics. Documents are saved on the device. Outside services are
used only when the person turns them on or asks for them (grammar online is OFF by default since PR #173):

| Service | When | What leaves the device |
|---|---|---|
| LanguageTool (languagetool.org) | grammar online, if turned on | the paragraph being checked |
| MyMemory (mymemory.translated.net) | Translate, on request | the text to translate |
| AI the person picked (AI website, Puter, own API key) | copilot, on request | the request and the text it is about |
| Hugging Face (huggingface.co) | first use of In 1 AI | nothing personal (model download) |
| GitHub (the person's own repo) | Cloud, if set up | the files they save there |
| Microsoft / Google mail | In 1 Mail, if an account is connected | the emails they send or read, their address |
| Mail app | "Report" under an AI answer | the report, only when they press Send |

Google counts data sent to such services as "collected" even when we never see it, so we declare it (honest and safe).

## Data safety form

**Does your app collect or share any of the required user data types?** Yes.
**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS only, strict CSP).
**Do you provide a way for users to request that their data is deleted?** Yes: no account and nothing kept by us;
the documents are on the device (delete the document or the app), and the services above keep nothing for us.

Data types (for each: Collected = Yes, Shared = No, Processed ephemerally = Yes except Files and docs,
Required = **No, users can choose**, Purpose = **App functionality**):
- **Personal info > Email address** (In 1 Mail account, optional)
- **Messages > Emails** (In 1 Mail, optional)
- **Files and docs** (Cloud to the person's own GitHub, optional; not ephemeral)
- **App activity > Other user-generated content** (text sent for grammar, translation or AI, at the person's request)

Not collected: location, contacts, calendar, photos and videos (In 1 Image edits on the device), audio
(in the Android app, dictation is transcribed on the device by Whisper; nothing leaves it), financial info, health, identifiers,
app activity (no analytics), web browsing, crash logs, device IDs.

"Shared" means transferred to a third party: Google does not count transfers the user starts and expects
(https://support.google.com/googleplay/android-developer/answer/10787469), so Shared = No.

## App content (Policy > App content)

- **Privacy policy**: https://fisbal.github.io/oi1/privacy.html
- **Ads**: No, the app does not contain ads.
- **App access**: All functionality is available without any access restrictions (no sign-in).
- **Content rating** (IARC questionnaire): category *All other app types* (productivity). Violence, sexuality, language,
  controlled substances, gambling: No. Users can interact or exchange content: **No** (Mail sends the person's own
  email through their own provider; no chat between users of the app). Shares location: No. Digital purchases: No.
  Generative AI: answer truthfully that the app has an optional AI copilot whose answers can be reported.
  Expected rating: Everyone / PEGI 3.
- **Target audience and content**: 18 and over (no Families policy). Appeals to children: No.
- **News app**: No. **Health apps**: none of the features. **Government app**: No (letters follow official norms; the
  app is not made by or for a government). **Financial features**: My app doesn't provide any financial features.
- **Data safety**: as above.
- **Advertising ID**: No (the app does not use it).
- **AI-Generated Content policy**: "Report" under every copilot answer and on In 1 Assistant's plans, plus
  "Report AI content" on the home screen; the answer is hidden at once (src/ui/report/).
- **Account deletion**: not applicable (no account can be created in the app).

## Account (Play Console, once)

- **Trader status** (EU Digital Services Act; Play asks by February 2027): a free app with no ads and no purchases,
  published by a private person, is usually "not a trader". Martin decides; a trader must show his address and phone
  to EU users.
