export interface PhotoItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  subtitle: string;
  category: "groupe" | "portrait";
  badge: string;
  objectPosition: string;
}

export const GALLERY_PHOTOS: PhotoItem[] = [
  {
    id: "portrait-01",
    src: "/photos/aminatou-portrait-01.jpg",
    alt: "Portrait d'Aminatou Cheou en tenue rouge satinée",
    caption: "Ton élégance",
    subtitle: "Une présence gracieuse et naturellement rayonnante",
    category: "portrait",
    badge: "01",
    objectPosition: "50% 14%",
  },
  {
    id: "groupe-01",
    src: "/photos/souvenir-groupe-01.jpg",
    alt: "Souvenir de groupe lors d'une belle célébration entre amis",
    caption: "Des moments partagés",
    subtitle: "Un bel instant entourés de sourires et de complicité",
    category: "groupe",
    badge: "02",
    objectPosition: "50% 18%",
  },
  {
    id: "portrait-02",
    src: "/photos/aminatou-portrait-02.jpg",
    alt: "Portrait souriant d'Aminatou Cheou",
    caption: "Ton sourire précieux",
    subtitle: "La lumière et la joie que tu apportes autour de toi",
    category: "portrait",
    badge: "03",
    objectPosition: "50% 14%",
  },
  {
    id: "groupe-03",
    src: "/photos/souvenir-groupe-03.jpg",
    alt: "Souvenir complice entre BESTO et BESTA",
    caption: "BESTO & BESTA",
    subtitle: "Une complicité vraie et des instants inoubliables",
    category: "groupe",
    badge: "04",
    objectPosition: "50% 16%",
  },
  {
    id: "portrait-03",
    src: "/photos/aminatou-portrait-03.jpg",
    alt: "Portrait rapproché d'Aminatou Cheou",
    caption: "Une personne lumineuse",
    subtitle: "Authentique, bienveillante et tout simplement inoubliable",
    category: "portrait",
    badge: "05",
    objectPosition: "50% 14%",
  },
  {
    id: "portrait-04",
    src: "/photos/aminatou-portrait-04.jpg",
    alt: "Portrait doux d'Aminatou Cheou en voile sombre",
    caption: "Douceur & charme",
    subtitle: "Un regard apaisant et plein de sérénité",
    category: "portrait",
    badge: "06",
    objectPosition: "50% 20%",
  },
  {
    id: "groupe-02",
    src: "/photos/souvenir-groupe-02.jpg",
    alt: "Deuxième souvenir de groupe rempli de bonne humeur",
    caption: "Des souvenirs qui restent",
    subtitle: "Ces moments simples qui deviennent de vrais trésors",
    category: "groupe",
    badge: "07",
    objectPosition: "50% 18%",
  },
  {
    id: "portrait-05",
    src: "/photos/aminatou-portrait-05.jpg",
    alt: "Portrait d'Aminatou Cheou avec henné à la main",
    caption: "Grâce naturelle",
    subtitle: "Chaque détail reflète ta beauté et ta gentillesse",
    category: "portrait",
    badge: "08",
    objectPosition: "50% 20%",
  },
  {
    id: "portrait-06",
    src: "/photos/aminatou-portrait-06.jpg",
    alt: "Portrait d'Aminatou Cheou avec lunettes et dentelle rose",
    caption: "Éclat rose & style",
    subtitle: "Toujours élégante, pétillante et inspirante",
    category: "portrait",
    badge: "09",
    objectPosition: "50% 18%",
  },
  {
    id: "portrait-07",
    src: "/photos/aminatou-portrait-07.jpg",
    alt: "Portrait d'Aminatou Cheou lors d'une sortie en voiture",
    caption: "Instant spontané",
    subtitle: "Même sur la route, ton énergie illumine la journée",
    category: "portrait",
    badge: "10",
    objectPosition: "50% 18%",
  },
  {
    id: "portrait-08",
    src: "/photos/aminatou-portrait-08.jpg",
    alt: "Portrait de soirée d'Aminatou Cheou en tenue de fête",
    caption: "Reine de la soirée",
    subtitle: "Prête à briller pour tes 23 ans et toute l'année 2027",
    category: "portrait",
    badge: "11",
    objectPosition: "50% 12%",
  },
];

export const PORTRAIT_ONLY_PHOTOS: PhotoItem[] = GALLERY_PHOTOS.filter(
  (p) => p.category === "portrait"
);

export const FRIENDSHIP_LETTER_LINES = [
  "À ma chère BESTA ❤️",
  "Aminatou Cheou,",
  "En ce jour spécial, je te souhaite un merveilleux anniversaire.",
  "Que cette nouvelle année de ta vie soit remplie de bonheur, de réussite, de santé et de belles opportunités.",
  "Merci pour les beaux souvenirs, les sourires et cette belle amitié.",
  "Reste cette personne formidable que tu es. Que Dieu illumine chacun de tes pas et réalise tes plus beaux rêves.",
  "Joyeux anniversaire, BESTA !",
  "Avec beaucoup d'estime et d'affection,",
  "Ton BESTO ❤️",
] as const;

export const SONG_CONFIG = {
  title: "Joyeux anniversaire | chanson original - version officielle",
  youtubeId: "Aq4FhB2SSws",
  referenceUrl: "http://sharevideo1.com/v/QXE0RmhCMlNTd3M=?t=ytb&f=co",
  youtubeUrl: "https://www.youtube.com/watch?v=Aq4FhB2SSws",
  localAudioPath: "/birthday-music.mp3",
  localVoicePath: "/voice-letter.mp3",
} as const;

export const NAV_ITEMS = [
  { href: "#accueil", label: "Accueil" },
  { href: "#souvenirs", label: "Nos souvenirs" },
  { href: "#anniversaire", label: "Joyeux anniversaire" },
  { href: "#gateau", label: "Fais un vœu" },
  { href: "#lettre", label: "Lettre spéciale" },
  { href: "#amitie", label: "BESTO & BESTA" },
  { href: "#final", label: "Message final" },
] as const;

export const BESTA_COMPLIMENTS = [
  "Un sourire capable d'illuminer toute une journée ✨",
  "Une élégance naturelle et un cœur en or 💖",
  "Une amie fidèle sur qui l'on peut toujours compter 🌟",
  "Une joie de vivre contagieuse à chaque instant 🌸",
  "Une personne rare qui rend chaque souvenir inoubliable 🦋",
] as const;

export const FRIENDSHIP_PILLARS = [
  {
    icon: "🦋",
    title: "Complicité sincère",
    text: "Des échanges vrais, des regards complices et cette facilité naturelle de se comprendre.",
  },
  {
    icon: "📸",
    title: "Souvenirs précieux",
    text: "Chaque moment passé ensemble devient une histoire qu'on aime se rappeler avec le sourire.",
  },
  {
    icon: "🌺",
    title: "Bienveillance & soutien",
    text: "Toujours là pour encourager, célébrer les réussites et garder le cap vers de beaux rêves.",
  },
  {
    icon: "✨",
    title: "Joie partagée",
    text: "Des fous rires mémorables et une amitié fidèle qui traverse les années sans perdre son éclat.",
  },
] as const;

export const CENTRAL_FRIENDSHIP_QUOTE =
  "Deux personnes, deux surnoms, une belle amitié et des souvenirs qui méritent d'être conservés.";

export const FINAL_DEDICATION =
  "Peu importe les années qui passent, certains souvenirs restent précieux. Profite de ta journée, BESTA ! ❤️";
