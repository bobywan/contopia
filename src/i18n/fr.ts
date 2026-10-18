export const fr = {
  app: {
    name: "Contopia",
  },
  home: {
    title: "Mes chasses au trésor",
    empty: "Aucune chasse pour l'instant. Crée la première !",
    newHunt: "Nouvelle chasse",
    settings: "Réglages",
  },
  hunt: {
    setup: "Univers",
    map: "Maison",
    story: "Histoire",
    print: "Kit à imprimer",
    play: "Jouer",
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
