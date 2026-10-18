export const fr = {
  app: {
    name: "Contopia",
  },
  home: {
    title: "Mes chasses au trésor",
    empty: "Aucune chasse pour l'instant. Crée la première !",
    newHunt: "Nouvelle chasse",
    importHunt: "Importer une chasse",
    settings: "Réglages",
    untitled: "Chasse sans titre",
    open: "Ouvrir",
    export: "Exporter",
    stepCount: (count: number) => `${count} étape${count > 1 ? "s" : ""}`,
    status: { draft: "Brouillon", ready: "Prête à jouer" },
    updatedOn: (date: string) => `modifiée le ${date}`,
    loadError: "Impossible de lire la liste des chasses.",
    createError: "Impossible de créer la chasse.",
    importError: "Ce fichier n’est pas une chasse Contopia valide.",
    importFutureVersion: "Cette chasse vient d’une version plus récente de l’application.",
    exportError: "L’export a échoué.",
    imported: "Chasse importée.",
  },
  ageBand: {
    age4to6: "4-6 ans",
    age7to9: "7-9 ans",
    age10plus: "10 ans et +",
  },
  hunt: {
    setup: "Univers",
    map: "Maison",
    story: "Histoire",
    print: "Kit à imprimer",
    play: "Jouer",
    loading: "Ouverture de la chasse…",
    notFound: "Cette chasse n’existe plus sur cet appareil.",
    unreadable: "Cette chasse est illisible. Elle est conservée telle quelle sur l’appareil.",
    futureVersion:
      "Cette chasse vient d’une version plus récente de l’application. Mets-la à jour.",
  },
  settings: {
    title: "Réglages",
    aiProvider: "Fournisseur d’IA",
  },
  placeholder: {
    comingSoon: "Écran en construction.",
  },
  notFound: {
    title: "Page introuvable",
    backHome: "Revenir à l'accueil",
  },
  dev: {
    streamingTitle: "Test du streaming",
    apiKeyLabel: "Clé API Gemini (non enregistrée)",
    modelLabel: "Modèle",
    promptLabel: "Consigne",
    defaultPrompt:
      "Écris en trois phrases le début d’une chasse au trésor sur le thème des pirates.",
    start: "Lancer",
    stop: "Arrêter",
    chunks: (count: number) =>
      `${count} morceau${count > 1 ? "x" : ""} reçu${count > 1 ? "s" : ""}`,
    error: (message: string) => `Erreur : ${message}`,
  },
} as const;
