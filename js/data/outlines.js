// Shared module structure for languages and frameworks without their own outline.
// lvl = level (1-3), q = search keywords, rc = Rosetta Code task, it/en = [title, topics].
export const LANG_MODULES = [
  {
    id: "setup",
    lvl: 1,
    rc: "Hello_world/Text",
    q: "getting started install",
    it: [
      "Installazione e primo programma",
      [
        "Installare compilatore, interprete o runtime",
        "Configurare un editor (es. VS Code) con l'estensione del linguaggio",
        'Scrivere ed eseguire "Hello, world"',
        "Usare la REPL o il terminale",
      ],
    ],
    en: [
      "Setup and first program",
      [
        "Install the compiler, interpreter or runtime",
        "Set up an editor (e.g. VS Code) with the language extension",
        'Write and run "Hello, world"',
        "Use the REPL or the terminal",
      ],
    ],
  },
  {
    id: "vars",
    lvl: 1,
    rc: "Variables",
    q: "variables data types",
    it: [
      "Variabili e tipi",
      [
        "Dichiarare variabili e costanti",
        "Tipi primitivi: numeri, stringhe, booleani",
        "Conversioni tra tipi",
        "Formattare e stampare valori",
      ],
    ],
    en: [
      "Variables and types",
      [
        "Declare variables and constants",
        "Primitive types: numbers, strings, booleans",
        "Type conversions",
        "Format and print values",
      ],
    ],
  },
  {
    id: "control",
    lvl: 1,
    rc: "Loops/For",
    q: "control flow if loops",
    it: [
      "Controllo di flusso",
      ["if / else e operatori di confronto", "Cicli for e while", "break e continue", "switch o pattern matching"],
    ],
    en: [
      "Control flow",
      ["if / else and comparison operators", "for and while loops", "break and continue", "switch or pattern matching"],
    ],
  },
  {
    id: "functions",
    lvl: 1,
    rc: "Function_definition",
    q: "functions",
    it: [
      "Funzioni",
      [
        "Definire e chiamare funzioni",
        "Parametri, valori di default, valori di ritorno",
        "Ambito delle variabili (scope)",
        "Funzioni come valori e lambda",
      ],
    ],
    en: [
      "Functions",
      [
        "Define and call functions",
        "Parameters, defaults, return values",
        "Variable scope",
        "Functions as values and lambdas",
      ],
    ],
  },
  {
    id: "collections",
    lvl: 1,
    rc: "Associative_array/Creation",
    q: "arrays lists maps collections",
    it: [
      "Collezioni",
      ["Liste / array", "Mappe o dizionari (chiave → valore)", "Insiemi (set)", "Iterare, filtrare e trasformare"],
    ],
    en: [
      "Collections",
      ["Lists / arrays", "Maps or dictionaries (key → value)", "Sets", "Iterate, filter and transform"],
    ],
  },
  {
    id: "oop",
    lvl: 2,
    rc: "Classes",
    q: "classes objects",
    it: [
      "Classi e oggetti",
      [
        "Definire tipi propri (classi, struct)",
        "Costruttori e metodi",
        "Ereditarietà o composizione",
        "Interfacce / trait",
      ],
    ],
    en: [
      "Classes and objects",
      [
        "Define your own types (classes, structs)",
        "Constructors and methods",
        "Inheritance or composition",
        "Interfaces / traits",
      ],
    ],
  },
  {
    id: "errors",
    lvl: 2,
    rc: "Exceptions",
    q: "error handling exceptions",
    it: [
      "Gestione degli errori",
      [
        "Come il linguaggio segnala gli errori",
        "Catturare e gestire un errore",
        "Creare errori personalizzati",
        "Rilasciare risorse in modo sicuro",
      ],
    ],
    en: [
      "Error handling",
      [
        "How the language reports errors",
        "Catch and handle an error",
        "Create custom errors",
        "Release resources safely",
      ],
    ],
  },
  {
    id: "modules",
    lvl: 2,
    rc: null,
    q: "modules packages package manager",
    it: [
      "Moduli e pacchetti",
      [
        "Dividere il codice in più file",
        "Importare ed esportare",
        "Gestore di pacchetti e dipendenze",
        "Struttura di un progetto",
      ],
    ],
    en: [
      "Modules and packages",
      ["Split code across files", "Import and export", "Package manager and dependencies", "Project structure"],
    ],
  },
  {
    id: "io",
    lvl: 2,
    rc: "Read_a_file_line_by_line",
    q: "file io read write",
    it: [
      "File e I/O",
      [
        "Leggere e scrivere file di testo",
        "Percorsi e cartelle",
        "Leggere e scrivere JSON",
        "Input da tastiera e argomenti",
      ],
    ],
    en: [
      "Files and I/O",
      ["Read and write text files", "Paths and folders", "Read and write JSON", "Keyboard input and arguments"],
    ],
  },
  {
    id: "testing",
    lvl: 3,
    rc: null,
    q: "unit testing",
    it: [
      "Test",
      [
        "Framework di test più usato",
        "Scrivere un test unitario",
        "Testare i casi d'errore",
        "Eseguire i test dal terminale",
      ],
    ],
    en: [
      "Testing",
      ["The most used test framework", "Write a unit test", "Test error cases", "Run tests from the terminal"],
    ],
  },
  {
    id: "advanced",
    lvl: 3,
    rc: "Higher-order_functions",
    q: "concurrency async generics advanced",
    it: [
      "Argomenti avanzati",
      [
        "Concorrenza o programmazione asincrona",
        "Generics / tipi avanzati",
        "Programmazione funzionale",
        "Idiomi tipici del linguaggio",
      ],
    ],
    en: [
      "Advanced topics",
      [
        "Concurrency or async programming",
        "Generics / advanced types",
        "Functional programming",
        "Idiomatic patterns of the language",
      ],
    ],
  },
];
export const FW_MODULES = [
  {
    id: "setup",
    lvl: 1,
    q: "installation getting started",
    it: [
      "Installazione e primo progetto",
      [
        "Prerequisiti (linguaggio base, runtime)",
        "Creare un progetto con lo strumento ufficiale",
        "Avviare il server di sviluppo",
        "Struttura delle cartelle generate",
      ],
    ],
    en: [
      "Setup and first project",
      [
        "Prerequisites (base language, runtime)",
        "Create a project with the official tool",
        "Start the dev server",
        "Generated folder structure",
      ],
    ],
  },
  {
    id: "concepts",
    lvl: 1,
    q: "core concepts",
    it: [
      "Concetti fondamentali",
      [
        "L'idea alla base del framework",
        "Il ciclo di vita di una richiesta o di un componente",
        "Convenzioni da seguire",
        "Glossario dei termini",
      ],
    ],
    en: [
      "Core concepts",
      [
        "The core idea of the framework",
        "Lifecycle of a request or component",
        "Conventions to follow",
        "Glossary of terms",
      ],
    ],
  },
  {
    id: "views",
    lvl: 1,
    q: "components views templates",
    it: [
      "Componenti, viste e template",
      ["Creare una vista o un componente", "Passare dati (props, contesto)", "Template e rendering", "Stili"],
    ],
    en: [
      "Components, views and templates",
      ["Create a view or component", "Pass data (props, context)", "Templates and rendering", "Styling"],
    ],
  },
  {
    id: "routing",
    lvl: 2,
    q: "routing",
    it: [
      "Routing e navigazione",
      ["Definire le rotte", "Parametri nelle URL", "Navigazione e redirect", "Pagine di errore"],
    ],
    en: ["Routing and navigation", ["Define routes", "URL parameters", "Navigation and redirects", "Error pages"]],
  },
  {
    id: "data",
    lvl: 2,
    q: "data fetching database api",
    it: [
      "Dati, API e database",
      ["Recuperare dati da un'API", "Accesso al database / ORM", "Validazione", "Gestione dello stato"],
    ],
    en: [
      "Data, APIs and databases",
      ["Fetch data from an API", "Database access / ORM", "Validation", "State management"],
    ],
  },
  {
    id: "forms",
    lvl: 2,
    q: "forms authentication",
    it: ["Form e autenticazione", ["Gestire i form", "Login e sessioni", "Permessi", "Sicurezza di base"]],
    en: ["Forms and authentication", ["Handle forms", "Login and sessions", "Permissions", "Basic security"]],
  },
  {
    id: "testing",
    lvl: 3,
    q: "testing",
    it: [
      "Test",
      ["Strumenti di test consigliati", "Test di componenti o endpoint", "Mock dei dati", "Test end-to-end"],
    ],
    en: ["Testing", ["Recommended test tools", "Testing components or endpoints", "Mocking data", "End-to-end tests"]],
  },
  {
    id: "deploy",
    lvl: 3,
    q: "deployment production build",
    it: ["Build e pubblicazione", ["Build di produzione", "Variabili d'ambiente", "Dove pubblicare", "Prestazioni"]],
    en: ["Build and deployment", ["Production build", "Environment variables", "Where to deploy", "Performance"]],
  },
];

// File names shown in the explorer: [Italian, English]
export const FILES = {
  setup: ["installazione", "setup"],
  vars: ["variabili", "variables"],
  control: ["controllo_flusso", "control_flow"],
  functions: ["funzioni", "functions"],
  collections: ["collezioni", "collections"],
  oop: ["classi_oggetti", "classes"],
  errors: ["errori", "errors"],
  modules: ["moduli", "modules"],
  io: ["file_io", "file_io"],
  testing: ["test", "testing"],
  advanced: ["avanzato", "advanced"],
  concepts: ["concetti", "concepts"],
  views: ["componenti", "components"],
  routing: ["routing", "routing"],
  data: ["dati_api", "data_api"],
  forms: ["form_auth", "forms_auth"],
  deploy: ["deploy", "deploy"],
};
