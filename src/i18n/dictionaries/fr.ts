const fr = {
  meta: {
    title: "Level UP 2BAC",
    description:
      "Cours, vidéos interactives et suivi de progression pour réussir la 2ème année du baccalauréat.",
  },
  nav: {
    home: "Accueil",
    login: "Se connecter",
    signup: "Créer un compte",
    dashboard: "Mon espace",
    admin: "Administration",
    logout: "Se déconnecter",
    language: "Langue",
  },
  home: {
    eyebrow: "2ème année Bac · Maroc",
    title: "Monte de niveau, leçon après leçon.",
    lead: "Des cours clairs, des vidéos où tu réponds aux questions au bon moment, et un tableau de bord qui montre exactement où tu en es.",
    ctaPrimary: "Commencer gratuitement",
    ctaSecondary: "J’ai déjà un compte",
    featuresTitle: "Pensé pour la préparation au Bac",
    features: [
      {
        title: "Vidéos interactives",
        body: "La vidéo s’arrête, une question apparaît : tu réponds, puis tu continues. Chaque réponse est enregistrée.",
      },
      {
        title: "Matières, unités, leçons",
        body: "Tout est rangé dans l’ordre du programme, avec les supports à télécharger et les exercices.",
      },
      {
        title: "Ta progression, en clair",
        body: "Leçons terminées, temps de visionnage, scores aux quiz : tu sais où tu en es et ce qu’il reste à faire.",
      },
    ],
    teacherTitle: "Ton professeur",
    teacherBody:
      "Teacher Soufiane accompagne les élèves de 2BAC avec des cours structurés et des méthodes concrètes pour l’examen.",
  },
  auth: {
    loginTitle: "Bon retour !",
    loginLead: "Connecte-toi pour retrouver tes cours.",
    signupTitle: "Crée ton compte",
    signupLead: "Quelques secondes suffisent pour commencer.",
    fullName: "Nom complet",
    email: "Adresse e-mail",
    password: "Mot de passe",
    passwordHint: "Au moins 8 caractères.",
    newPassword: "Nouveau mot de passe",
    submitLogin: "Se connecter",
    submitSignup: "Créer mon compte",
    submitForgot: "Envoyer le lien",
    submitReset: "Enregistrer le mot de passe",
    noAccount: "Pas encore de compte ?",
    haveAccount: "Déjà inscrit ?",
    forgot: "Mot de passe oublié ?",
    forgotTitle: "Mot de passe oublié",
    forgotLead: "Indique ton e-mail : nous t’enverrons un lien pour en choisir un nouveau.",
    forgotSent: "Si un compte existe pour cette adresse, un e-mail vient d’être envoyé.",
    resetTitle: "Choisis un nouveau mot de passe",
    resetDone: "Mot de passe mis à jour.",
    checkEmail:
      "Compte créé ! Ouvre l’e-mail de confirmation que nous venons d’envoyer, puis connecte-toi.",
    backToLogin: "Retour à la connexion",
    pending: "Un instant…",
    errors: {
      invalidCredentials: "E-mail ou mot de passe incorrect.",
      emailNotConfirmed: "Confirme d’abord ton adresse e-mail (vérifie ta boîte de réception).",
      userExists: "Un compte existe déjà avec cet e-mail.",
      weakPassword: "Le mot de passe doit contenir au moins 8 caractères.",
      missingFields: "Merci de remplir tous les champs.",
      invalidEmail: "Adresse e-mail invalide.",
      rateLimited: "Trop de tentatives. Réessaie dans quelques minutes.",
      notConfigured:
        "La connexion n’est pas encore configurée sur ce site (Supabase manquant).",
      generic: "Une erreur est survenue. Réessaie.",
    },
  },
  dashboard: {
    hello: "Bonjour",
    lead: "Voici ton espace d’apprentissage.",
    coursesTitle: "Mes cours",
    coursesEmpty: "Tes cours apparaîtront ici dès qu’ils seront publiés.",
    progressTitle: "Ma progression",
    progressEmpty: "Ta progression s’affichera ici après ta première leçon.",
    profileTitle: "Mon profil",
    role: { student: "Élève", admin: "Administrateur" },
  },
  admin: {
    title: "Administration",
    lead: "Gère les comptes élèves. La gestion des cours arrive à l’étape suivante.",
    studentsTitle: "Comptes",
    total: "comptes au total",
    name: "Nom",
    email: "E-mail",
    role: "Rôle",
    joined: "Inscrit le",
    noName: "Sans nom",
    empty: "Aucun compte pour le moment.",
  },
  footer: {
    rights: "Tous droits réservés.",
  },
};

export default fr;
export type Dictionary = typeof fr;
