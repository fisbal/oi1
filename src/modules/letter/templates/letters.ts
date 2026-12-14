// Ready-to-fill letters for In 1 Letter's "Doc adm/Mil" tab: administrative, government and military letters
// (professional) and everyday letters (normal), in French and English. Words in [brackets] are fields to fill;
// {date} becomes today's date ({mdate}: the military memo date, 14 Dec 26). A small markup keeps them short (see markup.ts):
//   # title   ## heading   ! bold line   > right-aligned line   - bullet   --- signature line   blank line = space

export type LetterCat = 'admin' | 'gov' | 'mil' | 'perso';

export interface LetterTemplate {
  id: string;
  cat: LetterCat;
  /** A sub-list inside the category's menu (the military leave requests). */
  group?: 'leave';
  title: Record<'en' | 'fr' | 'es' | 'pt' | 'de', string>;
  fr: string;
  en: string;
  /** The text outside Canada (the "International" norm), when it differs by more than the address and closing. */
  world?: { fr: string; en: string };
}

/** Which norm the letters follow: Canada (Government of Canada, DND/CAF) or International (general use). */
export type LetterRegion = 'ca' | 'world';

// Administrative and government letters follow the Government of Canada norms (layouts only, nothing copied):
//  - French: Office québécois de la langue française, Banque de dépannage linguistique (lettre: lieu et date
//    "Montréal, le 14 décembre 2026"; vedette "Madame Prénom Nom", "Ville (Province)  Code postal"; "Objet :" in
//    bold; appel "Madame," / "Monsieur,"; closing that repeats the appel, "Veuillez agréer, Madame, mes salutations
//    distinguées." (never "l'expression de mes salutations"); "Pièce jointe :"; "Copie conforme :") and the
//    Translation Bureau's Clés de la rédaction (Lettre : formules de salutation).
//  - English: Language Portal of Canada / Translation Bureau, Writing Tips Plus (business letters: full block,
//    date "December 14, 2026" flush left, inside address "City, ON  K1A 0N5", "Dear Ms. Smith:" with a colon,
//    subject line under the salutation, "Yours sincerely,", "Enclosure:", "cc").
//  - Canadian Heritage, Styles of address / Formules épistolaires (members of Parliament, ministers, mayors).
const SENDER_FR = `[Prénom Nom]
[Numéro et rue]
[Ville] ([Province])  [Code postal]
[Téléphone] · [Courriel]`;
const SENDER_EN = `[First and last name]
[Street address]
[City], [Prov.]  [Postal code]
[Phone] · [Email]`;
const SIGN_FR = `Veuillez agréer, [Madame, Monsieur], mes salutations distinguées.



---
[Prénom Nom]`;
const SIGN_EN = `Yours sincerely,



---
[First and last name]`;
/** "Pièce jointe :" / "Enclosure:" when the letter says something is enclosed. */
const enclFr = (body: string) => (/ci-joint|je joins|jointe?s?\b/i.test(body) ? '\n\nPièce jointe : [document joint]' : '');
const enclEn = (body: string) => (/enclosed|attached/i.test(body) ? '\n\nEnclosure: [enclosed document]' : '');
/** French: sender, place and date at the right, vedette, Objet, appel and body, closing, signature, enclosures. */
const fr = (to: string, subject: string, body: string, sign = SIGN_FR) =>
  `${SENDER_FR}\n\n> [Ville], le {date}\n\n${to}\n\n! Objet : ${subject}\n\n${body}\n\n${sign}${enclFr(body)}`;
/** English (full block): sender, date, inside address, salutation, subject line, body, close, signature, enclosure. */
const en = (to: string, subject: string, body: string, sign = SIGN_EN) => {
  const cut = body.indexOf('\n\n');
  const [salutation, rest] = body.startsWith('Dear ') && cut > 0 ? [body.slice(0, cut), body.slice(cut + 2)] : ['', body];
  return `${SENDER_EN}\n\n{date}\n\n${to}\n\n${salutation ? `${salutation}\n\n` : ''}! Subject: ${subject}\n\n${rest}\n\n${sign}${enclEn(body)}`;
};
const TO_FR = `[Madame / Monsieur] [Prénom Nom]
[Fonction]
[Organisme]
[Numéro et rue]
[Ville] ([Province])  [Code postal]`;
const TO_EN = `[Ms./Mr. First and last name]
[Job title]
[Organization]
[Street address]
[City], [Prov.]  [Postal code]`;

// ---------- military (Canadian Armed Forces / DND) ----------
// The military letters follow the official DND/CAF norms (layouts only; no text is copied from them):
//  - A-AD-121-C01/FP-000, Staff and Writing Procedures for the Department of National Defence and the Canadian
//    Forces / Procédures d'état-major et de correspondance du MDN et des FC (CFP 121), ch. 3 (format) and ch. 4
//    (letter, memorandum): security marking flush left at the top and bottom of every page; file number with the
//    drafter's suffix in brackets; memo date "14 Dec 26" (day, abbreviated month, two-digit year), letter date in
//    full; addressee by appointment, never by name ("through"/"via" for the chain); SUBJECT in capitals;
//    "Refs:"/"Réf. :" lettered A., B.; numbered paragraphs 1., a., (1); signature block (name, rank, appointment,
//    phone); "Encl:"/"Pièce jointe :"; Distribution List with Action / Information (Exécution / Information).
//    Public letters: letterhead, full address, salutation, unnumbered paragraphs, "Yours truly," and c.c.
//  - A-PP-005-LVE/AG-001, Canadian Forces Leave Policy Manual / Manuel de la politique des congés des FC (1 April
//    2025), QR&O / ORFC Vol. I ch. 16 (Leave / Congé) and DAOD / DOAD 5060-0 (Leave / Congés): leave types, chapters
//    and the CF 100 leave request/authorization form, cited in each leave request.
//  - B-GL-331-002/FP-001, Staff Duties for Land Operations, and DTG format (DDHHMMZ MON YY, e.g. 141200Z DEC 26)
//    for the SITREP and the five-paragraph order.
// {mdate} becomes today's date in the memo form (14 Dec 26 / 14 déc 26).

const MARK_FR = '[NON CLASSIFIÉ / PROTÉGÉ A / PROTÉGÉ B]';
const MARK_EN = '[UNCLASSIFIED / PROTECTED A / PROTECTED B]';
const MIL_SIGN_FR = `


---
[Initiales et nom]
[Grade]
[Poste (titre abrégé)]
[Téléphone]`;
const MIL_SIGN_EN = `


---
[Initials and last name]
[Rank]
[Appointment (short title)]
[Phone]`;

/** A subject line in capitals (A-AD-121-C01/FP-000), leaving the [fields] as they are so "My info" still fills them. */
const caps = (s: string) => s.split(/(\[[^\]]*\])/).map(p => (p.startsWith('[') ? p : p.toUpperCase())).join('');

/** What a memo can carry after the paragraphs: enclosures and annexes. */
interface MemoOpts { encl?: string; annex?: string }

/** A DND/CAF memorandum (A-AD-121-C01/FP-000 ch. 4): marking, originator, file number, short date, addressee by
 *  appointment, subject in capitals, lettered references, numbered paragraphs, signature block, distribution. */
const memoFr = (subject: string, refs: string[], paras: string, o: MemoOpts = {}) => `${MARK_FR}

# MÉMORANDUM

[Unité et adresse, ou poste de l'expéditeur]

[Numéro de dossier] ([suffixe du rédacteur])
{mdate}

[Poste du destinataire] (via [poste intermédiaire])

! OBJET : ${caps(subject)}

${refs.length ? `Réf. : ${refs.length === 1 ? refs[0] : refs.map((r, i) => `${'ABCDEFGH'[i]}. ${r}`).join('\n')}\n\n` : ''}${paras}
${MIL_SIGN_FR}
${o.annex ? `\nAnnexe : ${o.annex}` : ''}${o.encl ? `\nPièce jointe : ${o.encl}` : ''}

Liste de distr.

Exécution
[Poste]

Information
[Poste]

${MARK_FR}`;
const memoEn = (subject: string, refs: string[], paras: string, o: MemoOpts = {}) => `${MARK_EN}

# MEMORANDUM

[Unit and address, or originator's appointment]

[File number] ([drafter's suffix])
{mdate}

[Addressee's appointment] (through [intermediate appointment])

! SUBJECT: ${caps(subject)}

${refs.length ? `Refs: ${refs.length === 1 ? refs[0] : refs.map((r, i) => `${'ABCDEFGH'[i]}. ${r}`).join('\n')}\n\n` : ''}${paras}
${MIL_SIGN_EN}
${o.annex ? `\nAnnex: ${o.annex}` : ''}${o.encl ? `\nEncl: ${o.encl}` : ''}

Distribution List

Action
[Appointment]

Information
[Appointment]

${MARK_EN}`;

const LPM_FR = 'A-PP-005-LVE/AG-001, Manuel de la politique des congés des Forces canadiennes';
const LPM_EN = 'A-PP-005-LVE/AG-001, Canadian Forces Leave Policy Manual';

/** One kind of leave from the CF Leave Policy Manual: its names, where the manual and the QR&O set it, and what a
 *  request for it must say (paragraph 2: the reason and the papers to attach). */
interface Leave {
  id: string;
  title: Record<'en' | 'fr' | 'es' | 'pt' | 'de', string>;
  /** The manual's chapter or section and the QR&O article. */
  ch: string; qro?: string;
  /** How the period is counted: working days, calendar days, or hours (short leave). */
  unit: 'work' | 'cal' | 'short' | 'none';
  fr: string; en: string;
  /** Enclosures the request needs, if any. */
  enclFr?: string; enclEn?: string;
  /** The form the manual asks for (2.1, 4.1.04, 8.1.05): CF 100 unless said otherwise. */
  form?: string;
}

const LEAVES: Leave[] = [
  { id: 'milLeave', ch: '3', qro: '16.14', unit: 'work',
    title: { fr: 'Congé annuel', en: 'Annual leave', es: 'Permiso anual', pt: 'Licença anual', de: 'Jahresurlaub' },
    fr: `Ce congé sera imputé à mes droits de l'année financière [AF]. Solde actuel : [nombre] jours ouvrables.`,
    en: `This leave is to be charged to my [FY] entitlement. Current balance: [number] working days.` },
  { id: 'leaveShort', ch: '9.1', qro: '16.30', unit: 'short',
    title: { fr: 'Permission (fin de semaine, courte durée)', en: 'Short leave (weekend, short absence)', es: 'Permiso corto (fin de semana)', pt: 'Licença curta (fim de semana)', de: 'Kurzurlaub (Wochenende)' },
    fr: `Motif : [motif]. Lieu de séjour : [ville, province]. [Déplacement hors du lieu de service : oui / non.]`,
    en: `Reason: [reason]. Location during leave: [city, province]. [Travel outside the place of duty: yes / no.]` },
  { id: 'leaveSick', ch: '6', qro: '16.16', unit: 'cal',
    title: { fr: 'Congé de maladie', en: 'Sick leave', es: 'Baja por enfermedad', pt: 'Licença por doença', de: 'Krankheitsurlaub' },
    fr: `Ce congé est recommandé par [médecin militaire / clinique de la base], le [date de la consultation]. Le billet médical (CF 100 ou attestation) est joint.`,
    en: `This leave is recommended by [medical officer / base clinic], seen on [date of visit]. The sick chit (CF 100 or medical note) is enclosed.`,
    enclFr: 'billet médical', enclEn: 'sick chit' },
  { id: 'leaveCompassionate', ch: '7', qro: '16.17', unit: 'cal',
    title: { fr: 'Congé pour raisons personnelles ou de famille', en: 'Compassionate leave', es: 'Permiso por motivos familiares', pt: 'Licença por motivos familiares', de: 'Sonderurlaub aus familiären Gründen' },
    fr: `Cette demande est motivée par une situation urgente : [décès, maladie grave d'un proche, autre motif]. Les pièces justificatives [sont jointes / seront fournies à mon retour].`,
    en: `This request is due to an urgent situation: [death, serious illness of a family member, other reason]. Supporting documents [are enclosed / will be provided on my return].`,
    enclFr: '[pièces justificatives]', enclEn: '[supporting documents]' },
  { id: 'leaveFamily', ch: '9.3', qro: '16.30', unit: 'short',
    title: { fr: 'Permission pour obligations familiales', en: 'Short leave for family-related obligations', es: 'Permiso por obligaciones familiares', pt: 'Licença por obrigações familiares', de: 'Kurzurlaub für familiäre Verpflichtungen' },
    fr: `Motif : [rendez-vous médical d'un enfant, soins à un proche, fermeture d'école, autre obligation familiale].`,
    en: `Reason: [child's medical appointment, care of a family member, school closure, other family obligation].` },
  { id: 'leaveReligious', ch: '9.2', qro: '16.30', unit: 'short',
    title: { fr: 'Permission pour observance religieuse ou spirituelle', en: 'Short leave for religious or spiritual observance', es: 'Permiso por celebración religiosa', pt: 'Licença por observância religiosa', de: 'Kurzurlaub für religiöse Feiertage' },
    fr: `Motif : observance de [fête ou célébration], le [date].`,
    en: `Reason: observance of [holy day or celebration] on [date].` },
  { id: 'leaveAccumulated', ch: '4.1', qro: '16.15', unit: 'none', form: 'DND 2393',
    title: { fr: 'Report de congé (congé accumulé)', en: 'Leave carry-over (accumulated leave)', es: 'Traspaso de permiso acumulado', pt: 'Transferência de licença acumulada', de: 'Übertrag von Resturlaub' },
    fr: `Je demande le report de [nombre] jours ouvrables de congé annuel non utilisés à l'AF [AF suivante], parce que [raisons du service qui ont empêché de les prendre].`,
    en: `I request that [number] unused working days of annual leave be carried over to FY [next FY], because [service reasons that prevented taking them].`,
  },
  { id: 'leaveCommunity', ch: '5.3', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (affaires communautaires)', en: 'Special leave (community affairs)', es: 'Permiso especial (asuntos comunitarios)', pt: 'Licença especial (assuntos comunitários)', de: 'Sonderurlaub (Gemeinwesen)' },
    fr: `Ce congé me permettra de [fonction ou activité communautaire : élection municipale, organisme, autre] auprès de [organisme].`,
    en: `This leave will allow me to [community role or activity: municipal election, organization, other] with [organization].` },
  { id: 'leaveAcademic', ch: '5.4', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (poursuite des études)', en: 'Special leave (academic advancement)', es: 'Permiso especial (estudios)', pt: 'Licença especial (estudos)', de: 'Sonderurlaub (Weiterbildung)' },
    fr: `Ce congé me permettra de [passer un examen / suivre une session] du programme [nom du programme] à [établissement]. La preuve d'inscription est jointe.`,
    en: `This leave will allow me to [write an exam / attend a session] of [program name] at [institution]. Proof of enrolment is enclosed.`,
    enclFr: "preuve d'inscription", enclEn: 'proof of enrolment' },
  { id: 'leaveCourse', ch: '5.5', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (pendant un cours militaire)', en: 'Special leave (while on a military course)', es: 'Permiso especial (durante un curso militar)', pt: 'Licença especial (durante curso militar)', de: 'Sonderurlaub (während eines Lehrgangs)' },
    fr: `Je suis stagiaire au cours [nom et numéro du cours] à [école]. Ce congé est demandé pour [raison indépendante de ma volonté], et aucun autre type de congé ne convient.`,
    en: `I am a student on [course name and number] at [school]. This leave is requested for [reason beyond my control], and no other type of leave is appropriate.` },
  { id: 'leaveXmas', ch: '5.9', qro: '16.20', unit: 'work',
    title: { fr: 'Congé spécial (Noël ou jour de l\'An)', en: 'Special leave (Christmas or New Year\'s)', es: 'Permiso especial (Navidad o Año Nuevo)', pt: 'Licença especial (Natal ou Ano Novo)', de: 'Sonderurlaub (Weihnachten oder Neujahr)' },
    fr: `Je demande les deux jours de congé spécial pour la période [de Noël / du jour de l'An], les [dates].`,
    en: `I request the two days of special leave for the [Christmas / New Year's] period, on [dates].` },
  { id: 'leaveRelocation', ch: '5.10', qro: '16.20', unit: 'work',
    title: { fr: 'Congé spécial (réinstallation)', en: 'Special leave (relocation)', es: 'Permiso especial (traslado de domicilio)', pt: 'Licença especial (mudança)', de: 'Sonderurlaub (Umzug)' },
    fr: `Ce congé est lié à mon affectation à [nouvelle unité], message d'affectation [numéro]. Éléments demandés : [administration personnelle / déménagement des articles ménagers / embarquement / débarquement].`,
    en: `This leave is for my posting to [new unit], posting message [number]. Elements requested: [personal administration / HG&E move / embarkation / disembarkation].` },
  { id: 'leaveIsolated', ch: '5.7', qro: '16.20', unit: 'work',
    title: { fr: 'Congé spécial (transport – poste isolé)', en: 'Special leave (isolated post travel)', es: 'Permiso especial (viaje desde puesto aislado)', pt: 'Licença especial (viagem de posto isolado)', de: 'Sonderurlaub (Reise von abgelegenem Standort)' },
    fr: `Je suis affecté(e) à [poste isolé, niveau] et je bénéficie de l'aide au transport en poste isolé. Le congé couvre le temps de déplacement vers [destination].`,
    en: `I am posted to [isolated post, level] and receive the isolated post travel assistance. The leave covers travel time to [destination].` },
  { id: 'leaveMission', ch: '5.11', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (mission)', en: 'Special leave (mission)', es: 'Permiso especial (misión)', pt: 'Licença especial (missão)', de: 'Sonderurlaub (Einsatz)' },
    fr: `J'ai servi dans le théâtre de l'opération [nom de l'opération] du [date] au [date], soit [nombre] jours continus.`,
    en: `I served in the theatre of Operation [name] from [date] to [date], [number] continuous days.` },
  { id: 'leaveCourt', ch: '5.15', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (procès)', en: 'Special leave (judicial proceedings)', es: 'Permiso especial (procedimiento judicial)', pt: 'Licença especial (processo judicial)', de: 'Sonderurlaub (Gerichtsverfahren)' },
    fr: `Je suis [assigné(e) comme témoin / convoqué(e) comme juré(e)] devant [tribunal] le [date]. L'assignation est jointe.`,
    en: `I have been [subpoenaed as a witness / summoned for jury duty] before [court] on [date]. The summons is enclosed.`,
    enclFr: 'assignation', enclEn: 'summons' },
  { id: 'leaveMaternity', ch: '8.3', qro: '16.26', unit: 'cal', form: 'DND 2268',
    title: { fr: 'Congé de maternité', en: 'Maternity leave', es: 'Permiso de maternidad', pt: 'Licença de maternidade', de: 'Mutterschaftsurlaub' },
    fr: `La date prévue de l'accouchement est le [date]. Le certificat médical est joint. [Je demande aussi un congé parental à la suite de ce congé.]`,
    en: `The expected date of delivery is [date]. The medical certificate is enclosed. [I also request parental leave following this leave.]`,
    enclFr: 'certificat médical', enclEn: 'medical certificate' },
  { id: 'leaveParental', ch: '8.3', qro: '16.27', unit: 'cal', form: 'DND 2268',
    title: { fr: 'Congé parental', en: 'Parental leave', es: 'Permiso parental', pt: 'Licença parental', de: 'Elternurlaub' },
    fr: `Cette demande fait suite à [la naissance / l'adoption] de [mon enfant] le [date]. [Option : standard / prolongée.] La preuve [de naissance / d'adoption] est jointe.`,
    en: `This request follows the [birth / adoption] of [my child] on [date]. [Option: standard / extended.] Proof of [birth / adoption] is enclosed.`,
    enclFr: '[preuve de naissance / d\'adoption]', enclEn: '[proof of birth / adoption]' },
  { id: 'leaveLwop', ch: '8.1', qro: '16.25', unit: 'cal', form: 'DND 6029',
    title: { fr: 'Congé sans solde ni indemnités', en: 'Leave without pay and allowances', es: 'Permiso sin sueldo', pt: 'Licença sem vencimento', de: 'Unbezahlter Urlaub' },
    fr: `Motif : [accompagnement du conjoint, études, raisons personnelles, autre]. Je comprends les conséquences de ce congé sur ma solde, mes avantages et mes années de service.`,
    en: `Reason: [spousal accompaniment, studies, personal reasons, other]. I understand the effects of this leave on my pay, benefits and years of service.` },
  { id: 'leaveRetirement', ch: '10', qro: '16.18', unit: 'work',
    title: { fr: 'Congé de fin de service', en: 'Retirement leave', es: 'Permiso de fin de servicio', pt: 'Licença de fim de serviço', de: 'Urlaub vor Dienstzeitende' },
    fr: `Ma date de libération est le [date] (message de libération [numéro]). Le congé de fin de service comprend [nombre] jours de congé annuel, [nombre] jours de congé accumulé et [nombre] jours de congé de fin de service.`,
    en: `My release date is [date] (release message [number]). Retirement leave comprises [number] days of annual leave, [number] days of accumulated leave and [number] days of retirement leave.` },
  { id: 'leavePayInLieu', ch: '3.4', unit: 'none', form: 'DND 2393',
    title: { fr: 'Paiement en remplacement du congé annuel', en: 'Payment in lieu of annual leave', es: 'Pago en lugar del permiso anual', pt: 'Pagamento em vez de licença anual', de: 'Auszahlung statt Jahresurlaub' },
    fr: `Je demande le paiement de [nombre] jours de congé annuel que les exigences du service ne m'ont pas permis de prendre, parce que [raisons].`,
    en: `I request payment for [number] days of annual leave that service requirements did not allow me to take, because [reasons].`,
  },
  { id: 'leaveEducation', ch: '5.6', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (études)', en: 'Special leave (education)', es: 'Permiso especial (formación a cargo del servicio)', pt: 'Licença especial (formação pelo serviço)', de: 'Sonderurlaub (Ausbildung auf Staatskosten)' },
    fr: `Je suis inscrit(e) au programme [nom du programme] à [établissement] aux frais de l'État. Tous mes congés annuels et accumulés ont déjà été accordés.`,
    en: `I am enrolled in [program name] at [institution] at public expense. All my annual and accumulated leave has already been granted.` },
  { id: 'leaveAlert', ch: '5.8', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (SFC Alert)', en: 'Special leave (CFS Alert)', es: 'Permiso especial (CFS Alert)', pt: 'Licença especial (CFS Alert)', de: 'Sonderurlaub (CFS Alert)' },
    fr: `J'ai servi à la SFC Alert du [date] au [date], soit [nombre] jours consécutifs.`,
    en: `I served at CFS Alert from [date] to [date], [number] consecutive days.` },
  { id: 'leaveInLieuMission', ch: '5.12', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (tenant lieu de congé de mission)', en: 'Special leave (in lieu of mission leave)', es: 'Permiso especial (en lugar del permiso de misión)', pt: 'Licença especial (em vez de licença de missão)', de: 'Sonderurlaub (anstelle von Einsatzurlaub)' },
    fr: `Les exigences opérationnelles de l'opération [nom] ne m'ont pas permis de prendre [nombre] jours de congé de mission, du [date] au [date]. Je demande leur conversion selon la référence A.`,
    en: `Operational requirements of Operation [name] did not allow me to take [number] days of mission leave, from [date] to [date]. I request their conversion under Reference A.` },
  { id: 'leaveMissionTravel', ch: '5.13', qro: '16.20', unit: 'cal',
    title: { fr: 'Congé spécial (transport – mission)', en: 'Special leave (mission travel)', es: 'Permiso especial (viaje de misión)', pt: 'Licença especial (viagem de missão)', de: 'Sonderurlaub (Einsatzreise)' },
    fr: `Ce congé couvre le temps de déplacement entre le théâtre de l'opération [nom] et [destination du congé de mission].`,
    en: `This leave covers travel time between the theatre of Operation [name] and [mission leave destination].` },
  { id: 'leavePregnancyLoss', ch: '7.2', qro: '16.17', unit: 'cal',
    title: { fr: 'Congé pour raisons familiales (perte d\'une grossesse ou d\'une adoption)', en: 'Compassionate leave (pregnancy or adoption loss)', es: 'Permiso por pérdida de embarazo o adopción', pt: 'Licença por perda de gravidez ou adoção', de: 'Sonderurlaub (Verlust einer Schwangerschaft oder Adoption)' },
    fr: `Cette demande fait suite à [la perte d'une grossesse / la perte d'une adoption] survenue le [date]. Les pièces justificatives [sont jointes / seront fournies à mon retour].`,
    en: `This request follows [a pregnancy loss / an adoption loss] on [date]. Supporting documents [are enclosed / will be provided on my return].` },
  { id: 'leaveFamilyViolence', ch: '7.3', qro: '16.17', unit: 'cal',
    title: { fr: 'Congé pour raisons familiales (victime de violence familiale)', en: 'Compassionate leave (victim of family violence)', es: 'Permiso por violencia familiar', pt: 'Licença por violência familiar', de: 'Sonderurlaub (Opfer häuslicher Gewalt)' },
    fr: `Ce congé m'est nécessaire pour [obtenir des soins, des services d'aide aux victimes, un logement sûr, des conseils juridiques, me présenter au tribunal]. Je souhaite que cette demande reste confidentielle.`,
    en: `I need this leave to [seek medical care, victim services, safe housing, legal advice, attend court]. I ask that this request be kept confidential.` },
  { id: 'leaveCrimeVictim', ch: '7.4', qro: '16.17', unit: 'cal',
    title: { fr: 'Congé pour raisons familiales (parent d\'un jeune victime d\'un crime)', en: 'Compassionate leave (parent of a young victim of crime)', es: 'Permiso por hijo víctima de un delito', pt: 'Licença por filho vítima de crime', de: 'Sonderurlaub (Kind Opfer einer Straftat)' },
    fr: `Mon enfant, [prénom], a été victime d'un crime le [date]. Ce congé me permettra de l'accompagner et de répondre aux démarches nécessaires.`,
    en: `My child, [first name], was the victim of a crime on [date]. This leave will allow me to support them and attend to the necessary steps.` },
  { id: 'leaveSpousal', ch: '8.4', qro: '16.25', unit: 'cal', form: 'DND 6029',
    title: { fr: 'Congé sans solde (accompagnement du conjoint)', en: 'LWOP (spousal accompaniment)', es: 'Permiso sin sueldo (acompañar al cónyuge)', pt: 'Licença sem vencimento (acompanhar o cônjuge)', de: 'Unbezahlter Urlaub (Begleitung des Ehepartners)' },
    fr: `Mon conjoint, [Grade Nom], [NM], est affecté à [lieu] à compter du [date]. Je demande ce congé pour l'accompagner pendant cette affectation.`,
    en: `My spouse, [Rank Name], [SN], is posted to [location] effective [date]. I request this leave to accompany them during this posting.` },
  { id: 'leaveLwopTraining', ch: '8.6', qro: '16.25', unit: 'cal', form: 'DND 6029',
    title: { fr: 'Congé sans solde (formation ou raisons personnelles)', en: 'LWOP (training or personal reasons)', es: 'Permiso sin sueldo (formación o motivos personales)', pt: 'Licença sem vencimento (formação ou motivos pessoais)', de: 'Unbezahlter Urlaub (Ausbildung oder persönliche Gründe)' },
    fr: `Ce congé me permettra de [suivre une formation à temps plein à (établissement) / motif personnel]. Je comprends les conséquences de ce congé sur ma solde, mes avantages et mes années de service.`,
    en: `This leave will allow me to [attend full-time training at (institution) / personal reason]. I understand the effects of this leave on my pay, benefits and years of service.` },
  { id: 'leavePayAccumulated', ch: '4.2', unit: 'none', form: 'DND 2393',
    title: { fr: 'Paiement en remplacement du congé accumulé', en: 'Payment in lieu of accumulated leave', es: 'Pago en lugar del permiso acumulado', pt: 'Pagamento em vez de licença acumulada', de: 'Auszahlung statt Resturlaub' },
    fr: `Je demande le paiement de [nombre] jours de congé accumulé, parce que [motif : libération, exigences du service].`,
    en: `I request payment for [number] days of accumulated leave, because [reason: release, service requirements].` },
];

/** A leave request memo for one kind of leave, citing the manual's chapter and the QR&O article. */
function leaveTemplate(l: Leave): LetterTemplate {
  const form = l.form ?? 'CF 100';
  const refsFr = [`${LPM_FR}, chap. ${l.ch}`, ...(l.qro ? [`ORFC, vol. I, art. ${l.qro}`] : []), 'DOAD 5060-0, Congés'];
  const refsEn = [`${LPM_EN}, ch. ${l.ch}`, ...(l.qro ? [`QR&O, Vol. I, art. ${l.qro}`] : []), 'DAOD 5060-0, Leave'];
  const lettered = (r: string[]) => r.map((x, i) => `${'ABCD'[i]}. ${x}`).join('\n');
  const low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
  const whenFr = l.unit === 'none' ? `ce qui suit (${low(l.title.fr)})`
    : l.unit === 'short' ? `une permission du [jour et date] à [heure] au [jour et date] à [heure]`
    : `${/^Congé/.test(l.title.fr) ? `un ${low(l.title.fr)}` : `un congé (${low(l.title.fr)})`} de [nombre] jours ${l.unit === 'work' ? 'ouvrables' : 'civils'}, soit du [date de début] au [date de fin] inclusivement`;
  const whenEn = l.unit === 'none' ? `the following (${low(l.title.en)})`
    : l.unit === 'short' ? `short leave from [day and date] at [time] to [day and date] at [time]`
    : `${low(l.title.en)} for [number] ${l.unit === 'work' ? 'working' : 'calendar'} days, from [start date] to [end date] inclusive`;
  const pjFr = `P. j. : Formulaire ${form}${l.enclFr ? `, ${l.enclFr}` : ''}`;
  const pjEn = `Encl: Form ${form}${l.enclEn ? `, ${l.enclEn}` : ''}`;
  // The layout of a CAF leave request memo (Martin's model, 2026-12-14; A-AD-121-C01/FP-000): file 5060 (DAOD
  // 5060, Leave), headed paragraphs (reason, continuity of operations, emergency contact), the form enclosed.
  return {
    id: l.id, cat: 'mil', group: 'leave',
    title: { fr: `Demande : ${l.title.fr}`, en: `Request: ${l.title.en}`, es: `Solicitud: ${l.title.es}`, pt: `Pedido: ${l.title.pt}`, de: `Antrag: ${l.title.de}` },
    fr: `${MARK_FR}

5060-1 ([section ou poste])
{mdate}

[Cmdt] (par la chaîne de commandement)

! DEMANDE DE CONGÉ – ${caps(l.title.fr)} – [Grade, initiales, nom, NM]

Réf. : ${lettered(refsFr)}

1. Conformément à la référence A, je demande ${whenFr}.

2. Motif de la demande. ${l.fr}

3. Continuité des opérations. Durant mon absence, mes responsabilités courantes et mes dossiers en cours seront pris en charge par [Grade et nom du remplaçant]. Je me suis assuré(e) que les tâches urgentes seront terminées avant mon départ.

4. Coordonnées en cas d'urgence. Pendant la période visée, je serai joignable :
- Adresse : [adresse complète durant le congé]
- Téléphone : [numéro de téléphone]
- Courriel : [adresse courriel personnelle]
[Voyage à l'étranger : pays visités; avis d'intention de voyager joint.]

5. Le formulaire ${form} dûment rempli est joint pour approbation. Je demeure disponible pour fournir tout renseignement complémentaire.
${MIL_SIGN_FR}

${pjFr}

Liste de distr.

Exécution
[Cmdt]

Information
[Superviseur immédiat]

${MARK_FR}`,
    en: `${MARK_EN}

5060-1 ([section or appointment])
{mdate}

[CO] (through the chain of command)

! LEAVE REQUEST – ${caps(l.title.en)} – [Rank, initials, name, SN]

Refs: ${lettered(refsEn)}

1. In accordance with Reference A, I request ${whenEn}.

2. Reason for the request. ${l.en}

3. Continuity of operations. During my absence, my routine duties and current files will be handled by [Rank and name of replacement]. I have made sure that urgent tasks will be completed before I leave.

4. Emergency contact. During this period I can be reached at:
- Address: [full address during leave]
- Phone: [phone number]
- Email: [personal email address]
[Travel abroad: countries to be visited; notification of intent to travel enclosed.]

5. The completed form ${form} is enclosed for approval. I remain available to provide any further information.
${MIL_SIGN_EN}

${pjEn}

Distribution List

Action
[CO]

Information
[Immediate supervisor]

${MARK_EN}`,
  };
}

export const LETTERS: LetterTemplate[] = [
  // ---------- administrative ----------
  {
    id: 'job', cat: 'admin',
    title: { en: 'Job application', fr: 'Lettre de motivation', es: 'Carta de presentación', pt: 'Carta de candidatura', de: 'Bewerbungsschreiben' },
    fr: fr(TO_FR, 'Candidature au poste de [intitulé du poste]', `[Madame, Monsieur],

Votre offre pour le poste de [intitulé du poste], parue sur [source de l'offre], a retenu toute mon attention. Fort(e) de [nombre] années d'expérience en [domaine], je souhaite mettre mes compétences au service de [nom de l'organisme].

Au cours de mon parcours chez [employeur actuel ou précédent], j'ai [réalisation principale, avec un chiffre si possible]. Cette expérience m'a permis de développer [compétence 1], [compétence 2] et [compétence 3], qui correspondent aux exigences du poste.

Je serais heureux(se) de vous exposer mes motivations lors d'un entretien. Vous trouverez ci-joint mon curriculum vitæ.`),
    en: en(TO_EN, 'Application for the position of [job title]', `Dear [Ms./Mr. Last name]:

I am writing to apply for the position of [job title] advertised on [source]. With [number] years of experience in [field], I would welcome the chance to bring my skills to [organization].

At [current or previous employer], I [main achievement, with a figure if possible]. This work strengthened my [skill 1], [skill 2] and [skill 3], which match what the role requires.

I would be glad to discuss how I can contribute to your team. My résumé is attached.`),
  },
  {
    id: 'resign', cat: 'admin',
    title: { en: 'Resignation', fr: 'Démission', es: 'Renuncia', pt: 'Pedido de demissão', de: 'Kündigung' },
    fr: fr(TO_FR, 'Démission', `[Madame, Monsieur],

Par la présente, je vous informe de ma décision de démissionner de mon poste de [intitulé du poste], que j'occupe depuis le [date d'embauche].

Conformément à mon contrat, mon préavis de [durée du préavis] débutera à la réception de cette lettre ; mon dernier jour de travail sera donc le [date du dernier jour].

Je tiens à vous remercier pour la confiance que vous m'avez accordée et je m'engage à faciliter la transition de mes dossiers.`),
    en: en(TO_EN, 'Resignation', `Dear [Ms./Mr. Last name]:

Please accept this letter as formal notice of my resignation from my position as [job title], which I have held since [start date].

In line with my contract, my [length of notice] notice period begins today, and my last working day will be [last day].

Thank you for the trust you have placed in me. I will do everything I can to make the handover smooth.`),
  },
  {
    id: 'leave', cat: 'admin',
    title: { en: 'Leave request', fr: 'Demande de congé', es: 'Solicitud de permiso', pt: 'Pedido de licença', de: 'Urlaubsantrag' },
    fr: fr(TO_FR, 'Demande de congé du [date de début] au [date de fin]', `[Madame, Monsieur],

Je vous prie de bien vouloir m'accorder un congé [type de congé : annuel, sans solde, parental…] du [date de début] au [date de fin] inclus, soit [nombre] jours ouvrables.

Afin d'assurer la continuité du service, [nom du collègue] a accepté de me remplacer pour [tâches], et mes dossiers en cours seront à jour avant mon départ.

Je reste à votre disposition pour en discuter.`),
    en: en(TO_EN, 'Leave request from [start date] to [end date]', `Dear [Ms./Mr. Last name]:

I would like to request [type of leave: annual, unpaid, parental…] leave from [start date] to [end date] inclusive, that is [number] working days.

To keep things running, [colleague's name] has agreed to cover [tasks], and my current files will be up to date before I leave.

I am happy to discuss this at your convenience.`),
  },
  {
    id: 'complaint', cat: 'admin',
    title: { en: 'Complaint', fr: 'Réclamation', es: 'Reclamación', pt: 'Reclamação', de: 'Beschwerde' },
    fr: fr(TO_FR, 'Réclamation – [numéro de client ou de commande]', `[Madame, Monsieur],

Le [date], j'ai [acheté / souscrit / reçu] [produit ou service] (référence [numéro]). Or, [description précise du problème].

Malgré [mes démarches précédentes : appel du…, courriel du…], la situation n'a pas été réglée. Je vous demande donc de [solution attendue : remplacement, remboursement, intervention] dans un délai de [nombre] jours.

Vous trouverez ci-joint une copie de [facture, bon de commande, photos].`),
    en: en(TO_EN, 'Complaint – [customer or order number]', `Dear [Ms./Mr. Last name or job title]:

On [date], I [bought / subscribed to / received] [product or service] (reference [number]). However, [precise description of the problem].

Despite [previous steps: call on…, email on…], the matter has not been resolved. I therefore ask you to [expected solution: replacement, refund, repair] within [number] days.

Please find attached a copy of [invoice, order, photos].`),
  },
  {
    id: 'cancel', cat: 'admin',
    title: { en: 'Cancel a contract', fr: 'Résiliation de contrat', es: 'Rescisión de contrato', pt: 'Rescisão de contrato', de: 'Vertragskündigung' },
    fr: fr(TO_FR, 'Résiliation du contrat n° [numéro de contrat]', `[Madame, Monsieur],

Je vous informe par la présente de ma décision de résilier mon contrat [type de contrat : abonnement, assurance, téléphonie…] n° [numéro de contrat], à compter du [date d'effet].

Je vous remercie de bien vouloir m'envoyer une confirmation écrite de cette résiliation ainsi que le solde de tout compte, et de cesser tout prélèvement après cette date.`),
    en: en(TO_EN, 'Cancellation of contract no. [contract number]', `Dear [Ms./Mr. Last name or job title]:

I am writing to cancel my [type of contract: subscription, insurance, phone plan…] contract no. [contract number], effective [effective date].

Please send me written confirmation of the cancellation and a final statement, and stop all payments after that date.`),
  },
  {
    id: 'certificate', cat: 'admin',
    title: { en: 'Request a certificate', fr: 'Demande d\'attestation', es: 'Solicitud de certificado', pt: 'Pedido de declaração', de: 'Bescheinigung anfordern' },
    fr: fr(TO_FR, 'Demande d\'attestation [d\'emploi / de scolarité / de salaire]', `[Madame, Monsieur],

J'ai l'honneur de vous demander de bien vouloir m'établir une attestation [d'emploi / de scolarité / de salaire] couvrant la période du [date de début] au [date de fin].

Ce document m'est demandé par [organisme] dans le cadre de [motif]. Je vous serais reconnaissant(e) de me le faire parvenir avant le [date limite].`),
    en: en(TO_EN, 'Request for a certificate of [employment / enrolment / salary]', `Dear [Ms./Mr. Last name]:

Could you please issue a certificate of [employment / enrolment / salary] covering the period from [start date] to [end date]?

[Organization] has asked for this document as part of [reason]. I would be grateful to receive it by [deadline].`),
  },
  {
    id: 'address', cat: 'admin',
    title: { en: 'Change of address', fr: 'Changement d\'adresse', es: 'Cambio de dirección', pt: 'Mudança de morada', de: 'Adressänderung' },
    fr: fr(TO_FR, 'Changement d\'adresse – dossier n° [numéro]', `[Madame, Monsieur],

Je vous informe que, depuis le [date du déménagement], ma nouvelle adresse est :

! [Nouvelle adresse complète]

Je vous remercie de mettre à jour mon dossier n° [numéro] et d'envoyer désormais tout courrier à cette adresse.`),
    en: en(TO_EN, 'Change of address – file no. [number]', `Dear [Ms./Mr. Last name or job title]:

Please note that since [moving date], my new address is:

! [Full new address]

Please update file no. [number] and send all future mail to this address.`),
  },
  {
    id: 'refund', cat: 'admin',
    title: { en: 'Refund request', fr: 'Demande de remboursement', es: 'Solicitud de reembolso', pt: 'Pedido de reembolso', de: 'Rückerstattung' },
    fr: fr(TO_FR, 'Demande de remboursement – [référence]', `[Madame, Monsieur],

Le [date], j'ai réglé la somme de [montant] pour [objet du paiement]. [Raison du remboursement : annulation, double paiement, produit défectueux].

Je vous saurais gré de procéder au remboursement de cette somme par [mode de remboursement] dans les meilleurs délais. Vous trouverez ci-joint [justificatif].`),
    en: en(TO_EN, 'Refund request – [reference]', `Dear [Ms./Mr. Last name or job title]:

On [date], I paid [amount] for [what the payment was for]. [Reason for the refund: cancellation, double payment, faulty product].

Please refund this amount by [refund method] as soon as possible. Proof of payment is attached.`),
  },
  {
    id: 'reference', cat: 'admin',
    title: { en: 'Letter of recommendation', fr: 'Lettre de recommandation', es: 'Carta de recomendación', pt: 'Carta de recomendação', de: 'Empfehlungsschreiben' },
    fr: fr('À qui de droit', 'Recommandation pour [Prénom Nom du candidat]', `[Madame, Monsieur],

J'ai eu le plaisir de travailler avec [Prénom Nom du candidat] pendant [durée] au sein de [organisme], où il/elle occupait le poste de [poste].

[Prénom du candidat] s'est distingué(e) par [qualité 1] et [qualité 2]. Je retiens notamment [exemple concret de réalisation].

C'est sans réserve que je recommande [Prénom du candidat] pour [poste ou programme visé]. Je reste disponible au [téléphone] pour tout renseignement.`),
    en: en(TO_EN, 'Recommendation for [candidate\'s name]', `Dear [Ms./Mr. Last name or job title]:

I had the pleasure of working with [candidate's name] for [length of time] at [organization], where they served as [position].

[Candidate's first name] stood out for [quality 1] and [quality 2]. One example: [concrete achievement].

I recommend [candidate's first name] without reservation for [position or program]. I am happy to answer any questions at [phone].`),
  },
  {
    id: 'proxy', cat: 'admin',
    title: { en: 'Power of attorney', fr: 'Procuration', es: 'Poder', pt: 'Procuração', de: 'Vollmacht' },
    fr: `# PROCURATION

Je soussigné(e), [Prénom Nom], né(e) le [date de naissance] à [lieu de naissance], demeurant au [adresse],

donne pouvoir à [Prénom Nom du mandataire], né(e) le [date de naissance du mandataire], demeurant au [adresse du mandataire],

pour [objet précis de la procuration : retirer un colis, signer un document, me représenter à…] en mon nom, le [date] / du [date de début] au [date de fin].

Fait à [Ville], le {date}, pour servir et valoir ce que de droit.



---
Signature du mandant, précédée de « Bon pour pouvoir »



---
Signature du mandataire, précédée de « Bon pour acceptation »`,
    en: `# POWER OF ATTORNEY

I, the undersigned, [First and last name], born on [date of birth] in [place of birth], residing at [address],

authorize [attorney's name], born on [attorney's date of birth], residing at [attorney's address],

to [precise purpose: collect a parcel, sign a document, represent me at…] on my behalf, on [date] / from [start date] to [end date].

Signed in [City] on {date}.



---
Signature of the person giving authority



---
Signature of the authorized person`,
  },
  {
    id: 'honour', cat: 'admin',
    title: { en: 'Solemn declaration', fr: 'Déclaration solennelle', es: 'Declaración jurada', pt: 'Declaração sob compromisso de honra', de: 'Eidesstattliche Erklärung' },
    // Canada Evidence Act, s. 41 / Loi sur la preuve au Canada, art. 41: the statutory solemn declaration, made
    // before a commissioner for taking oaths.
    fr: `# DÉCLARATION SOLENNELLE

CANADA
Province de [province]
[District / ville]

Je, [Prénom Nom], de [ville], dans la province de [province], déclare solennellement que :

1. [Premier fait déclaré, énoncé de façon précise.]

2. [Deuxième fait, s'il y a lieu.]

Et je fais cette déclaration solennelle, la croyant consciencieusement vraie et sachant qu'elle a la même force et le même effet que si elle était faite sous serment.

Déclaré devant moi à [ville], dans la province de [province], le {date}.



---
[Prénom Nom], déclarant(e)



---
Commissaire à l'assermentation : [nom, numéro et date d'expiration de la commission]`,
    en: `# SOLEMN DECLARATION

CANADA
Province of [province]
[District / city]

I, [First and last name], of [city], in the Province of [province], solemnly declare that:

1. [First fact declared, stated precisely.]

2. [Second fact, if any.]

And I make this solemn declaration conscientiously believing it to be true, and knowing that it is of the same force and effect as if made under oath.

Declared before me at [city], in the Province of [province], on {date}.



---
[First and last name], declarant



---
Commissioner for taking oaths: [name, number and expiry date of the commission]`,
    // Outside Canada: the general version.
    world: {
      fr: `# ATTESTATION SUR L'HONNEUR

Je soussigné(e), [Prénom Nom], né(e) le [date de naissance] à [lieu de naissance], demeurant au [adresse],

atteste sur l'honneur que [objet de l'attestation, énoncé de façon précise].

Je suis informé(e) qu'une fausse déclaration m'expose à des sanctions prévues par la loi.

Fait à [Ville], le {date}.



---
[Prénom Nom]`,
      en: `# SWORN STATEMENT

I, the undersigned, [First and last name], born on [date of birth] in [place of birth], residing at [address],

solemnly declare that [what is declared, stated precisely].

I understand that a false statement may expose me to penalties under the law.

Signed in [City] on {date}.



---
[First and last name]`,
    },
  },
  {
    id: 'notice', cat: 'admin',
    title: { en: 'Formal notice', fr: 'Mise en demeure', es: 'Requerimiento formal', pt: 'Notificação formal', de: 'Mahnung' },
    fr: fr(TO_FR, 'Mise en demeure – [objet du litige]', `[Madame, Monsieur],

Malgré [mes relances du (dates)], vous n'avez pas [obligation non respectée : payer la somme de…, livrer…, effectuer les travaux…], comme convenu le [date de l'accord].

Par la présente, je vous mets en demeure de [action exigée] dans un délai de [nombre] jours à compter de la réception de cette lettre.

À défaut, je me verrai contraint(e) d'engager les recours prévus par la loi, sans autre avis.

Cette lettre vous est envoyée par courrier recommandé.`),
    en: en(TO_EN, 'Formal notice – [subject of the dispute]', `Dear [Ms./Mr. Last name]:

Despite [my reminders of (dates)], you have not [obligation not met: paid the sum of…, delivered…, carried out the work…] as agreed on [date of the agreement].

I hereby formally demand that you [required action] within [number] days of receiving this letter.

Failing that, I will take the legal action available to me without further notice.

This letter is sent by registered mail.`),
  },
  {
    id: 'appeal', cat: 'admin',
    title: { en: 'Appeal a decision or fine', fr: 'Contestation d\'une décision ou d\'une amende', es: 'Recurso contra una decisión o multa', pt: 'Contestação de decisão ou multa', de: 'Widerspruch gegen Bescheid oder Bußgeld' },
    fr: fr(TO_FR, 'Contestation de [la décision / l\'avis de contravention] n° [numéro]', `[Madame, Monsieur],

Je conteste [la décision / l'avis] n° [numéro] du [date], qui [résumé de la décision ou de l'infraction reprochée].

En effet, [arguments précis : faits, dates, témoins, erreurs constatées]. Je joins à la présente [pièces justificatives].

Je vous demande donc de bien vouloir [annuler / réexaminer] cette décision.`),
    en: en(TO_EN, 'Appeal of [decision / ticket] no. [number]', `Dear [Ms./Mr. Last name or job title]:

I am appealing [decision / ticket] no. [number] dated [date], which [summary of the decision or alleged offence].

[Precise arguments: facts, dates, witnesses, errors found]. Supporting documents are attached.

I therefore ask you to [cancel / review] this decision.`),
  },
  {
    id: 'meeting', cat: 'admin',
    title: { en: 'Request a meeting', fr: 'Demande de rendez-vous', es: 'Solicitud de cita', pt: 'Pedido de reunião', de: 'Terminanfrage' },
    fr: fr(TO_FR, 'Demande de rendez-vous', `[Madame, Monsieur],

Je souhaiterais vous rencontrer afin d'échanger au sujet de [objet du rendez-vous].

Je suis disponible [disponibilités : jours et heures], en personne ou en visioconférence, pour une durée d'environ [durée].

Je vous remercie par avance de votre réponse.`),
    en: en(TO_EN, 'Meeting request', `Dear [Ms./Mr. Last name]:

I would like to meet with you to discuss [purpose of the meeting].

I am available [availability: days and times], in person or by video call, for about [length].

Thank you in advance for your reply.`),
  },

  // ---------- government ----------
  {
    id: 'civil', cat: 'gov',
    title: { en: 'Request an official document', fr: 'Demande de document officiel', es: 'Solicitud de documento oficial', pt: 'Pedido de documento oficial', de: 'Amtliche Urkunde anfordern' },
    fr: fr(`[Service de l'état civil / Bureau des passeports]
[Adresse du service]
[Ville] ([Province])  [Code postal]`, 'Demande de [acte de naissance / certificat / passeport]', `[Madame, Monsieur],

Je vous prie de bien vouloir me délivrer [nombre] copie(s) de [type de document] au nom de [Prénom Nom], né(e) le [date de naissance] à [lieu de naissance].

Ce document est nécessaire pour [motif]. Vous trouverez ci-joint [pièce d'identité, paiement des frais de (montant), enveloppe-réponse].`),
    en: en(`[Vital Statistics / Passport Office]
[Office address]
[City], [Prov.]  [Postal code]`, 'Request for [birth certificate / certificate / passport]', `Dear [Ms./Mr. Last name or job title]:

Please issue [number] copy/copies of [type of document] for [First and last name], born on [date of birth] in [place of birth].

I need this document for [reason]. Enclosed are [ID, payment of the fee of (amount), return envelope].`),
  },
  {
    id: 'tax', cat: 'gov',
    title: { en: 'Tax agency: payment plan', fr: 'Impôts : délai de paiement', es: 'Hacienda: plan de pagos', pt: 'Finanças: plano de pagamento', de: 'Finanzamt: Ratenzahlung' },
    fr: fr(`[Agence du revenu du Canada / Revenu Québec]
[Adresse]
[Ville] ([Province])  [Code postal]`, 'Demande d\'entente de paiement – numéro d\'assurance sociale / fiscal [numéro]', `[Madame, Monsieur],

J'ai bien reçu l'avis de cotisation du [date] indiquant un solde de [montant]. En raison de [motif : perte d'emploi, maladie, baisse de revenus], je ne suis pas en mesure de régler cette somme en une seule fois.

Je vous propose de verser [montant] par [mois / quinzaine] à compter du [date], jusqu'au règlement complet. Je joins [justificatifs de revenus et de dépenses].

Je vous remercie de l'attention portée à ma demande.`),
    en: en(`[Canada Revenue Agency / Revenu Québec]
[Address]
[City], [Prov.]  [Postal code]`, 'Payment arrangement request – social insurance / tax number [number]', `Dear [Ms./Mr. Last name or job title]:

I have received the notice of assessment dated [date] showing a balance of [amount]. Because of [reason: job loss, illness, lower income], I cannot pay this amount at once.

I propose to pay [amount] every [month / two weeks] starting [date] until the balance is paid in full. Proof of income and expenses is enclosed.

Thank you for considering my request.`),
    // Outside Canada: the general version.
    world: {
      fr: fr(`[Agence du revenu / Centre des impôts]
[Adresse]`, 'Demande d\'entente de paiement – numéro d\'assurance sociale / fiscal [numéro]', `[Madame, Monsieur],

J'ai bien reçu l'avis de cotisation du [date] indiquant un solde de [montant]. En raison de [motif : perte d'emploi, maladie, baisse de revenus], je ne suis pas en mesure de régler cette somme en une seule fois.

Je vous propose de verser [montant] par [mois / quinzaine] à compter du [date], jusqu'au règlement complet. Je joins [justificatifs de revenus et de dépenses].

Je vous remercie de l'attention portée à ma demande.`),
      en: en(`[Revenue Agency / Tax Office]
[Address]`, 'Payment arrangement request – social insurance / tax number [number]', `Dear Sir or Madam,

I have received the notice of assessment dated [date] showing a balance of [amount]. Because of [reason: job loss, illness, lower income], I cannot pay this amount at once.

I propose to pay [amount] every [month / two weeks] starting [date] until the balance is paid in full. Proof of income and expenses is enclosed.

Thank you for considering my request.`),
    },
  },
  {
    id: 'mp', cat: 'gov',
    title: { en: 'Letter to an elected official', fr: 'Lettre à un élu', es: 'Carta a un representante electo', pt: 'Carta a um eleito', de: 'Brief an Abgeordnete' },
    // Canadian Heritage, Formules épistolaires / Styles of address: "Madame [Nom], députée", House of Commons,
    // "Madame la Députée," / "Madame la Ministre," and a closing of respectful consideration.
    fr: fr(`[Madame / Monsieur] [Prénom Nom], [députée / député]
[Chambre des communes / Assemblée nationale / Hôtel de ville]
[Ottawa (Ontario)  K1A 0A6]`, '[Sujet de la démarche]', `[Madame la Députée, / Monsieur le Député, / Madame la Ministre, / Monsieur le Maire,]

En tant que citoyen(ne) de votre circonscription de [nom de la circonscription], je souhaite attirer votre attention sur [sujet].

[Exposé de la situation et de son impact, avec un exemple concret.]

Je vous demande de [action souhaitée : intervenir auprès de…, soutenir…, m'accorder un rendez-vous]. Je vous remercie de l'attention que vous porterez à cette lettre.`, `Je vous prie d'agréer, [Madame la Députée], l'expression de ma considération respectueuse.



---
[Prénom Nom]`),
    en: en(`[Ms./Mr. Full name], M.P. [or The Honourable (full name), P.C., M.P., for a minister]
[House of Commons / Legislative Assembly / City Hall]
[Ottawa, ON  K1A 0A6]`, '[Topic]', `Dear [Ms./Mr. Last name / Minister / Mayor (last name)]:

As a constituent of [riding or district], I am writing to bring [topic] to your attention.

[What the situation is and how it affects people, with a concrete example.]

I ask you to [desired action: raise the matter with…, support…, meet with me]. Thank you for your attention to this letter.`),
    // Outside Canada: the general version.
    world: {
      fr: fr(`[Titre : Monsieur le Député / Madame la Mairesse…]
[Prénom Nom de l'élu]
[Adresse du bureau]`, '[Sujet de la démarche]', `[Monsieur le Député / Madame la Députée],

En tant que citoyen(ne) de votre circonscription de [nom de la circonscription], je souhaite attirer votre attention sur [sujet].

[Exposé de la situation et de son impact, avec un exemple concret.]

Je vous demande de [action souhaitée : intervenir auprès de…, soutenir…, m'accorder un rendez-vous]. Je vous remercie de l'attention que vous porterez à cette lettre.`),
      en: en(`[Title: The Honourable / Mayor…]
[Official's name]
[Office address]`, '[Topic]', `Dear [Mr./Ms. Last name],

As a constituent of [riding or district], I am writing to bring [topic] to your attention.

[What the situation is and how it affects people, with a concrete example.]

I ask you to [desired action: raise the matter with…, support…, meet with me]. Thank you for your attention to this letter.`),
    },
  },
  {
    id: 'benefit', cat: 'gov',
    title: { en: 'Apply for a benefit', fr: 'Demande de prestation ou d\'aide', es: 'Solicitud de prestación', pt: 'Pedido de apoio social', de: 'Antrag auf Leistungen' },
    fr: fr(`[Ministère / Service concerné]
[Adresse]`, 'Demande de [nom de la prestation ou de l\'aide]', `[Madame, Monsieur],

Je sollicite le bénéfice de [nom de la prestation] à compter du [date]. Ma situation est la suivante : [situation familiale, revenus, emploi, santé].

Je remplis les conditions d'admissibilité, notamment [condition 1] et [condition 2]. Vous trouverez ci-joint [formulaire rempli et pièces justificatives].

Je reste à votre disposition pour tout complément d'information.`),
    en: en(`[Department / Service]
[Address]`, 'Application for [name of the benefit]', `Dear [Ms./Mr. Last name or job title]:

I am applying for [name of the benefit] starting [date]. My situation is as follows: [family, income, employment, health].

I meet the eligibility requirements, including [requirement 1] and [requirement 2]. The completed form and supporting documents are enclosed.

Please let me know if you need anything else.`),
  },
  {
    id: 'support', cat: 'gov',
    title: { en: 'Letter of support (immigration)', fr: 'Lettre d\'appui (immigration)', es: 'Carta de apoyo (inmigración)', pt: 'Carta de apoio (imigração)', de: 'Unterstützungsschreiben (Einwanderung)' },
    fr: fr(`[Ministère de l'Immigration / Ambassade]
[Adresse]`, 'Lettre d\'appui – dossier de [Prénom Nom du demandeur], n° [numéro de dossier]', `[Madame, Monsieur],

Je soussigné(e), [Prénom Nom], [citoyen(ne) / résident(e) permanent(e)] du [pays], appuie la demande de [type de demande : résidence permanente, visa, citoyenneté] de [Prénom Nom du demandeur].

Je connais [Prénom du demandeur] depuis [durée] en tant que [lien : ami, employeur, membre de la famille]. [Faits concrets montrant son intégration, son sérieux ou le lien familial.]

Je confirme l'exactitude de ces informations et reste joignable au [téléphone].`),
    en: en(`[Immigration Department / Embassy]
[Address]`, 'Letter of support – application of [applicant\'s name], file no. [file number]', `Dear [Ms./Mr. Last name or job title]:

I, [First and last name], a [citizen / permanent resident] of [country], support the [type: permanent residence, visa, citizenship] application of [applicant's name].

I have known [applicant's first name] for [length of time] as their [relationship: friend, employer, relative]. [Concrete facts showing integration, reliability or family ties.]

I confirm that this information is true and can be reached at [phone].`),
  },
  {
    id: 'atip', cat: 'gov',
    title: { en: 'Access to information request', fr: 'Demande d\'accès à l\'information', es: 'Solicitud de acceso a la información', pt: 'Pedido de acesso à informação', de: 'Antrag auf Akteneinsicht' },
    fr: fr(`[Coordonnateur de l'accès à l'information]
[Organisme public]
[Adresse]`, 'Demande d\'accès à l\'information', `[Madame, Monsieur],

En vertu de [la Loi sur l'accès à l'information (L.R.C. 1985, ch. A-1) / la loi provinciale applicable], je demande à obtenir copie des documents suivants : [description précise des documents, période visée].

Je souhaite recevoir ces documents sous forme [électronique / papier] à l'adresse [courriel ou postale]. Je joins [frais de demande, s'il y a lieu].`),
    en: en(`[Access to Information Coordinator]
[Public body]
[Address]`, 'Access to information request', `Dear [Ms./Mr. Last name or job title]:

Under [the Access to Information Act (R.S.C. 1985, c. A-1) / the applicable provincial act], I request copies of the following records: [precise description of the records and period].

I would like to receive them in [electronic / paper] form at [email or postal address]. [The application fee is enclosed, if any.]`),
    // Outside Canada: the general version.
    world: {
      fr: fr(`[Coordonnateur de l'accès à l'information]
[Organisme public]
[Adresse]`, 'Demande d\'accès à l\'information', `[Madame, Monsieur],

En vertu de [loi applicable sur l'accès à l'information], je demande à obtenir copie des documents suivants : [description précise des documents, période visée].

Je souhaite recevoir ces documents sous forme [électronique / papier] à l'adresse [courriel ou postale]. Je joins [frais de demande, s'il y a lieu].`),
      en: en(`[Access to Information Coordinator]
[Public body]
[Address]`, 'Access to information request', `Dear Sir or Madam,

Under [applicable access to information act], I request copies of the following records: [precise description of the records and period].

I would like to receive them in [electronic / paper] form at [email or postal address]. [The application fee is enclosed, if any.]`),
    },
  },

  // ---------- military (DND/CAF norms: see the note above memoFr) ----------
  {
    id: 'memo', cat: 'mil',
    title: { en: 'Memorandum', fr: 'Note de service (mémorandum)', es: 'Memorándum', pt: 'Memorando', de: 'Dienstliche Mitteilung' },
    fr: memoFr('[Objet]', ['[Référence : numéro de dossier, suffixe et date / publication]', '[Référence]'], `1. [Contexte : pourquoi ce mémorandum.]

2. [Information ou demande principale.]
a. [premier point;]
b. [deuxième point.]

3. [Action attendue, par qui et pour quand.]`),
    en: memoEn('[Subject]', ['[Reference: file number, suffix and date / publication]', '[Reference]'], `1. [Background: why this memo.]

2. [Main information or request.]
a. [first point;]
b. [second point.]

3. [Action required, by whom and by when.]`),
  },
  {
    id: 'posting', cat: 'mil',
    title: { en: 'Posting request', fr: 'Demande de mutation', es: 'Solicitud de traslado', pt: 'Pedido de transferência', de: 'Versetzungsgesuch' },
    fr: memoFr('Demande de mutation – [Grade Nom], [NM]', ['[Instructions de la période d\'affectation active / directive applicable]', '[Préférences d\'affectation inscrites au système]'], `1. Je demande à être muté(e) à [unité ou base souhaitée] lors de la période d'affectation active [année].

2. Cette demande est motivée par [motifs : familiaux, professionnels, formation, conjoint militaire, situation médicale].

3. Mon expérience en [domaine] et mes qualifications [qualifications] correspondent aux besoins de [unité souhaitée].

4. Je suis disponible pour un entretien avec le gestionnaire des carrières à sa convenance.`),
    en: memoEn('Posting request – [Rank Name], [SN]', ['[Active posting season instructions / applicable directive]', '[Posting preferences recorded in the system]'], `1. I request a posting to [desired unit or base] for the [year] active posting season.

2. The request is based on [reasons: family, career, training, military spouse, medical situation].

3. My experience in [field] and my qualifications [qualifications] match the needs of [desired unit].

4. I am available to meet the career manager at their convenience.`),
  },
  {
    id: 'incident', cat: 'mil',
    title: { en: 'Incident report', fr: 'Rapport d\'incident', es: 'Informe de incidente', pt: 'Relatório de incidente', de: 'Vorfallsbericht' },
    fr: memoFr('Rapport d\'incident – [nature de l\'incident]', ['[Ordre permanent ou instruction applicable]'], `1. Date, heure et lieu : [date], [heure], [lieu précis].

2. Personnes impliquées : [grades, noms, unités].

3. Déroulement des faits : [récit chronologique, factuel et précis].

4. Blessures et dommages : [description / aucun].

5. Mesures prises : [premiers soins, sécurisation, autorités avisées et heure].

6. Recommandations : [mesures pour éviter que cela se reproduise].`, { annex: '[A – Déclarations des témoins]' }),
    en: memoEn('Incident report – [type of incident]', ['[Applicable standing order or instruction]'], `1. Date, time and place: [date], [time], [exact location].

2. Persons involved: [ranks, names, units].

3. Sequence of events: [factual, precise, in order].

4. Injuries and damage: [description / none].

5. Actions taken: [first aid, securing the area, authorities notified and when].

6. Recommendations: [measures to prevent it happening again].`, { annex: '[A – Witness statements]' }),
  },
  {
    id: 'release', cat: 'mil',
    title: { en: 'Release / retirement request', fr: 'Demande de libération', es: 'Solicitud de baja', pt: 'Pedido de passagem à reserva', de: 'Antrag auf Entlassung' },
    fr: memoFr('Demande de libération volontaire – [Grade Nom], [NM]', ['ORFC, vol. I, chap. 15, Libération', '[Directive applicable sur les libérations]'], `1. Je demande ma libération volontaire des Forces armées canadiennes, à compter du [date souhaitée].

2. Cette décision fait suite à [motif : retraite, nouvelle carrière, raisons familiales].

3. Je souhaite bénéficier de [congé de fin de service, services de transition, cours de préparation à une seconde carrière].

4. Je remercie la chaîne de commandement pour le soutien reçu durant mes [nombre] années de service.`),
    en: memoEn('Voluntary release request – [Rank Name], [SN]', ['QR&O, Vol. I, ch. 15, Release', '[Applicable release directive]'], `1. I request a voluntary release from the Canadian Armed Forces, effective [requested date].

2. This decision follows [reason: retirement, new career, family reasons].

3. I would like to use [retirement leave, transition services, the second career assistance course].

4. I thank the chain of command for the support I received over my [number] years of service.`),
  },
  {
    id: 'milReference', cat: 'mil',
    title: { en: 'Letter of appreciation', fr: 'Lettre d\'appréciation', es: 'Carta de reconocimiento', pt: 'Carta de louvor', de: 'Anerkennungsschreiben' },
    fr: memoFr('Lettre d\'appréciation – [Grade Nom]', [], `1. Je tiens à souligner le travail remarquable de [Grade Nom] lors de [opération, exercice ou tâche], du [date de début] au [date de fin].

2. [Grade Nom] a [réalisations concrètes : responsabilités, résultats, initiative].

3. Son professionnalisme et son dévouement reflètent les plus hautes traditions de [unité ou Forces]. Je lui adresse mes plus sincères félicitations.`),
    en: memoEn('Letter of appreciation – [Rank Name]', [], `1. I wish to recognize the outstanding work of [Rank Name] during [operation, exercise or task], from [start date] to [end date].

2. [Rank Name] [concrete achievements: responsibilities, results, initiative].

3. Their professionalism and dedication reflect the highest traditions of [unit or Forces]. Please accept my sincere congratulations.`),
  },
  {
    id: 'sitrep', cat: 'mil',
    title: { en: 'Situation report (SITREP)', fr: 'Compte rendu de situation (SITREP)', es: 'Informe de situación (SITREP)', pt: 'Relatório de situação (SITREP)', de: 'Lagebericht (SITREP)' },
    fr: `${MARK_FR}

# COMPTE RENDU DE SITUATION (SITREP) N° [numéro]

! De : [Unité – poste de l'expéditeur]
! À : [Poste du destinataire]
! Info : [Postes pour information]
! GDH : [JJHHMMZ MMM AA, p. ex. 141200Z DÉC 26]
! Période couverte : du [GDH de début] au [GDH de fin]

Réf. : [Ordre ou SITREP précédent]

1. Situation générale : [résumé en deux ou trois phrases].

2. Activités amies : [ce que l'unité a accompli].

3. Activités adverses / environnement : [observations, menaces, météo, population].

4. Personnel : [effectif, pertes, blessés, moral].

5. Logistique : [carburant, munitions, vivres, matériel, besoins].

6. Intentions : [prochaines actions prévues].

7. Demandes au commandement : [soutien demandé / aucune].
${MIL_SIGN_FR}

${MARK_FR}`,
    en: `${MARK_EN}

# SITUATION REPORT (SITREP) NO. [number]

! From: [Unit – originator's appointment]
! To: [Addressee's appointment]
! Info: [Information addressees]
! DTG: [DDHHMMZ MON YY, e.g. 141200Z DEC 26]
! Period covered: from [start DTG] to [end DTG]

Ref: [Order or previous SITREP]

1. General situation: [two or three sentence summary].

2. Own activities: [what the unit achieved].

3. Enemy activity / environment: [observations, threats, weather, population].

4. Personnel: [strength, casualties, morale].

5. Logistics: [fuel, ammunition, rations, equipment, needs].

6. Intentions: [next planned actions].

7. Requests to higher: [support requested / none].
${MIL_SIGN_EN}

${MARK_EN}`,
  },
  {
    id: 'order', cat: 'mil',
    title: { en: 'Five-paragraph order (SMEAC)', fr: 'Ordre en cinq paragraphes (SMEAC)', es: 'Orden de cinco párrafos', pt: 'Ordem em cinco parágrafos', de: 'Befehl in fünf Absätzen' },
    fr: `${MARK_FR}

> Exemplaire n° [n] de [n]
> [Unité]
> [Lieu]
> [GDH : JJHHMMZ MMM AA]

# ORDRE D'OPÉRATION [numéro] – [nom de l'opération]

Réf. : A. [Carte : série, feuille, échelle]
B. [Ordre de l'échelon supérieur]

Fuseau horaire utilisé dans l'ordre : [fuseau, p. ex. Z]

Organisation pour la tâche : [sous-unités et rattachements, ou voir l'annexe A]

## 1. Situation
a. Forces ennemies : [description].
b. Forces amies : [mission de l'échelon supérieur, unités voisines, appuis].
c. Rattachements et détachements : [s'il y a lieu].

## 2. Mission
[Qui, quoi, où, quand, pourquoi : une seule phrase.]

## 3. Exécution
a. Intention du commandant : [but, effet final recherché].
b. Concept de l'opération : [phases].
c. Tâches aux sous-unités : [unité : tâche].
d. Instructions de coordination : [horaires, mesures de contrôle].

## 4. Soutien du service
[Logistique, ravitaillement, soins médicaux, transport.]

## 5. Commandement et transmissions
a. Commandement : [emplacement du commandant et du PC, succession au commandement].
b. Transmissions : [fréquences, indicatifs, mots de passe, IEC].

Accusé de réception : [moyen].
${MIL_SIGN_FR}

Annexe : [A – Organisation pour la tâche]

Liste de distr.

${MARK_FR}`,
    en: `${MARK_EN}

> Copy no. [n] of [n] copies
> [Unit]
> [Location]
> [DTG: DDHHMMZ MON YY]

# OPERATION ORDER [number] – [operation name]

Refs: A. [Map: series, sheet, scale]
B. [Higher formation's order]

Time zone used throughout the order: [time zone, e.g. Z]

Task organization: [sub-units and attachments, or see Annex A]

## 1. Situation
a. Enemy forces: [description].
b. Friendly forces: [higher formation's mission, neighbouring units, support].
c. Attachments and detachments: [if any].

## 2. Mission
[Who, what, where, when, why, in one sentence.]

## 3. Execution
a. Commander's intent: [purpose, end state].
b. Concept of operations: [phases].
c. Tasks to sub-units: [unit: task].
d. Coordinating instructions: [timings, control measures].

## 4. Service support
[Logistics, resupply, medical, transport.]

## 5. Command and signal
a. Command: [commander's and HQ location, succession of command].
b. Signal: [frequencies, call signs, passwords, CEI].

Acknowledge: [means].
${MIL_SIGN_EN}

Annex: [A – Task organization]

Distribution List

${MARK_EN}`,
  },
  {
    id: 'course', cat: 'mil',
    title: { en: 'Training / course request', fr: 'Demande de cours ou de formation', es: 'Solicitud de curso', pt: 'Pedido de formação', de: 'Lehrgangsantrag' },
    fr: memoFr('Demande de cours – [nom du cours], [Grade Nom]', ['[Calendrier des cours / message de sélection]', '[Plan d\'instruction individuelle de l\'unité]'], `1. Je demande à être inscrit(e) au cours [nom et numéro du cours] prévu du [date de début] au [date de fin] à [lieu].

2. Ce cours est requis pour [qualification, promotion, poste visé] et contribuera directement à [bénéfice pour l'unité].

3. Je satisfais aux préalables : [préalables]. Mon superviseur, [Grade Nom], appuie cette demande.`),
    en: memoEn('Course request – [course name], [Rank Name]', ['[Course calendar / selection message]', '[Unit individual training plan]'], `1. I request a seat on [course name and number], scheduled from [start date] to [end date] at [location].

2. The course is required for [qualification, promotion, target position] and will directly benefit [the unit, how].

3. I meet the prerequisites: [prerequisites]. My supervisor, [Rank Name], supports this request.`),
  },
  {
    id: 'unitThanks', cat: 'mil',
    title: { en: 'Unit thank-you letter', fr: 'Lettre de remerciement d\'unité', es: 'Carta de agradecimiento de unidad', pt: 'Carta de agradecimento da unidade', de: 'Dankschreiben der Einheit' },
    fr: `# [Défense nationale – nom de l'unité]
[Adresse de l'unité]

[Numéro de dossier] ([suffixe])

{date}

[Nom du destinataire]
[Organisme]
[Adresse complète]

! Objet : Remerciements de [nom de l'unité]

[Madame, Monsieur],

Au nom de tous les membres de [nom de l'unité], je tiens à vous remercier chaleureusement pour [aide, accueil, soutien apporté] lors de [événement ou opération].

Votre contribution a permis de [résultat concret]. Elle témoigne du lien précieux qui unit [la communauté / votre organisme] et nos militaires.

Je vous prie d'agréer, [Madame, Monsieur], l'assurance de ma considération distinguée.
${MIL_SIGN_FR}

c.c. : [Nom et adresse complète]`,
    en: `# [National Defence – unit name]
[Unit address]

[File number] ([suffix])

{date}

[Recipient's name]
[Organization]
[Full address]

! Subject: Thank you from [unit name]

Dear [Mr./Ms. Last name]:

On behalf of every member of [unit name], I want to thank you warmly for [help, welcome, support] during [event or operation].

Your contribution made it possible to [concrete result]. It shows the strong bond between [the community / your organization] and our military members.

Yours truly,
${MIL_SIGN_EN}

c.c.: [Name and full address]`,
  },
  {
    // The official DND grievance template (canada.ca, "Modèle de grief", NDA s. 29, QR&O ch. 7), in memo form.
    id: 'grievance', cat: 'mil',
    title: { en: 'Grievance (request for redress)', fr: 'Grief (demande de redressement)', es: 'Queja formal (solicitud de reparación)', pt: 'Queixa (pedido de reparação)', de: 'Beschwerde (Antrag auf Abhilfe)' },
    fr: `PROTÉGÉ B (une fois rempli)

5080-1 ([NM du militaire])
{mdate}

Commandant

! DEMANDE DE REDRESSEMENT DE GRIEF – [OBJET] – [NM], [GRADE], [INITIALES], [NOM]

Réf. : A. Loi sur la défense nationale, art. 29
B. ORFC, vol. I, chap. 7
C. [Référence propre au grief : politique, DOAD, ordre, message]

1. Je soussigné(e), [grade, initiales, nom, NM], présente ce mémorandum à titre de demande de redressement de grief en vertu de la référence A.

2. Question. [Décision, acte ou omission contesté, sa date, et la façon dont il me lèse.]

3. Renseignements à l'appui. [Preuves, politiques, documents ou témoignages, s'il y a lieu.]

4. Redressement demandé. [Les mesures qui régleraient ce grief.]
${MIL_SIGN_FR}

Pièce(s) jointe(s) : [s'il y a lieu]

## Points importants
- Le grief doit être signé par le militaire qui le dépose (ORFC 7.04).
- Un grief peut porter sur plus d'une question : décrire et documenter chacune séparément.
- Le grief peut être tapé ou écrit à la main, de façon lisible.
- Déposé après le délai de trois mois, il doit expliquer la raison du retard.

PROTÉGÉ B (une fois rempli)`,
    en: `PROTECTED B (when completed)

5080-1 ([member's SN])
{mdate}

Commanding Officer

! REQUEST FOR REDRESS OF GRIEVANCE – [SUBJECT] – [SN], [RANK], [INITIALS], [NAME]

Refs: A. National Defence Act, s. 29
B. QR&O, Vol. I, ch. 7
C. [Reference specific to the grievance: policy, DAOD, order, message]

1. I, [rank, initials, name, SN], submit this memorandum as a request for redress of grievance under Reference A.

2. Issue. [Decision, act or omission being grieved, its date, and how it harms me.]

3. Supporting information. [Evidence, policies, documents or statements, if any.]

4. Redress sought. [The measures that would resolve this grievance.]
${MIL_SIGN_EN}

Encl: [if any]

## Important points
- The grievance must be signed by the member submitting it (QR&O 7.04).
- A grievance may cover more than one issue: describe and document each one separately.
- It may be typed or handwritten, legibly.
- If submitted after the three-month time limit, it must explain the reason for the delay.

PROTECTED B (when completed)`,
  },
  {
    // DND Reservist Assistance Program letters to employers (canada.ca): written request with start and end dates,
    // reason, and the skills it brings to the job; ideally more than one month's notice.
    id: 'reservistLeave', cat: 'mil',
    title: { en: 'Reservist: military leave request to employer', fr: 'Réserviste : demande de congé à l\'employeur', es: 'Reservista: permiso militar al empleador', pt: 'Reservista: pedido de licença ao empregador', de: 'Reservist: Freistellungsantrag beim Arbeitgeber' },
    fr: fr(TO_FR, 'Demande de congé pour service militaire du [date de début] au [date de fin]', `[Madame, Monsieur],

À titre de membre de la Force de réserve au sein de [nom de l'unité], je vous demande un congé pour service militaire du [date de début] au [date de fin] inclusivement, afin de [suivre le cours (nom) / participer à l'exercice (nom) / participer à l'opération (nom)].

Cette expérience me permettra de développer [leadership, travail d'équipe, gestion du stress, compétence technique], que je mettrai au service de [nom de l'organisme] à mon retour. Conformément à [la politique de congé pour service militaire / la convention collective], je vous transmets cette demande le plus tôt possible et je prendrai les dispositions nécessaires pour que mes dossiers soient pris en charge pendant mon absence.

Une lettre de mon commandant peut vous être remise sur demande. Pour un congé de 30 jours consécutifs ou plus, votre organisme pourrait être admissible au Programme de dédommagement des employeurs de réservistes.

Je vous remercie de votre appui.`),
    en: en(TO_EN, 'Military leave request from [start date] to [end date]', `Dear [Ms./Mr. Last name]:

As a member of the Reserve Force with [unit name], I am requesting military leave from [start date] to [end date] inclusive, to [attend the (name) course / take part in Exercise (name) / take part in Operation (name)].

This experience will build my [leadership, teamwork, stress management, technical skills], which I will bring back to [organization]. In line with [the military leave policy / the collective agreement], I am sending this request as early as possible and will make sure my work is covered while I am away.

A letter from my commanding officer is available on request. For leave of 30 consecutive days or more, your organization may be eligible for the Compensation for Employers of Reservists Program.

Thank you for your support.`),
  },
  {
    id: 'reservistThanks', cat: 'mil',
    title: { en: 'Reservist: thank-you to employer', fr: 'Réserviste : remerciement à l\'employeur', es: 'Reservista: agradecimiento al empleador', pt: 'Reservista: agradecimento ao empregador', de: 'Reservist: Dank an den Arbeitgeber' },
    fr: fr(TO_FR, 'Remerciements pour le congé accordé', `[Madame, Monsieur],

Je tiens à vous remercier de m'avoir accordé un congé du [date de début] au [date de fin] pour [cours, exercice ou opération] avec [nom de l'unité].

Grâce à votre appui, j'ai pu [réalisation ou compétence acquise]. Je suis heureux(se) de reprendre mes fonctions et de mettre cette expérience au service de notre équipe.`),
    en: en(TO_EN, 'Thank you for the leave granted', `Dear [Ms./Mr. Last name]:

Thank you for granting me leave from [start date] to [end date] for [course, exercise or operation] with [unit name].

With your support I was able to [achievement or skill gained]. I am glad to be back and to bring this experience to our team.`),
  },
  {
    // Sent only with the reservist's consent (DND Reservist Assistance Program note).
    id: 'coEmployer', cat: 'mil',
    title: { en: 'Commanding officer to a reservist\'s employer', fr: 'Commandant à l\'employeur d\'un réserviste', es: 'Comandante al empleador de un reservista', pt: 'Comandante ao empregador de um reservista', de: 'Kommandeur an den Arbeitgeber eines Reservisten' },
    fr: `# [Défense nationale – nom de l'unité]
[Adresse de l'unité]

[Numéro de dossier] ([suffixe])

{date}

[Madame / Monsieur] [Prénom Nom]
[Fonction]
[Organisme]
[Numéro et rue]
[Ville] ([Province])  [Code postal]

! Objet : Demande de congé pour [Grade Prénom Nom]

[Madame, Monsieur],

[Grade Nom], qui fait partie de votre personnel, sert dans la Force de réserve au sein de [nom de l'unité]. [Il / Elle] a été choisi(e) pour [suivre le cours (nom) / participer à l'exercice (nom) / participer à l'opération (nom)] du [date de début] au [date de fin].

Je vous saurais gré de lui accorder un congé pour cette période. Cette expérience développera [compétences] qui profiteront aussi à votre organisme. Pour un congé de 30 jours consécutifs ou plus, vous pourriez être admissible au Programme de dédommagement des employeurs de réservistes.

Je vous remercie de votre appui envers nos réservistes.

Je vous prie d'agréer, [Madame, Monsieur], l'assurance de ma considération distinguée.
${MIL_SIGN_FR}`,
    en: `# [National Defence – unit name]
[Unit address]

[File number] ([suffix])

{date}

[Ms./Mr. First and last name]
[Job title]
[Organization]
[Street address]
[City], [Prov.]  [Postal code]

Dear [Ms./Mr. Last name]:

! Subject: Leave request for [Rank First and last name]

[Rank Name], a member of your staff, serves in the Reserve Force with [unit name] and has been selected to [attend the (name) course / take part in Exercise (name) / take part in Operation (name)] from [start date] to [end date].

I would be grateful if you could grant leave for this period. This experience will build [skills] that will also benefit your organization. For leave of 30 consecutive days or more, you may be eligible for the Compensation for Employers of Reservists Program.

Thank you for supporting our reservists.

Yours sincerely,
${MIL_SIGN_EN}`,
  },
  // Leave requests, one for each kind of leave in the CF Leave Policy Manual (Martin, 2026-12-14: "le plus de choix").
  ...LEAVES.map(leaveTemplate),
  // ---------- everyday (normal) ----------
  {
    id: 'thanks', cat: 'perso',
    title: { en: 'Thank-you letter', fr: 'Lettre de remerciement', es: 'Carta de agradecimiento', pt: 'Carta de agradecimento', de: 'Dankesbrief' },
    fr: `> [Ville], le {date}

[Cher / Chère] [Prénom],

Je tenais à te remercier du fond du cœur pour [ce que la personne a fait]. [Pourquoi cela a compté pour toi.]

[Un souvenir ou un détail personnel.]

Avec toute ma reconnaissance,

[Prénom]`,
    en: `> {date}

Dear [First name],

I wanted to thank you from the bottom of my heart for [what they did]. [Why it mattered to you.]

[A memory or personal detail.]

With all my gratitude,

[First name]`,
  },
  {
    id: 'invite', cat: 'perso',
    title: { en: 'Invitation', fr: 'Invitation', es: 'Invitación', pt: 'Convite', de: 'Einladung' },
    fr: `# Vous êtes invité(e) !

[Prénom Nom] a le plaisir de vous inviter à [événement : anniversaire, mariage, fête, cérémonie]

! le [date] à [heure]
! [Lieu, adresse]

[Détails : tenue, repas, activités.]

Merci de confirmer votre présence avant le [date] au [téléphone ou courriel].`,
    en: `# You're invited!

[First and last name] is delighted to invite you to [event: birthday, wedding, party, ceremony]

! on [date] at [time]
! [Place, address]

[Details: dress code, meal, activities.]

Please RSVP by [date] at [phone or email].`,
  },
  {
    id: 'condolences', cat: 'perso',
    title: { en: 'Condolences', fr: 'Condoléances', es: 'Condolencias', pt: 'Condolências', de: 'Beileid' },
    fr: `> [Ville], le {date}

[Cher / Chère] [Prénom],

C'est avec une profonde tristesse que j'ai appris le décès de [nom du défunt]. Je te présente mes plus sincères condoléances, ainsi qu'à toute ta famille.

[Un souvenir ou une qualité du défunt.]

Je pense très fort à toi. N'hésite pas à faire appel à moi pour [aide concrète].

Avec toute mon affection,

[Prénom]`,
    en: `> {date}

Dear [First name],

I was deeply saddened to hear of the passing of [name]. Please accept my heartfelt condolences, for you and your whole family.

[A memory or quality of the person.]

You are in my thoughts. Please call on me for [practical help].

With love,

[First name]`,
  },
  {
    id: 'apology', cat: 'perso',
    title: { en: 'Apology', fr: 'Excuses', es: 'Disculpa', pt: 'Pedido de desculpas', de: 'Entschuldigung' },
    fr: `> [Ville], le {date}

[Cher / Chère] [Prénom],

Je te dois des excuses pour [ce qui s'est passé]. Je comprends que cela ait pu te [blesser / décevoir], et je le regrette sincèrement.

[Ce que tu vas faire pour réparer ou éviter que cela se reproduise.]

J'espère que tu pourras me pardonner.

[Prénom]`,
    en: `> {date}

Dear [First name],

I owe you an apology for [what happened]. I understand it may have [hurt / disappointed] you, and I am truly sorry.

[What you will do to make it right or to avoid it happening again.]

I hope you can forgive me.

[First name]`,
  },
  {
    id: 'congrats', cat: 'perso',
    title: { en: 'Congratulations', fr: 'Félicitations', es: 'Felicitaciones', pt: 'Felicitações', de: 'Glückwünsche' },
    fr: `> [Ville], le {date}

[Cher / Chère] [Prénom],

Toutes mes félicitations pour [réussite : diplôme, promotion, naissance, mariage] ! [Pourquoi c'est mérité.]

Je te souhaite [vœux pour la suite].

Bien amicalement,

[Prénom]`,
    en: `> {date}

Dear [First name],

Congratulations on [achievement: graduation, promotion, new baby, wedding]! [Why it is well deserved.]

I wish you [wishes for what comes next].

Warmly,

[First name]`,
  },
];

export const LETTER_CATS: LetterCat[] = ['admin', 'gov', 'mil', 'perso'];

/** Replacements that turn a Canadian letter into the international one (any country): postal lines, salutations,
 *  closings, security markings and Canadian references become general fields. */
const WORLD: Record<'fr' | 'en', [RegExp | string, string][]> = {
  fr: [
    [/\[Ville\] \(\[Province\]\)  \[Code postal\]/g, '[Code postal] [Ville]\n[Pays]'],
    ['Veuillez agréer, [Madame, Monsieur], mes salutations distinguées.', "Je vous prie d'agréer, [Madame, Monsieur], l'expression de mes salutations distinguées."],
    [/\[NON CLASSIFIÉ \/ PROTÉGÉ A \/ PROTÉGÉ B\]/g, '[NON CLASSIFIÉ / DIFFUSION RESTREINTE / CONFIDENTIEL]'],
    [/A-PP-005-LVE\/AG-001, Manuel de la politique des congés des Forces canadiennes, chap\. [\d.]+/g, '[Règlement ou directive applicable sur les congés]'],
    [/\nB\. ORFC, vol\. I, art\. [\d.]+(\nC\. DOAD 5060-0, Congés)?|\nB\. DOAD 5060-0, Congés/g, ''],
    [/(Réf\. : )A\. (\[Règlement ou directive applicable sur les congés\])\n/g, '$1$2\n'],
    ['(formulaire CF 100, Demande/autorisation de congé des FC)', '([formulaire de congé de l\'unité])'],
    ['(CF 100 ou attestation)', '(attestation médicale)'],
    ['ORFC, vol. I, chap. 15, Libération', '[Règlement applicable sur la libération]'],
    ['Conformément à la référence A, je', 'Conformément à la référence, je'],
    ['selon la référence A.', 'selon la référence.'],
    [/5060-1 \(\[section ou poste\]\)/g, '[Numéro de dossier] ([section ou poste])'],
    [/[Ff]ormulaire (CF 100|DND \d+)/g, 'formulaire de congé [de l\'unité]'],
    ['Forces armées canadiennes', '[forces armées]'],
    [/PROTÉGÉ B \(une fois rempli\)/g, '[CONFIDENTIEL] (une fois rempli)'],
    ['5080-1 ([NM du militaire])', '[Numéro de dossier] ([NM du militaire])'],
    ['Réf. : A. Loi sur la défense nationale, art. 29\nB. ORFC, vol. I, chap. 7\nC. ', 'Réf. : A. [Loi ou règlement applicable sur les griefs]\nB. '],
    [' (ORFC 7.04)', ''],
    ['politique, DOAD, ordre, message', 'politique, directive, ordre, message'],
    [/ Pour un congé de 30 jours consécutifs ou plus, (votre organisme pourrait|vous pourriez) être admissible au Programme de dédommagement des employeurs de réservistes\./g, ''],
    ['Défense nationale – nom de l\'unité', 'Ministère de la Défense – nom de l\'unité'],
    ['les Instructions de la période d\'affectation active', 'les instructions sur les affectations'],
  ],
  en: [
    [/\[City\], \[Prov\.\]  \[Postal code\]/g, '[City]  [Postal code]\n[Country]'],
    ['Dear [Ms./Mr. Last name or job title]:', 'Dear [Ms./Mr. Last name / Sir or Madam],'],
    [/^(Dear [^\n]*):$/gm, '$1,'],
    [/\[UNCLASSIFIED \/ PROTECTED A \/ PROTECTED B\]/g, '[UNCLASSIFIED / RESTRICTED / CONFIDENTIAL]'],
    [/A-PP-005-LVE\/AG-001, Canadian Forces Leave Policy Manual, ch\. [\d.]+/g, '[Applicable leave regulation or directive]'],
    [/\nB\. QR&O, Vol\. I, art\. [\d.]+(\nC\. DAOD 5060-0, Leave)?|\nB\. DAOD 5060-0, Leave/g, ''],
    [/(Refs: )A\. (\[Applicable leave regulation or directive\])\n/g, 'Ref: $2\n'],
    ['(form CF 100, Canadian Forces Leave Request/Authorization)', '([unit leave form])'],
    ['(CF 100 or medical note)', '(medical note)'],
    ['QR&O, Vol. I, ch. 15, Release', '[Applicable release regulation]'],
    ['In accordance with Reference A, I', 'In accordance with the reference, I'],
    ['under Reference A.', 'under the reference.'],
    [/5060-1 \(\[section or appointment\]\)/g, '[File number] ([section or appointment])'],
    [/[Ff]orm (CF 100|DND \d+)/g, 'leave form [of the unit]'],
    ['Canadian Armed Forces', '[armed forces]'],
    [/PROTECTED B \(when completed\)/g, '[CONFIDENTIAL] (when completed)'],
    ['5080-1 ([member\'s SN])', '[File number] ([member\'s SN])'],
    ['Refs: A. National Defence Act, s. 29\nB. QR&O, Vol. I, ch. 7\nC. ', 'Refs: A. [Applicable grievance act or regulation]\nB. '],
    [' (QR&O 7.04)', ''],
    ['policy, DAOD, order, message', 'policy, directive, order, message'],
    [/ For leave of 30 consecutive days or more, (your organization|you) may be eligible for the Compensation for Employers of Reservists Program\./g, ''],
    ['National Defence – unit name', 'Ministry of Defence – unit name'],
  ],
};

/** A template's text in a language, for the norm chosen (Canada or International). */
export function letterText(tpl: { fr: string; en: string; world?: { fr: string; en: string } }, lang: 'fr' | 'en', region: LetterRegion = 'ca') {
  if (region === 'ca') return tpl[lang];
  let s = tpl.world?.[lang] ?? tpl[lang];
  for (const [from, to] of WORLD[lang]) s = typeof from === 'string' ? s.split(from).join(to) : s.replace(from, to);
  return s;
}
