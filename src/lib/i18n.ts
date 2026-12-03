export type Locale = "en" | "si" | "ta" | "es" | "fr";

export interface LocaleOption {
  code: Locale;
  label: string;
  shortLabel: string;
}

export const SUPPORTED_LOCALES: LocaleOption[] = [
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "si", label: "සිංහල", shortLabel: "සිං" },
  { code: "ta", label: "தமிழ்", shortLabel: "த" },
  { code: "es", label: "Español", shortLabel: "ES" },
  { code: "fr", label: "Français", shortLabel: "FR" },
];

export interface TranslationDictionary {
  nav: {
    discover: string;
    myRecipes: string;
    messages: string;
    aiKitchen: string;
    profile: string;
    myProfile: string;
    myRecipe: string;
    notifications: string;
    appearance: string;
    settings: string;
    signOut: string;
    lightMode: string;
    darkMode: string;
    profileMenu: string;
    loginToViewProfile: string;
    login: string;
    createRecipe: string;
    language: string;
    switchToLight: string;
    switchToDark: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    searchPlaceholder: string;
    exploreButton: string;
    aiHintPrefix: string;
    aiHintLink: string;
    curatedDishes: string;
    categories: string;
    homeCooks: string;
    growing: string;
    editorsTable: string;
    browseDishes: string;
  };
  sections: {
    browseByMood: string;
    exploreCategories: string;
    categoriesSubtitle: string;
    freshCommunity: string;
    featuredRecipes: string;
    viewAllRecipes: string;
    digitalCookbook: string;
    bannerTitle: string;
    bannerSubtitle: string;
    startCooking: string;
    exploreAiKitchen: string;
  };
  footer: {
    description: string;
    explore: string;
    kitchen: string;
    account: string;
    aiDiscovery: string;
    tagAssistant: string;
    register: string;
    copyright: string;
    craftedWith: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en: {
    nav: {
      discover: "Discover",
      myRecipes: "My Recipes",
      messages: "Messages",
      aiKitchen: "AI Kitchen",
      profile: "Profile",
      myProfile: "My Profile",
      myRecipe: "My Recipe",
      notifications: "Notification",
      appearance: "Appearance",
      settings: "Setting",
      signOut: "Log out",
      lightMode: "Light",
      darkMode: "Dark",
      profileMenu: "Account menu",
      loginToViewProfile: "Log in to open your profile",
      login: "Log in",
      createRecipe: "Create Recipe",
      language: "Language",
      switchToLight: "Switch to light theme",
      switchToDark: "Switch to dark theme",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    hero: {
      badge: "Community Recipe Journal",
      titleStart: "Every great meal starts with a",
      titleHighlight: "shared recipe.",
      subtitle:
        "Chef_Book is a welcoming kitchen table for home cooks and food creators. Discover tested dishes, save your favorites, and build your personal culinary notebook.",
      searchPlaceholder: "Search pasta, sourdough, 20-minute dinners...",
      exploreButton: "Explore Recipes",
      aiHintPrefix: "Or try natural-language discovery in the",
      aiHintLink: "AI Kitchen",
      curatedDishes: "Curated Dishes",
      categories: "Categories",
      homeCooks: "Home Cooks",
      growing: "Growing",
      editorsTable: "Editor's Table",
      browseDishes: "Browse Dishes",
    },
    sections: {
      browseByMood: "Browse by Mood",
      exploreCategories: "Explore Kitchen Categories",
      categoriesSubtitle:
        "From quick weeknight bowls to weekend sourdough projects, find inspiration tailored to your table.",
      freshCommunity: "Fresh from the Community",
      featuredRecipes: "Featured Recipes",
      viewAllRecipes: "View All Recipes",
      digitalCookbook: "Your Digital Cookbook",
      bannerTitle: "Ready to publish your signature dish?",
      bannerSubtitle:
        "Organize family favorites, document ingredient tweaks, and connect with fellow home cooks who love sharing what's simmering.",
      startCooking: "Start Cooking",
      exploreAiKitchen: "Explore AI Kitchen",
    },
    footer: {
      description:
        "A modern social recipe platform where home cooks and culinary creators share tested dishes, kitchen notes, and seasonal inspiration.",
      explore: "Explore",
      kitchen: "Kitchen",
      account: "Account",
      aiDiscovery: "AI Discovery",
      tagAssistant: "Tag Assistant",
      register: "Create Account",
      copyright: "Built as an undergraduate portfolio project.",
      craftedWith: "Crafted with Next.js, TypeScript, and Tailwind CSS.",
    },
  },
  si: {
    nav: {
      discover: "සොයන්න",
      myRecipes: "මගේ වට්ටෝරු",
      messages: "පණිවිඩ",
      aiKitchen: "AI මුළුතැන්ගෙය",
      profile: "ගිණුම",
      myProfile: "මගේ ගිණුම",
      myRecipe: "මගේ වට්ටෝරු",
      notifications: "දැනුම්දීම්",
      appearance: "පෙනුම",
      settings: "සැකසුම්",
      signOut: "පිටවන්න",
      lightMode: "ආලෝක",
      darkMode: "අඳුරු",
      profileMenu: "ගිණුම් මෙනුව",
      loginToViewProfile: "ගිණුම බැලීමට පිවිසෙන්න",
      login: "පිවිසෙන්න",
      createRecipe: "වට්ටෝරුවක් එක් කරන්න",
      language: "භාෂාව",
      switchToLight: "ආලෝක තේමාවට මාරු වන්න",
      switchToDark: "අඳුරු තේමාවට මාරු වන්න",
      openMenu: "මෙනුව විවෘත කරන්න",
      closeMenu: "මෙනුව වසන්න",
    },
    hero: {
      badge: "ප්‍රජා වට්ටෝරු සඟරාව",
      titleStart: "සෑම රසවත් ආහාරයක්ම ආරම්භ වන්නේ",
      titleHighlight: "බෙදාගත් වට්ටෝරුවකිනි.",
      subtitle:
        "Chef_Book යනු ගෙදර ඉවුම් පිහුම් කරන අයට සහ ආහාර නිර්මාණකරුවන්ට වෙන් වූ මුළුතැන්ගෙයි මේසයකි. පරීක්ෂා කළ රසවත් ආහාර සොයාගෙන ඔබේ ප්‍රියතමයන් සුරකින්න.",
      searchPlaceholder: "පැස්ටා, බත්, ඉක්මන් රාත්‍රී ආහාර සොයන්න...",
      exploreButton: "වට්ටෝරු බලන්න",
      aiHintPrefix: "නැතහොත් ස්වභාවික භාෂාවෙන් සෙවීමට",
      aiHintLink: "AI මුළුතැන්ගෙය",
      curatedDishes: "තෝරාගත් ආහාර",
      categories: "වර්ග",
      homeCooks: "සාමාජිකයින්",
      growing: "වර්ධනය වේ",
      editorsTable: "සංස්කාරක තේරීම",
      browseDishes: "ආහාර බලන්න",
    },
    sections: {
      browseByMood: "රසය අනුව සොයන්න",
      exploreCategories: "මුළුතැන්ගෙයි වර්ග ගවේෂණය කරන්න",
      categoriesSubtitle:
        "ඉක්මන් දෛනික ආහාර සිට සති අන්ත විශේෂ කෑම දක්වා ඔබේ මේසයට ගැළපෙන අදහස් සොයාගන්න.",
      freshCommunity: "ප්‍රජාවෙන් නැවුම් වට්ටෝරු",
      featuredRecipes: "විශේෂිත වට්ටෝරු",
      viewAllRecipes: "සියලුම වට්ටෝරු",
      digitalCookbook: "ඔබේ ඩිජිටල් ඉවුම් පොත",
      bannerTitle: "ඔබේ විශේෂ වට්ටෝරුව බෙදාගන්න සූදානම්ද?",
      bannerSubtitle:
        "පවුලේ ප්‍රියතම ආහාර සංවිධානය කර, අමුද්‍රව්‍ය සටහන් තබා, අනෙකුත් ඉවුම් පිහුම් ලෝලීන් සමඟ සම්බන්ධ වන්න.",
      startCooking: "ආරම්භ කරන්න",
      exploreAiKitchen: "AI මුළුතැන්ගෙය බලන්න",
    },
    footer: {
      description:
        "ගෙදර ඉවුම් පිහුම් කරන අයට රසවත් වට්ටෝරු සහ මුළුතැන්ගෙයි සටහන් බෙදාගත හැකි නවීන සමාජ වේදිකාවකි.",
      explore: "ගවේෂණය",
      kitchen: "මුළුතැන්ගෙය",
      account: "ගිණුම",
      aiDiscovery: "AI සෙවුම",
      tagAssistant: "ටැග් සහායක",
      register: "ගිණුමක් සාදන්න",
      copyright: "උපාධි අපේක්ෂක ව්‍යාපෘතියක් ලෙස නිර්මාණය කරන ලදී.",
      craftedWith: "Next.js, TypeScript සහ Tailwind CSS වලින් නිමවා ඇත.",
    },
  },
  ta: {
    nav: {
      discover: "கண்டறிக",
      myRecipes: "என் சமையல்",
      messages: "செய்திகள்",
      aiKitchen: "AI சமையலறை",
      profile: "சுயவிவரம்",
      myProfile: "என் சுயவிவரம்",
      myRecipe: "என் சமையல்",
      notifications: "அறிவிப்புகள்",
      appearance: "தோற்றம்",
      settings: "அமைப்புகள்",
      signOut: "வெளியேறு",
      lightMode: "வெளிச்சம்",
      darkMode: "இருள்",
      profileMenu: "கணக்கு மெனு",
      loginToViewProfile: "சுயவிவரத்தைத் திறக்க உள்நுழையவும்",
      login: "உள்நுழை",
      createRecipe: "செய்முறை சேர்",
      language: "மொழி",
      switchToLight: "வெளிச்ச தீமுக்கு மாற்று",
      switchToDark: "இருள் தீமுக்கு மாற்று",
      openMenu: "மெனுவை திற",
      closeMenu: "மெனுவை மூடு",
    },
    hero: {
      badge: "சமூக சமையல் இதழ்",
      titleStart: "ஒவ்வொரு சிறந்த உணவும் தொடங்குவது",
      titleHighlight: "பகிரப்பட்ட செய்முறையில்தான்.",
      subtitle:
        "Chef_Book வீட்டு சமையல்காரர்கள் மற்றும் உணவுப் பிரியர்களுக்கான அன்பான சமையல் மேடை. சுவையான உணவுகளைக் கண்டறிந்து உங்கள் விருப்பங்களைச் சேமிக்கவும்.",
      searchPlaceholder: "பாஸ்தா, சமையல், 20 நிமிட உணவுகள்...",
      exploreButton: "செய்முறைகளை பார்",
      aiHintPrefix: "அல்லது இயல்பான மொழியில் தேட",
      aiHintLink: "AI சமையலறை",
      curatedDishes: "சிறப்பு உணவுகள்",
      categories: "வகைகள்",
      homeCooks: "சமையலர்கள்",
      growing: "வளர்கிறது",
      editorsTable: "ஆசிரியர் தேர்வு",
      browseDishes: "உணவுகளை பார்",
    },
    sections: {
      browseByMood: "விருப்பப்படி தேடு",
      exploreCategories: "சமையல் வகைகளை ஆராய்க",
      categoriesSubtitle:
        "வேகமான வார உணவுகள் முதல் வார இறுதி சிறப்பு சமையல் வரை உங்களுக்கான உணவைக் கண்டறியுங்கள்.",
      freshCommunity: "சமூகத்தின் புதியவை",
      featuredRecipes: "சிறப்பு செய்முறைகள்",
      viewAllRecipes: "அனைத்தையும் பார்",
      digitalCookbook: "உங்கள் டிஜிட்டல் சமையல் புத்தகம்",
      bannerTitle: "உங்கள் சிறப்பு உணவைப் பகிரத் தயாரா?",
      bannerSubtitle:
        "குடும்ப செய்முறைகளைச் சேமித்து, மற்ற சமையல் ஆர்வலர்களுடன் இணைந்து சுவையான குறிப்புகளைப் பகிருங்கள்.",
      startCooking: "சமைக்கத் தொடங்கு",
      exploreAiKitchen: "AI சமையலறை",
    },
    footer: {
      description:
        "வீட்டு சமையல்காரர்கள் சோதிக்கப்பட்ட உணவுகளையும் சமையல் குறிப்புகளையும் பகிரும் நவீன சமூக மேடை.",
      explore: "ஆராய்க",
      kitchen: "சமையலறை",
      account: "கணக்கு",
      aiDiscovery: "AI தேடல்",
      tagAssistant: "டேக் உதவியாளர்",
      register: "கணக்கு உருவாக்கு",
      copyright: "பட்டப்படிப்பு திட்டமாக உருவாக்கப்பட்டது.",
      craftedWith: "Next.js, TypeScript மற்றும் Tailwind CSS உடன் உருவாக்கப்பட்டது.",
    },
  },
  es: {
    nav: {
      discover: "Descubrir",
      myRecipes: "Mis Recetas",
      messages: "Mensajes",
      aiKitchen: "Cocina IA",
      profile: "Perfil",
      myProfile: "Mi Perfil",
      myRecipe: "Mis Recetas",
      notifications: "Notificaciones",
      appearance: "Apariencia",
      settings: "Configuración",
      signOut: "Cerrar sesión",
      lightMode: "Claro",
      darkMode: "Oscuro",
      profileMenu: "Menú de cuenta",
      loginToViewProfile: "Inicia sesión para abrir tu perfil",
      login: "Iniciar sesión",
      createRecipe: "Crear Receta",
      language: "Idioma",
      switchToLight: "Cambiar a tema claro",
      switchToDark: "Cambiar a tema oscuro",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
    },
    hero: {
      badge: "Revista Culinaria Comunitaria",
      titleStart: "Cada gran comida comienza con una",
      titleHighlight: "receta compartida.",
      subtitle:
        "Chef_Book es una mesa acogedora para cocineros caseros y creadores. Descubre platos probados, guarda tus favoritos y crea tu recetario personal.",
      searchPlaceholder: "Buscar pasta, masa madre, cenas rápidas...",
      exploreButton: "Explorar Recetas",
      aiHintPrefix: "O prueba la búsqueda natural en la",
      aiHintLink: "Cocina IA",
      curatedDishes: "Platos",
      categories: "Categorías",
      homeCooks: "Cocineros",
      growing: "Creciendo",
      editorsTable: "Selección del Editor",
      browseDishes: "Ver Platos",
    },
    sections: {
      browseByMood: "Explorar por Estilo",
      exploreCategories: "Categorías de Cocina",
      categoriesSubtitle:
        "Desde cenas rápidas entre semana hasta horneado artesanal, encuentra inspiración para tu mesa.",
      freshCommunity: "Recién salido de la comunidad",
      featuredRecipes: "Recetas Destacadas",
      viewAllRecipes: "Ver Todas",
      digitalCookbook: "Tu Recetario Digital",
      bannerTitle: "¿Listo para publicar tu plato estrella?",
      bannerSubtitle:
        "Organiza favoritos familiares, anota ajustes de ingredientes y conecta con otros amantes de la cocina.",
      startCooking: "Empezar",
      exploreAiKitchen: "Explorar Cocina IA",
    },
    footer: {
      description:
        "Una plataforma social moderna donde cocineros caseros comparten platos probados, notas de cocina e inspiración de temporada.",
      explore: "Explorar",
      kitchen: "Cocina",
      account: "Cuenta",
      aiDiscovery: "Búsqueda IA",
      tagAssistant: "Asistente de Etiquetas",
      register: "Crear Cuenta",
      copyright: "Proyecto universitario de portafolio.",
      craftedWith: "Desarrollado con Next.js, TypeScript y Tailwind CSS.",
    },
  },
  fr: {
    nav: {
      discover: "Découvrir",
      myRecipes: "Mes Recettes",
      messages: "Messages",
      aiKitchen: "Cuisine IA",
      profile: "Profil",
      myProfile: "Mon Profil",
      myRecipe: "Mes Recettes",
      notifications: "Notifications",
      appearance: "Apparence",
      settings: "Paramètres",
      signOut: "Déconnexion",
      lightMode: "Clair",
      darkMode: "Sombre",
      profileMenu: "Menu du compte",
      loginToViewProfile: "Connectez-vous pour ouvrir votre profil",
      login: "Connexion",
      createRecipe: "Créer Recette",
      language: "Langue",
      switchToLight: "Passer au thème clair",
      switchToDark: "Passer au thème sombre",
      openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
    },
    hero: {
      badge: "Journal Culinaire Communautaire",
      titleStart: "Chaque bon repas commence par une",
      titleHighlight: "recette partagée.",
      subtitle:
        "Chef_Book est une table chaleureuse pour les cuisiniers amateurs et créateurs. Découvrez des plats testés, enregistrez vos favoris et tenez votre carnet culinaire.",
      searchPlaceholder: "Rechercher pâtes, levain, dîners rapides...",
      exploreButton: "Explorer les Recettes",
      aiHintPrefix: "Ou essayez la recherche naturelle dans la",
      aiHintLink: "Cuisine IA",
      curatedDishes: "Plats",
      categories: "Catégories",
      homeCooks: "Cuisiniers",
      growing: "En hausse",
      editorsTable: "Choix de l'Éditeur",
      browseDishes: "Voir les Plats",
    },
    sections: {
      browseByMood: "Selon vos Envies",
      exploreCategories: "Explorer les Catégories",
      categoriesSubtitle:
        "Des dîners rapides en semaine aux projets boulangers du week-end, trouvez l'inspiration pour votre table.",
      freshCommunity: "Nouveautés de la communauté",
      featuredRecipes: "Recettes en Vedette",
      viewAllRecipes: "Voir Tout",
      digitalCookbook: "Votre Carnet Numérique",
      bannerTitle: "Prêt à publier votre plat signature ?",
      bannerSubtitle:
        "Organisez vos classiques familiaux, notez vos astuces et échangez avec d'autres passionnés de cuisine.",
      startCooking: "Commencer",
      exploreAiKitchen: "Explorer Cuisine IA",
    },
    footer: {
      description:
        "Une plateforme sociale moderne où les cuisiniers partagent recettes testées, astuces de cuisine et inspiration de saison.",
      explore: "Explorer",
      kitchen: "Cuisine",
      account: "Compte",
      aiDiscovery: "Découverte IA",
      tagAssistant: "Assistant Tags",
      register: "Créer un Compte",
      copyright: "Projet universitaire de portfolio.",
      craftedWith: "Conçu avec Next.js, TypeScript et Tailwind CSS.",
    },
  },
};

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return SUPPORTED_LOCALES.some((item) => item.code === value);
}
