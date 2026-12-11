// "Pourquoi ?" under each remark of Analyse et correction (queued by Martin 2026-11-03, "Analyse PR 2": explanations
// like Antidote's guides): the rule behind the remark in one or two plain sentences, with where it comes from (the
// norm's manual, the French reference grammars, the Office québécois de la langue française). The person learns the
// rule instead of only clicking "Corriger".
// Sources: APA Publication Manual, 7th ed. (2020); MLA Handbook, 9th ed. (2021); Chicago Manual of Style, 17th ed.;
// OQLF Banque de dépannage linguistique (BDL); Grevisse & Goosse, Le Bon Usage, 16e éd.; Le Ramat de la typographie.
import type { LanguageCode } from '../../shell/i18n';

type Why = Record<'en' | 'fr' | 'es' | 'pt' | 'de', string>;

const LOOK: Why = {
  en: 'A norm fixes the look of the page so every work is read and marked the same way, and so the marker sees your ideas, not the layout. The norm’s manual gives the exact values (APA 7: §2.19–2.24).',
  fr: 'Une norme fixe l’apparence de la page pour que chaque travail soit lu et corrigé de la même façon : le correcteur voit vos idées, pas la mise en page. Le guide de la norme donne les valeurs exactes (APA 7 : §2.19 à 2.24).',
  es: 'Una norma fija el aspecto de la página para que cada trabajo se lea y se corrija igual: quien corrige ve sus ideas, no la maquetación. El manual de la norma da los valores exactos (APA 7: §2.19–2.24).',
  pt: 'Uma norma fixa a aparência da página para que cada trabalho seja lido e corrigido da mesma forma: quem corrige vê as suas ideias, não o layout. O manual da norma dá os valores exatos (APA 7: §2.19–2.24).',
  de: 'Eine Norm legt das Seitenbild fest, damit jede Arbeit gleich gelesen und bewertet wird: Man sieht Ihre Ideen, nicht das Layout. Das Handbuch der Norm nennt die genauen Werte (APA 7: §2.19–2.24).',
};
const STYLES: Why = {
  en: 'A style is a named look (Title 1, Normal…). Set once, it is the same everywhere, the table of contents and the outline read it, and changing the style changes the whole work at once. Looks typed by hand drift and must be fixed one by one.',
  fr: 'Un style est une apparence nommée (Titre 1, Normal…). Réglé une fois, il est identique partout, la table des matières et le plan le lisent, et changer le style change tout le travail d’un coup. Une apparence tapée à la main varie et se corrige un endroit à la fois.',
  es: 'Un estilo es un aspecto con nombre (Título 1, Normal…). Definido una vez, es igual en todas partes, el índice y el esquema lo leen, y cambiar el estilo cambia todo el trabajo. Lo hecho a mano varía y se corrige punto por punto.',
  pt: 'Um estilo é uma aparência com nome (Título 1, Normal…). Definido uma vez, é igual em todo o lado, o sumário e o esquema leem-no, e mudar o estilo muda o trabalho todo. O que é feito à mão varia e corrige-se ponto a ponto.',
  de: 'Eine Formatvorlage ist ein benanntes Aussehen (Überschrift 1, Standard…). Einmal festgelegt, ist sie überall gleich, Inhaltsverzeichnis und Gliederung lesen sie, und eine Änderung wirkt auf die ganze Arbeit. Handformatierung weicht ab und muss Stelle für Stelle korrigiert werden.',
};
const TITLES: Why = {
  en: 'A title set as a title (not only bold or on its own line) goes into the table of contents and the outline, gets the norm’s look for its level, and tells readers and screen readers how the work is built (APA 7: §2.26–2.27).',
  fr: 'Un titre réglé comme titre (pas seulement en gras ou seul sur sa ligne) entre dans la table des matières et le plan, prend l’apparence de son niveau dans la norme, et montre au lecteur et aux lecteurs d’écran comment le travail est construit (APA 7 : §2.26-2.27).',
  es: 'Un título definido como título (no solo en negrita o solo en su línea) entra en el índice y el esquema, toma el aspecto de su nivel en la norma y muestra al lector y a los lectores de pantalla cómo está construido el trabajo (APA 7: §2.26–2.27).',
  pt: 'Um título definido como título (não só a negrito ou sozinho na linha) entra no sumário e no esquema, recebe o aspeto do seu nível na norma e mostra ao leitor e aos leitores de ecrã como o trabalho está construído (APA 7: §2.26–2.27).',
  de: 'Eine als Überschrift festgelegte Überschrift (nicht nur fett oder allein in der Zeile) erscheint im Inhaltsverzeichnis und in der Gliederung, erhält das Aussehen ihrer Ebene und zeigt Lesenden und Screenreadern den Aufbau der Arbeit (APA 7: §2.26–2.27).',
};
const CITE: Why = {
  en: 'Every idea, fact or figure taken from someone else is cited where it is used, with the author and the year in author-date norms. Without it, the idea passes as yours: that is plagiarism, even by mistake (APA 7: §8.1–8.11).',
  fr: 'Toute idée, tout fait ou chiffre pris chez quelqu’un d’autre est cité là où il est utilisé, avec l’auteur et l’année dans les normes auteur-date. Sinon, l’idée passe pour la vôtre : c’est du plagiat, même involontaire (APA 7 : §8.1 à 8.11).',
  es: 'Toda idea, dato o cifra tomada de otra persona se cita donde se usa, con el autor y el año en las normas autor-fecha. Si no, la idea pasa por suya: es plagio, aunque sea sin querer (APA 7: §8.1–8.11).',
  pt: 'Toda ideia, facto ou número tirado de outra pessoa é citado onde é usado, com o autor e o ano nas normas autor-data. Senão, a ideia passa por sua: é plágio, mesmo sem querer (APA 7: §8.1–8.11).',
  de: 'Jede Idee, Tatsache oder Zahl von anderen wird dort zitiert, wo sie verwendet wird, in Autor-Jahr-Normen mit Autor und Jahr. Sonst gilt die Idee als Ihre: Das ist ein Plagiat, auch ohne Absicht (APA 7: §8.1–8.11).',
};
const MATCH: Why = {
  en: 'The citation in the text and the reference list point to each other: each source cited is in the list, each entry is cited, with the same spelling of the name and the same year. The reader must be able to find every source (APA 7: §8.4; MLA 9: 5.1).',
  fr: 'La citation dans le texte et la liste de références renvoient l’une à l’autre : chaque source citée est dans la liste, chaque entrée est citée, avec le même nom et la même année. Le lecteur doit pouvoir retrouver chaque source (APA 7 : §8.4 ; MLA 9 : 5.1).',
  es: 'La cita en el texto y la lista de referencias se corresponden: cada fuente citada está en la lista, cada entrada se cita, con el mismo nombre y el mismo año. El lector debe poder encontrar cada fuente (APA 7: §8.4; MLA 9: 5.1).',
  pt: 'A citação no texto e a lista de referências correspondem-se: cada fonte citada está na lista, cada entrada é citada, com o mesmo nome e o mesmo ano. O leitor tem de poder encontrar cada fonte (APA 7: §8.4; MLA 9: 5.1).',
  de: 'Zitat im Text und Literaturverzeichnis verweisen aufeinander: Jede zitierte Quelle steht im Verzeichnis, jeder Eintrag wird zitiert, mit gleichem Namen und gleichem Jahr. Jede Quelle muss auffindbar sein (APA 7: §8.4; MLA 9: 5.1).',
};
const SPELL: Why = {
  en: 'A spelling or typing mistake costs marks and trust in the text, even when the idea is right. The fix goes in as a tracked change, so you can check it before keeping it.',
  fr: 'Une faute d’orthographe ou de frappe coûte des points et la confiance du lecteur, même quand l’idée est juste. La correction entre en marque de révision : vous la vérifiez avant de la garder.',
  es: 'Una falta de ortografía o de tecleo cuesta puntos y la confianza del lector, aunque la idea sea correcta. La corrección entra como cambio controlado: la revisa antes de aceptarla.',
  pt: 'Um erro de ortografia ou de digitação custa pontos e a confiança do leitor, mesmo quando a ideia está certa. A correção entra como alteração controlada: verifica-a antes de a aceitar.',
  de: 'Ein Rechtschreib- oder Tippfehler kostet Punkte und Vertrauen, auch wenn die Idee stimmt. Die Korrektur kommt als nachverfolgte Änderung: Sie prüfen sie, bevor Sie sie annehmen.',
};

const W: Record<string, Why> = {
  'ana.n.size': LOOK, 'ana.n.margins': LOOK, 'ana.n.font': LOOK, 'ana.n.pt': LOOK, 'ana.n.head': LOOK, 'ana.n.pageNum': LOOK, 'ana.n.titlePage': LOOK,
  'ana.n.line': {
    en: 'Double spacing leaves room to read without strain and for the marker’s notes between the lines (APA 7: §2.21; MLA 9: 1.2).',
    fr: 'L’interligne double se lit sans effort et laisse la place aux notes du correcteur entre les lignes (APA 7 : §2.21 ; MLA 9 : 1.2).',
    es: 'El interlineado doble se lee sin esfuerzo y deja sitio a las notas de quien corrige (APA 7: §2.21; MLA 9: 1.2).',
    pt: 'O espaçamento duplo lê-se sem esforço e deixa espaço para as notas de quem corrige (APA 7: §2.21; MLA 9: 1.2).',
    de: 'Doppelter Zeilenabstand liest sich mühelos und lässt Platz für Anmerkungen zwischen den Zeilen (APA 7: §2.21; MLA 9: 1.2).',
  },
  'ana.n.justify': {
    en: 'This norm asks for justified text: both edges straight, like a printed book. Hyphenation keeps the spaces between words even.',
    fr: 'Cette norme demande un texte justifié : les deux bords droits, comme un livre imprimé. La coupure des mots garde les espaces réguliers.',
    es: 'Esta norma pide texto justificado: los dos bordes rectos, como un libro impreso. La división de palabras mantiene los espacios regulares.',
    pt: 'Esta norma pede texto justificado: as duas margens direitas, como um livro impresso. A hifenização mantém os espaços regulares.',
    de: 'Diese Norm verlangt Blocksatz: beide Ränder gerade wie im Buch. Die Silbentrennung hält die Wortabstände gleichmäßig.',
  },
  'ana.n.left': {
    en: 'Left-aligned text keeps the same space between all words; justified text stretches some lines into “rivers” of white that slow reading, especially for people with dyslexia (APA 7: §2.23).',
    fr: 'Aligné à gauche, l’espace entre les mots reste le même ; le texte justifié étire certaines lignes en « rivières » blanches qui ralentissent la lecture, surtout pour les personnes dyslexiques (APA 7 : §2.23).',
    es: 'Alineado a la izquierda, el espacio entre palabras es siempre igual; el justificado estira líneas y crea «ríos» blancos que frenan la lectura, sobre todo con dislexia (APA 7: §2.23).',
    pt: 'Alinhado à esquerda, o espaço entre palavras é sempre igual; o justificado estica linhas e cria “rios” brancos que atrasam a leitura, sobretudo com dislexia (APA 7: §2.23).',
    de: 'Linksbündig bleiben die Wortabstände gleich; Blocksatz dehnt Zeilen zu weißen „Gassen“, die das Lesen bremsen, besonders bei Legasthenie (APA 7: §2.23).',
  },
  'ana.n.indent': {
    en: 'The first-line indent shows where each paragraph starts without empty lines between them (APA 7: §2.24, 1.27 cm / 0.5 in).',
    fr: 'Le retrait de première ligne montre où commence chaque paragraphe sans lignes vides entre eux (APA 7 : §2.24, 1,27 cm).',
    es: 'La sangría de primera línea muestra dónde empieza cada párrafo sin líneas vacías (APA 7: §2.24, 1,27 cm).',
    pt: 'O recuo da primeira linha mostra onde começa cada parágrafo sem linhas vazias (APA 7: §2.24, 1,27 cm).',
    de: 'Der Erstzeileneinzug zeigt den Absatzbeginn ohne Leerzeilen (APA 7: §2.24, 1,27 cm).',
  },
  'ana.n.noIndent': {
    en: 'This norm separates paragraphs with space after them, not with an indent: one way only, so the page stays calm.',
    fr: 'Cette norme sépare les paragraphes par un espace après eux, pas par un retrait : une seule façon, pour une page calme.',
    es: 'Esta norma separa los párrafos con espacio después, no con sangría: una sola manera, para una página tranquila.',
    pt: 'Esta norma separa os parágrafos com espaço depois, não com recuo: uma só maneira, para uma página calma.',
    de: 'Diese Norm trennt Absätze durch Abstand danach, nicht durch Einzug: nur eine Art, damit die Seite ruhig bleibt.',
  },
  'ana.n.toc': TITLES, 'ana.n.part': {
    en: 'The norm lists the parts a work must have (title page, introduction, conclusion, references…). A missing part is the first thing a marker sees.',
    fr: 'La norme dresse la liste des parties qu’un travail doit avoir (page titre, introduction, conclusion, références…). Une partie manquante est la première chose que voit le correcteur.',
    es: 'La norma enumera las partes que debe tener un trabajo (portada, introducción, conclusión, referencias…). Una parte que falta es lo primero que se ve.',
    pt: 'A norma lista as partes que um trabalho deve ter (capa, introdução, conclusão, referências…). Uma parte em falta é a primeira coisa que se vê.',
    de: 'Die Norm nennt die Teile einer Arbeit (Titelblatt, Einleitung, Schluss, Literatur…). Ein fehlender Teil fällt als Erstes auf.',
  },
  'ana.n.hanging': {
    en: 'With a hanging indent the first author’s name stands out at the margin, so each source is found at a glance (APA 7: §2.24 and 9.43; MLA 9: 5.4).',
    fr: 'Avec le retrait suspendu, le nom du premier auteur ressort dans la marge : chaque source se trouve d’un coup d’œil (APA 7 : §2.24 et 9.43 ; MLA 9 : 5.4).',
    es: 'Con la sangría francesa el apellido del primer autor sobresale en el margen: cada fuente se encuentra de un vistazo (APA 7: §2.24 y 9.43; MLA 9: 5.4).',
    pt: 'Com o recuo pendente o apelido do primeiro autor sobressai na margem: cada fonte encontra-se num relance (APA 7: §2.24 e 9.43; MLA 9: 5.4).',
    de: 'Mit hängendem Einzug steht der Name des ersten Autors am Rand: Jede Quelle ist sofort zu finden (APA 7: §2.24 und 9.43; MLA 9: 5.4).',
  },
  'ana.m.direct': STYLES, 'ana.m.boldTitles': TITLES, 'ana.m.typedTitles': TITLES, 'ana.titles': TITLES, 'ana.titlesLists': TITLES,
  'ana.s.longHeading': TITLES, 'ana.s.emptyHeading': TITLES,
  'ana.m.pages': {
    en: 'Empty lines push the text down only until something above changes; then the title lands mid-page. A page break (Ctrl+Enter) always starts a new page.',
    fr: 'Les lignes vides poussent le texte seulement jusqu’à ce que quelque chose change plus haut ; le titre tombe alors au milieu d’une page. Un saut de page (Ctrl+Entrée) commence toujours une nouvelle page.',
    es: 'Las líneas vacías empujan el texto solo hasta que algo cambia más arriba; entonces el título cae a media página. Un salto de página (Ctrl+Intro) siempre empieza una página nueva.',
    pt: 'As linhas vazias empurram o texto só até algo mudar acima; então o título cai a meio da página. Uma quebra de página (Ctrl+Enter) começa sempre uma página nova.',
    de: 'Leerzeilen schieben den Text nur, bis sich oben etwas ändert; dann landet die Überschrift mitten auf der Seite. Ein Seitenumbruch (Strg+Eingabe) beginnt immer eine neue Seite.',
  },
  'ana.m.empties': STYLES, 'ana.m.indent': STYLES,
  'ana.m.toc': {
    en: 'A table of contents typed by hand goes out of date at the first change. Built from the titles, it always has the right titles and pages.',
    fr: 'Une table des matières tapée à la main est périmée au premier changement. Faite à partir des titres, elle a toujours les bons titres et les bonnes pages.',
    es: 'Un índice escrito a mano queda obsoleto al primer cambio. Hecho a partir de los títulos, siempre tiene los títulos y páginas correctos.',
    pt: 'Um sumário escrito à mão fica desatualizado à primeira mudança. Feito a partir dos títulos, tem sempre os títulos e páginas certos.',
    de: 'Ein von Hand getipptes Inhaltsverzeichnis veraltet bei der ersten Änderung. Aus den Überschriften erstellt, stimmt es immer.',
  },
  'ana.s.oldToc': {
    en: 'The table of contents must match the titles and pages exactly: the marker uses it to find each part.',
    fr: 'La table des matières doit correspondre exactement aux titres et aux pages : le correcteur s’en sert pour trouver chaque partie.',
    es: 'El índice debe coincidir exactamente con los títulos y las páginas: sirve para encontrar cada parte.',
    pt: 'O sumário tem de corresponder exatamente aos títulos e às páginas: serve para encontrar cada parte.',
    de: 'Das Inhaltsverzeichnis muss genau zu Überschriften und Seiten passen: Damit findet man jeden Teil.',
  },
  'ana.m.breaks': {
    en: 'A line cut by hand stays cut wherever the text moves, leaving short broken lines. Let the text flow; start a new paragraph only for a new idea.',
    fr: 'Une ligne coupée à la main reste coupée quand le texte bouge et laisse des lignes cassées. Laissez le texte couler ; un nouveau paragraphe seulement pour une nouvelle idée.',
    es: 'Una línea cortada a mano sigue cortada cuando el texto se mueve y deja líneas rotas. Deje fluir el texto; un párrafo nuevo solo para una idea nueva.',
    pt: 'Uma linha cortada à mão fica cortada quando o texto se move e deixa linhas partidas. Deixe o texto correr; um parágrafo novo só para uma ideia nova.',
    de: 'Eine von Hand umbrochene Zeile bleibt umbrochen, wenn sich der Text verschiebt. Lassen Sie den Text fließen; ein neuer Absatz nur für einen neuen Gedanken.',
  },
  'ana.lists': {
    en: 'Items one per line read better as a real list: bullets or numbers line up, and the list keeps its shape when the text changes.',
    fr: 'Des éléments un par ligne se lisent mieux en vraie liste : les puces ou les numéros s’alignent et la liste garde sa forme quand le texte change.',
    es: 'Elementos uno por línea se leen mejor como lista real: viñetas o números alineados que no se deshacen al cambiar el texto.',
    pt: 'Itens um por linha leem-se melhor como lista real: marcadores ou números alinhados que não se desfazem quando o texto muda.',
    de: 'Punkte je Zeile lesen sich besser als echte Liste: Aufzählungszeichen oder Nummern bleiben ausgerichtet.',
  },
  'ana.noName': {
    en: 'A title says what the part is about. “Solution 2” alone makes the reader guess; “Solution 2: negotiate” tells at once.',
    fr: 'Un titre dit de quoi parle la partie. « Solution 2 » seul fait deviner le lecteur ; « Solution 2 : négocier » le dit tout de suite.',
    es: 'Un título dice de qué trata la parte. «Solución 2» solo obliga a adivinar; «Solución 2: negociar» lo dice enseguida.',
    pt: 'Um título diz do que trata a parte. “Solução 2” sozinho obriga a adivinhar; “Solução 2: negociar” diz logo.',
    de: 'Eine Überschrift sagt, worum es geht. „Lösung 2“ allein lässt raten; „Lösung 2: verhandeln“ sagt es sofort.',
  },
  'ana.gap': {
    en: 'A numbered series with a hole looks like a part was lost. Check whether a part is missing or the numbers must follow on.',
    fr: 'Une série numérotée avec un trou donne l’impression qu’une partie a été perdue. Vérifiez s’il manque une partie ou si les numéros doivent se suivre.',
    es: 'Una serie numerada con un hueco parece que perdió una parte. Compruebe si falta una parte o si los números deben seguirse.',
    pt: 'Uma série numerada com um buraco parece ter perdido uma parte. Verifique se falta uma parte ou se os números devem seguir-se.',
    de: 'Eine nummerierte Reihe mit Lücke wirkt, als fehle ein Teil. Prüfen Sie, ob ein Teil fehlt oder die Nummern fortlaufen sollen.',
  },
  'ana.leftover': {
    en: 'Notes from the assignment (“(1 page)”, “[to complete]”) are for you, not the reader; left in, they show the work was not read again.',
    fr: 'Les consignes de l’énoncé (« (1 page) », « [à compléter] ») sont pour vous, pas pour le lecteur ; laissées, elles montrent que le travail n’a pas été relu.',
    es: 'Las notas del enunciado («(1 página)», «[completar]») son para usted, no para el lector; si quedan, muestran que no se releyó.',
    pt: 'As notas do enunciado (“(1 página)”, “[completar]”) são para si, não para o leitor; se ficarem, mostram que não houve releitura.',
    de: 'Hinweise aus der Aufgabe („(1 Seite)“, „[ergänzen]“) sind für Sie, nicht für die Lesenden; stehen gelassen, zeigen sie fehlendes Korrekturlesen.',
  },
  'ana.fields': {
    en: 'Yellow fields are places the model left for your own words. Each one still yellow will print as is.',
    fr: 'Les champs jaunes sont les endroits que le modèle laisse pour vos mots. Chacun encore jaune s’imprimera tel quel.',
    es: 'Los campos amarillos son lugares que el modelo deja para sus palabras. Cada uno aún amarillo se imprimirá tal cual.',
    pt: 'Os campos amarelos são lugares que o modelo deixa para as suas palavras. Cada um ainda amarelo será impresso tal como está.',
    de: 'Gelbe Felder sind Stellen, die die Vorlage für Ihre Worte freilässt. Jedes noch gelbe Feld wird so gedruckt.',
  },
  'ana.s.fieldColor': {
    en: 'The yellow only shows what is left to fill; once filled, it would print as a highlight.',
    fr: 'Le jaune montre seulement ce qui reste à remplir ; une fois rempli, il s’imprimerait comme un surlignage.',
    es: 'El amarillo solo muestra lo que falta; una vez lleno, se imprimiría como resaltado.',
    pt: 'O amarelo só mostra o que falta; depois de preenchido, seria impresso como realce.',
    de: 'Das Gelb zeigt nur, was noch fehlt; ausgefüllt würde es als Markierung gedruckt.',
  },
  'ana.s.bodyBold': {
    en: 'Academic norms keep bold for titles; to stress a word in the text they use italics, sparingly (APA 7: §6.22).',
    fr: 'Les normes universitaires gardent le gras pour les titres ; pour mettre un mot en valeur dans le texte, elles utilisent l’italique, avec modération (APA 7 : §6.22).',
    es: 'Las normas académicas reservan la negrita a los títulos; para destacar una palabra usan la cursiva, con moderación (APA 7: §6.22).',
    pt: 'As normas académicas reservam o negrito aos títulos; para destacar uma palavra usam o itálico, com moderação (APA 7: §6.22).',
    de: 'Wissenschaftliche Normen setzen Fett nur für Überschriften; zur Betonung im Text dient sparsam Kursiv (APA 7: §6.22).',
  },
  'ana.noYear': CITE, 'ana.concept': CITE,
  'ana.citeComma': {
    en: 'In APA the author and the year are separated by a comma: (Maslow, 1943). Harvard and Chicago author-date write (Maslow 1943) (APA 7: §8.11).',
    fr: 'En APA, l’auteur et l’année sont séparés par une virgule : (Maslow, 1943). Harvard et Chicago auteur-date écrivent (Maslow 1943) (APA 7 : §8.11).',
    es: 'En APA el autor y el año van separados por coma: (Maslow, 1943). Harvard y Chicago autor-fecha escriben (Maslow 1943) (APA 7: §8.11).',
    pt: 'Na APA o autor e o ano são separados por vírgula: (Maslow, 1943). Harvard e Chicago autor-data escrevem (Maslow 1943) (APA 7: §8.11).',
    de: 'In APA trennt ein Komma Autor und Jahr: (Maslow, 1943). Harvard und Chicago Autor-Jahr schreiben (Maslow 1943) (APA 7: §8.11).',
  },
  'ana.refsMissing': MATCH, 'ana.refsNone': MATCH, 'ana.c.noRef': MATCH, 'ana.c.year': MATCH, 'ana.c.unused': MATCH,
  'ana.c.etAl': {
    en: 'APA 7 shortened the rule: with three authors or more, cite the first author and “et al.” every time, even the first (APA 7: §8.17, Table 8.1). The reference list still names them all, up to 20.',
    fr: 'L’APA 7 a simplifié la règle : dès trois auteurs, on cite le premier auteur suivi de « et al. » chaque fois, même la première (APA 7 : §8.17, tableau 8.1). La liste de références les nomme tous, jusqu’à 20.',
    es: 'APA 7 simplificó la regla: con tres autores o más se cita el primero y «et al.» siempre, incluso la primera vez (APA 7: §8.17, tabla 8.1). La lista de referencias los nombra a todos, hasta 20.',
    pt: 'A APA 7 simplificou a regra: com três autores ou mais cita-se o primeiro e “et al.” sempre, mesmo na primeira vez (APA 7: §8.17, tabela 8.1). A lista de referências nomeia-os todos, até 20.',
    de: 'APA 7 hat die Regel vereinfacht: Ab drei Autoren wird immer der erste mit „et al.“ zitiert, auch beim ersten Mal (APA 7: §8.17, Tabelle 8.1). Das Verzeichnis nennt alle, bis zu 20.',
  },
  'ana.c.order': {
    en: 'The references go from A to Z by the first author’s surname, letter by letter, “nothing comes before something” (Brown before Browning), so the reader finds a source at once (APA 7: §9.44–9.46).',
    fr: 'Les références vont de A à Z selon le nom du premier auteur, lettre par lettre, « rien passe avant quelque chose » (Brown avant Browning), pour que le lecteur trouve une source tout de suite (APA 7 : §9.44 à 9.46).',
    es: 'Las referencias van de la A a la Z por el apellido del primer autor, letra por letra, «nada va antes que algo» (Brown antes que Browning) (APA 7: §9.44–9.46).',
    pt: 'As referências vão de A a Z pelo apelido do primeiro autor, letra a letra, “nada vem antes de algo” (Brown antes de Browning) (APA 7: §9.44–9.46).',
    de: 'Die Einträge stehen von A bis Z nach dem Nachnamen des ersten Autors, Buchstabe für Buchstabe, „nichts vor etwas“ (Brown vor Browning) (APA 7: §9.44–9.46).',
  },
  'ana.frSpace': {
    en: 'French typography puts a non-breaking space before : ; ! ? and inside « », so the mark never starts a line alone (OQLF, Banque de dépannage linguistique; in Québec a thin space before ; ! ? is also correct).',
    fr: 'La typographie française met une espace insécable avant : ; ! ? et à l’intérieur des « », pour que le signe ne commence jamais seul une ligne (OQLF, Banque de dépannage linguistique ; au Québec, l’espace fine avant ; ! ? est aussi correcte).',
    es: 'La tipografía francesa pone un espacio de no separación antes de : ; ! ? y dentro de « », para que el signo nunca empiece una línea solo (OQLF, Banque de dépannage linguistique).',
    pt: 'A tipografia francesa põe um espaço inseparável antes de : ; ! ? e dentro de « », para o sinal nunca começar uma linha sozinho (OQLF, Banque de dépannage linguistique).',
    de: 'Die französische Typografie setzt ein geschütztes Leerzeichen vor : ; ! ? und innerhalb « », damit das Zeichen nie allein eine Zeile beginnt (OQLF, Banque de dépannage linguistique).',
  },
  'ana.double': {
    en: 'Two spaces after a full stop come from typewriters. With proportional fonts one space is the rule (APA 7: §6.1; Chicago 17: 6.7).',
    fr: 'Deux espaces après un point viennent de la machine à écrire. Avec les polices proportionnelles, une seule espace est la règle (APA 7 : §6.1 ; Chicago 17 : 6.7).',
    es: 'Dos espacios tras un punto vienen de la máquina de escribir. Con fuentes proporcionales, un solo espacio es la regla (APA 7: §6.1; Chicago 17: 6.7).',
    pt: 'Dois espaços depois de um ponto vêm da máquina de escrever. Com fontes proporcionais, um só espaço é a regra (APA 7: §6.1; Chicago 17: 6.7).',
    de: 'Zwei Leerzeichen nach dem Punkt stammen von der Schreibmaschine. Bei Proportionalschriften gilt ein Leerzeichen (APA 7: §6.1; Chicago 17: 6.7).',
  },
  'ana.after': {
    en: 'A punctuation mark is followed by a space; without it the two words stick together and spell checkers and screen readers misread them.',
    fr: 'Un signe de ponctuation est suivi d’une espace ; sans elle, les deux mots se collent et les correcteurs et lecteurs d’écran les lisent mal.',
    es: 'Un signo de puntuación va seguido de un espacio; sin él, las palabras se pegan y los correctores y lectores de pantalla las leen mal.',
    pt: 'Um sinal de pontuação é seguido de um espaço; sem ele, as palavras colam-se e os corretores e leitores de ecrã leem-nas mal.',
    de: 'Nach einem Satzzeichen folgt ein Leerzeichen; sonst kleben die Wörter zusammen und werden falsch gelesen.',
  },
  'ana.spell': SPELL, 'ana.repeat': SPELL, 'ana.ai': SPELL,
  'ana.capital': {
    en: 'Names of people, places and peoples’ countries take a capital letter (Mexico, Maslow); in French, so do the people (les Mexicains) but not the adjective (mexicain).',
    fr: 'Les noms de personnes, de lieux et de pays prennent la majuscule (Mexique, Maslow) ; les noms de peuples aussi (les Mexicains), mais pas l’adjectif (mexicain) (OQLF, BDL).',
    es: 'Los nombres de personas, lugares y países llevan mayúscula (México, Maslow).',
    pt: 'Os nomes de pessoas, lugares e países levam maiúscula (México, Maslow).',
    de: 'Namen von Personen, Orten und Ländern werden großgeschrieben (Mexiko, Maslow).',
  },
  'ana.agree': {
    en: 'In French a past participle used with “être” agrees with the subject: “les règles ont été imposées”, plural feminine like “les règles” (Grevisse, Le Bon Usage).',
    fr: 'Le participe passé employé avec « être » s’accorde avec le sujet : « les règles ont été imposées », féminin pluriel comme « les règles » (Grevisse, Le Bon Usage ; OQLF, BDL).',
    es: 'En francés, el participio usado con «être» concuerda con el sujeto: «les règles ont été imposées» (Grevisse, Le Bon Usage).',
    pt: 'Em francês, o particípio usado com “être” concorda com o sujeito: “les règles ont été imposées” (Grevisse, Le Bon Usage).',
    de: 'Im Französischen richtet sich das Partizip mit „être“ nach dem Subjekt: „les règles ont été imposées“ (Grevisse, Le Bon Usage).',
  },
  'ana.infinitive': {
    en: 'In French, after a preposition (à, de, pour, sans, par) the verb is in the infinitive: “pour négocier”, not “pour négocié”. Trick: replace it with “mordre”: “pour mordre” sounds right.',
    fr: 'Après une préposition (à, de, pour, sans, par), le verbe se met à l’infinitif : « pour négocier », pas « pour négocié ». Truc : remplacez par « mordre » : on dit « pour mordre », pas « pour mordu ».',
    es: 'En francés, tras una preposición (à, de, pour, sans) el verbo va en infinitivo: «pour négocier», no «pour négocié».',
    pt: 'Em francês, depois de uma preposição (à, de, pour, sans) o verbo fica no infinitivo: “pour négocier”, não “pour négocié”.',
    de: 'Im Französischen steht nach einer Präposition (à, de, pour, sans) der Infinitiv: „pour négocier“, nicht „pour négocié“.',
  },
};

/** The rule behind a remark, in the language of the app (English when the language has no text). */
export function whyOf(key: string, lang: LanguageCode | string): string | undefined {
  const w = W[key];
  if (!w) return undefined;
  return (w as Record<string, string>)[lang] ?? w.en;
}
export const WHY_KEYS = Object.keys(W);
