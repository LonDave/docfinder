# DocFinder

Scrivi il nome di un linguaggio di programmazione o di un framework e ottieni la sua documentazione già organizzata in un percorso di studio: spiegazioni, esempi di codice, esercizi con soluzione e link alle pagine giuste della documentazione ufficiale.

_Type the name of a programming language or framework and get its documentation organized into a learning path: explanations, code examples, exercises with solutions and links to the right pages of the official docs. The interface is available in English too._

## Cosa fa

- **Riconosce quello che scrivi**, anche abbreviato o con un errore di battitura: `js`, `golang`, `postgres`, `pithon`.
- **Ti chiede come vuoi studiare**: obiettivo (studiare, vedere esempi, esercitarti, consultare), livello, versione e un linguaggio che conosci già.
- **Costruisce un percorso a moduli**, mostrato come i file di un editor di codice. Ogni modulo contiene:
  - una spiegazione breve;
  - l'errore più comune da evitare;
  - un esempio commentato, affiancato allo stesso codice nel linguaggio che conosci già;
  - esercizi graduati con la soluzione nascosta;
  - i link alle sezioni precise della documentazione ufficiale.
- **Per Node.js, Express, React Native e TypeORM puoi scegliere JavaScript o TypeScript**: lo stesso percorso, capitolo per capitolo, con il codice che cambia davvero (tipi delle API, dati esterni validati, errori del compilatore). I progressi restano salvati quando cambi variante.
- **Avvisa sulle versioni** quando un argomento richiede una versione più recente di quella che hai scelto.
- **Tiene traccia dei progressi**, dei preferiti e delle ricerche recenti.

### Percorsi completi

Python, JavaScript, TypeScript, Java, SQL, PostgreSQL, MySQL, HTML, CSS, Node.js, Express, React, Angular, React Native, TypeORM.

Sono tutti manuali completi a capitoli (da 11 a 15 ciascuno), in italiano e in inglese: teoria con esempi, esercizi con soluzione, un progetto finale, un capitolo sugli errori comuni con i messaggi reali e un cheatsheet. Gli esempi di codice sono stati eseguiti per verificarli:

- TypeScript con `tsc` in modalità strict;
- JavaScript, Node.js ed Express con Node; le varianti TypeScript di Node.js ed Express anche con `tsc` 7 in modalità strict (le righe che devono fallire producono davvero l'errore indicato);
- Python con l'interprete;
- SQL con SQLite, PostgreSQL con PostgreSQL 19, MySQL con MySQL 8.4 e 9.7;
- React con TypeScript strict, rendering con `react-dom` e test di interazione con Vitest e Testing Library;
- Angular con il compilatore di Angular 22 (`strictTemplates` attivo), rendering con `TestBed` e test di interazione con Vitest;
- HTML e CSS con il validatore W3C (Nu Html Checker) e con il rendering di ogni esempio in un browser vero, controllando gli stili calcolati;
- React Native (varianti JavaScript e TypeScript) in un vero progetto Expo SDK 58: ogni componente renderizzato con `jest-expo` e React Native Testing Library 14, test di interazione e di navigazione con Expo Router; la variante TypeScript anche con `tsc` 6 in modalità strict (le righe che devono fallire producono davvero l'errore indicato);
- TypeORM 1.1 (varianti JavaScript con `EntitySchema` e TypeScript con i decoratori) su un vero database SQLite: ogni esempio eseguito, le migrazioni generate ed eseguite con la CLI, la variante TypeScript compilata con `tsc` 7 in modalità strict (le righe che devono fallire producono davvero l'errore indicato).

I progetti finali di React, Angular, React Native e TypeORM (un'API Express per una biblioteca) sono stati costruiti come applicazioni vere, in entrambe le lingue: la build (per React Native il bundle Android con `expo export`) non dà errori e i loro test passano; i progetti HTML e CSS sono siti di più pagine validi al W3C. Fanno eccezione gli esempi Java, che non sono stati compilati e sono stati controllati a mano. Il README di ogni percorso spiega nel dettaglio come è stato verificato.

### Percorsi guidati

Per circa settanta altri linguaggi e framework, tra cui C, C++, C#, Go, Rust, PHP, Kotlin, Swift, Django, Vue e Spring Boot, ogni modulo elenca cosa imparare e porta alla parte giusta delle risorse gratuite: documentazione ufficiale, Learn X in Y minutes, Exercism, Rosetta Code, roadmap.sh e DevDocs.

Se un nome non è nel catalogo, DocFinder lo cerca su Wikipedia per capire se è un linguaggio o un framework.

## Come si usa

1. Scrivi un nome nella barra di ricerca e premi Invio.
2. Scegli obiettivo, livello, versione ed eventualmente un linguaggio che conosci già.
3. Segui i moduli dalla barra **Esplora** a sinistra e segna come completati quelli che hai finito. La barra raggruppa il catalogo in Linguaggi, Runtime, Framework e Librerie; si apre e si chiude con il pulsante ☰, anche sul telefono.

Il pulsante ⚙ in alto a destra cambia lingua (italiano o inglese), tema (automatico, chiaro o scuro) e dimensione del testo. Il tasto `/` riporta alla ricerca da qualsiasi punto.

La pagina `chiedi_a_claude.md` di ogni percorso prepara una richiesta già scritta da aprire su claude.ai, per chi vuole approfondire con un assistente AI. È facoltativa.

## Privacy

- Non serve nessun account e non c'è nessun tracciamento.
- Progressi, preferiti, cronologia e impostazioni restano salvati solo nel tuo browser.
- La pagina scarica i caratteri da Google Fonts e la libreria che colora il codice da cdnjs.
- Quando un nome non è nel catalogo, il testo cercato viene inviato a Wikipedia.
- I link portano a siti esterni, che hanno le proprie regole sulla privacy.

## Come è stato realizzato

DocFinder è stato progettato e sviluppato con un **agente AI**, Claude Code di Anthropic, sotto la guida e la revisione dell'autore del repository. Anche i contenuti dei percorsi (spiegazioni, esempi ed esercizi) sono stati scritti con l'aiuto dell'AI. Possono contenere imprecisioni: in caso di dubbio fa fede la documentazione ufficiale collegata in ogni modulo.

È scritto in HTML, CSS e JavaScript (moduli ES), senza framework e senza dipendenze, con [highlight.js](https://highlightjs.org/) per colorare il codice. Funziona anche offline dopo la prima apertura.

## Struttura

| Percorso               | Contenuto                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `index.html`           | La pagina                                                                            |
| `css/`                 | Stili divisi per area: colori e temi, layout da editor, componenti, moduli, pagine   |
| `js/main.js`           | Punto di ingresso: collega gli eventi alle azioni                                    |
| `js/core/`             | Stato, preferenze, navigazione, percorso di studio, dati salvati nel browser         |
| `js/views/`            | Le schermate: home, configurazione, modulo, panoramica, barra laterale, impostazioni |
| `js/data/`             | Catalogo dei linguaggi, struttura dei moduli, testi dell'interfaccia in IT/EN        |
| `js/lib/`              | Funzioni di supporto: ricerca con tolleranza agli errori, versioni, Wikipedia        |
| `content/`             | I contenuti dei percorsi completi, un file JSON per linguaggio                       |
| `sw.js`                | Service worker per l'uso offline                                                     |
| `manifest.webmanifest` | Nome e icone dell'app                                                                |

## Licenza

Il codice è distribuito con licenza [MIT](LICENSE). I nomi dei linguaggi, dei framework e delle risorse citate appartengono ai rispettivi proprietari.
