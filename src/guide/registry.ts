export const languages = ["en", "es", "fr", "hi"] as const;
export type Language = (typeof languages)[number];
export function words(en: string, es: string, fr: string, hi: string) {
  return { en, es, fr, hi };
}
export const ui = {
  open: words("Open Sora guide", "Abrir guía Sora", "Ouvrir le guide Sora", "सोरा गाइड खोलें"),
  move: words(
    "Click for help. Drag or use arrow keys to move Sora. Home resets the position.",
    "Haz clic para obtener ayuda. Arrastra a Sora o usa las flechas para moverla. Inicio restablece la posición.",
    "Cliquez pour obtenir de l’aide. Déplacez Sora avec la souris ou les flèches. La touche Début rétablit la position.",
    "मदद के लिए क्लिक करें। सोरा को खींचें या तीर वाली कुंजियों से हिलाएँ। मूल जगह पर लौटने के लिए Home दबाएँ।",
  ),
  reset: words("Reset position", "Restablecer posición", "Réinitialiser la position", "मूल जगह पर लौटें"),
  title: words("Show me around", "Guíame", "Visite guidée", "मुझे रास्ता दिखाएँ"),
  prepare: words(
    "Find “Prepare inquiry”",
    "Ver «Preparar consulta»",
    "Voir « Préparer la demande »",
    "पूछताछ तैयार करने का बटन दिखाएँ",
  ),
  show: words("Show me", "Muéstrame", "Me montrer", "दिखाएँ"),
  next: words("Next tip", "Siguiente consejo", "Conseil suivant", "अगला सुझाव"),
  close: words("Close", "Cerrar", "Fermer", "बंद करें"),
  minimize: words("Minimize", "Minimizar", "Réduire", "छोटा करें"),
  hide: words("Hide guide", "Ocultar guía", "Masquer le guide", "गाइड छिपाएँ"),
  restore: words("Show guide", "Mostrar guía", "Afficher le guide", "गाइड दिखाएँ"),
  contact: words("Contact us", "Contacto", "Nous contacter", "संपर्क करें"),
};
export const hints = {
  statistics: words("Completed projects and countries", "Proyectos y países", "Projets et pays", "पूरी हुई परियोजनाएँ और देश"),
  expertise: words("Our areas of expertise","Nuestra experiencia","Nos compétences","हमारी विशेषज्ञता"),
  application: words("Start your application here","Solicita aquí","Postulez ici","यहाँ आवेदन करें"),
  details: words("Contact details","Datos de contacto","Coordonnées","संपर्क विवरण"),
  inquiry: words("Request a callback here","Solicita una llamada","Demander un rappel","कॉल का अनुरोध करें"),
  features: words("Compare plan features","Comparar planes","Comparer les offres","प्लान की तुलना करें"),
  demo: words("Try the live demo", "Prueba la demo en vivo", "Essayer la démo en direct", "लाइव डेमो आज़माएँ"),
  "demo-admin": words(
    "Explore the admin portal",
    "Explora el portal de administración",
    "Découvrir le portail admin",
    "एडमिन पोर्टल देखें",
  ),
  "demo-agent": words(
    "See the agent interface",
    "Ver la interfaz del agente",
    "Voir l’interface agent",
    "एजेंट इंटरफ़ेस देखें",
  ),
  "demo-multilingual": words(
    "Preview multilingual themes",
    "Ver temas multilingües",
    "Voir les thèmes multilingues",
    "बहुभाषी थीम देखें",
  ),
  fullscreen: words("Expand the demo", "Ampliar la demo", "Agrandir la démo", "डेमो बड़ा करें"),
  tile: words("Explore a solution", "Explora una solución", "Découvrir une solution", "समाधान देखें"),
  capability: words(
    "Choose an Asterisk feature",
    "Elige una función de Asterisk",
    "Choisir une fonction Asterisk",
    "Asterisk की सुविधा चुनें",
  ),
  "vici-tab": words(
    "Switch VICIdial tabs",
    "Cambia de pestaña en VICIdial",
    "Changer d’onglet VICIdial",
    "VICIdial टैब बदलें",
  ),
  crm: words(
    "Choose a CRM integration",
    "Elige una integración CRM",
    "Choisir une intégration CRM",
    "CRM इंटीग्रेशन चुनें",
  ),
  webphone: words(
    "Switch Webphone views",
    "Cambia la vista de Webphone",
    "Changer de vue Webphone",
    "Webphone का दृश्य बदलें",
  ),
  video: words("Play the video", "Reproduce el vídeo", "Lire la vidéo", "वीडियो चलाएँ"),
  industry: words("Choose an industry", "Elige un sector", "Choisir un secteur", "उद्योग चुनें"),
  setup: words(
    "Ask about server setup",
    "Consulta la instalación del servidor",
    "Demander une installation serveur",
    "सर्वर सेटअप के बारे में पूछें",
  ),
  testimonial: words(
    "Read the next review",
    "Lee la siguiente reseña",
    "Lire l’avis suivant",
    "अगली समीक्षा पढ़ें",
  ),
  updates: words(
    "Browse the latest articles",
    "Ver artículos recientes",
    "Voir les derniers articles",
    "नए लेख देखें",
  ),
  prepare: words(
    "Choose email or WhatsApp next.",
    "Luego elige correo o WhatsApp.",
    "Choisissez ensuite e-mail ou WhatsApp.",
    "फिर ईमेल या WhatsApp चुनें।",
  ),
  callback: words(
    "Find the callback form",
    "Busca el formulario de llamada",
    "Voir le formulaire de rappel",
    "कॉलबैक फ़ॉर्म देखें",
  ),
  timeline: words("Open a milestone", "Abre un hito", "Ouvrir une étape clé", "एक उपलब्धि देखें"),
  department: words("Filter by department", "Filtra por departamento", "Filtrer par service", "विभाग चुनें"),
  reviews: words(
    "Search client reviews",
    "Busca opiniones de clientes",
    "Rechercher un avis client",
    "ग्राहक समीक्षाएँ खोजें",
  ),
  filter: words(
    "Filter reviews by country or project",
    "Filtra por país o proyecto",
    "Filtrer par pays ou projet",
    "देश या प्रोजेक्ट से छाँटें",
  ),
  product: words(
    "Choose a product to see plans",
    "Elige un producto para ver planes",
    "Choisir un produit pour voir les offres",
    "प्लान देखने के लिए उत्पाद चुनें",
  ),
  job: words("Open job details", "Ver detalles del puesto", "Voir le détail du poste", "नौकरी का विवरण देखें"),
  apply: words(
    "Find the application form",
    "Ver el formulario de solicitud",
    "Voir le formulaire de candidature",
    "आवेदन फ़ॉर्म देखें",
  ),
  year: words(
    "Filter albums by year",
    "Filtra álbumes por año",
    "Filtrer les albums par année",
    "वर्ष के अनुसार एल्बम देखें",
  ),
  album: words("Open a photo album", "Abre un álbum de fotos", "Ouvrir un album photo", "फ़ोटो एल्बम खोलें"),
  faq: words("Search questions", "Busca preguntas", "Rechercher une question", "सवाल खोजें"),
  pdf: words("Open the brochure PDF", "Abre el folleto PDF", "Ouvrir la brochure PDF", "ब्रोशर PDF खोलें"),
  download: words(
    "Download the brochure",
    "Descarga el folleto",
    "Télécharger la brochure",
    "ब्रोशर डाउनलोड करें",
  ),
  "preview-pdf": words(
    "Show or hide the PDF",
    "Muestra u oculta el PDF",
    "Afficher ou masquer le PDF",
    "PDF दिखाएँ या छिपाएँ",
  ),
  category: words(
    "Filter services by category",
    "Filtra servicios por categoría",
    "Filtrer les services par catégorie",
    "श्रेणी से सेवाएँ छाँटें",
  ),
  modes: words(
    "Compare dialing modes",
    "Compara modos de marcación",
    "Comparer les modes de numérotation",
    "डायलिंग मोड की तुलना करें",
  ),
  queue: words(
    "Simulate an incoming call",
    "Simula una llamada entrante",
    "Simuler un appel entrant",
    "इनकमिंग कॉल का उदाहरण देखें",
  ),
  list: words(
    "Start the sample list",
    "Inicia la lista de ejemplo",
    "Démarrer la liste de test",
    "नमूना सूची शुरू करें",
  ),
  next: words(
    "End this sample call for the next lead",
    "Finaliza la llamada de prueba para avanzar",
    "Finir l’appel test pour passer au suivant",
    "अगले संपर्क के लिए नमूना कॉल खत्म करें",
  ),
  review: words(
    "Review the sample record",
    "Revisa el registro de ejemplo",
    "Examiner la fiche de test",
    "नमूना रिकॉर्ड देखें",
  ),
  availability: words(
    "Adjust agent availability",
    "Ajusta los agentes disponibles",
    "Ajuster la disponibilité des agents",
    "एजेंट की उपलब्धता बदलें",
  ),
  assign: words(
    "Make a sample agent available",
    "Marca un agente como disponible",
    "Rendre un agent de test disponible",
    "नमूना एजेंट उपलब्ध करें",
  ),
  screen: words(
    "Choose a VICIdial screen",
    "Elige una pantalla de VICIdial",
    "Choisir un écran VICIdial",
    "VICIdial स्क्रीन चुनें",
  ),
  incoming: words(
    "Answer the sample CRM call",
    "Contesta la llamada CRM de prueba",
    "Répondre à l’appel CRM de test",
    "नमूना CRM कॉल का जवाब दें",
  ),
  plan: words(
    "Follow the dial plan",
    "Sigue el plan de marcación",
    "Suivre le plan de numérotation",
    "डायल प्लान के चरण देखें",
  ),
  extension: words("Choose an extension", "Elige una extensión", "Choisir un poste", "एक्सटेंशन चुनें"),
  "sample-language": words(
    "Change the sample language",
    "Cambia el idioma del ejemplo",
    "Changer la langue de l’exemple",
    "नमूने की भाषा बदलें",
  ),
  transcript: words(
    "Choose a transcript response",
    "Elige una respuesta del diálogo",
    "Choisir une réplique du dialogue",
    "संवाद का जवाब चुनें",
  ),
  keypad: words(
    "Try the IVR keypad",
    "Prueba el teclado IVR",
    "Essayer le clavier du SVI",
    "IVR कीपैड आज़माएँ",
  ),
  broadcast: words(
    "Start a sample broadcast",
    "Inicia una difusión de prueba",
    "Lancer une diffusion de test",
    "नमूना प्रसारण शुरू करें",
  ),
  scenario: words(
    "Choose a server scenario",
    "Elige un escenario de servidor",
    "Choisir un scénario serveur",
    "सर्वर परिदृश्य चुनें",
  ),
  gallery: words("Choose a screenshot", "Elige una captura", "Choisir une capture d’écran", "स्क्रीनशॉट चुनें"),
  workflow: words("Find the workflow", "Ver el flujo de trabajo", "Voir le déroulement", "प्रक्रिया देखें"),
  task: words("Choose a task", "Elige una tarea", "Choisir une tâche", "कार्य चुनें"),
  solution: words(
    "Open the solution page",
    "Abre la página de la solución",
    "Ouvrir la page de la solution",
    "समाधान का पेज खोलें",
  ),
  device: words("Switch device views", "Cambia de dispositivo", "Changer d’appareil", "डिवाइस का दृश्य बदलें"),
  stage: words(
    "Follow the VoIP connection",
    "Sigue la conexión VoIP",
    "Suivre la connexion VoIP",
    "VoIP कनेक्शन के चरण देखें",
  ),
  match: words(
    "Match a caller to a CRM record",
    "Busca la ficha CRM del cliente",
    "Associer l’appel à une fiche CRM",
    "कॉलर से CRM रिकॉर्ड मिलाएँ",
  ),
  brief: words(
    "Choose a project for your brief",
    "Elige un tipo de proyecto",
    "Choisir un type de projet",
    "प्रोजेक्ट का प्रकार चुनें",
  ),
  policy: words(
    "Compare carrier policies",
    "Compara políticas de operador",
    "Comparer les règles des opérateurs",
    "कैरियर नीतियों की तुलना करें",
  ),
  rule: words(
    "Compare billing increments",
    "Compara intervalos de facturación",
    "Comparer les paliers de facturation",
    "बिलिंग अंतराल की तुलना करें",
  ),
  source: words(
    "Check a suggestion’s source",
    "Consulta la fuente de la sugerencia",
    "Vérifier la source d’une suggestion",
    "सुझाव का स्रोत देखें",
  ),
  try: words("Find the example", "Ver el ejemplo", "Voir l’exemple", "उदाहरण देखें"),
  project: words("Select a project", "Elige un proyecto", "Choisir un projet", "प्रोजेक्ट चुनें"),
  compare: words("Compare two themes", "Compara dos temas", "Comparer deux thèmes", "दो थीम की तुलना करें"),
  divider: words(
    "Drag the divider to compare",
    "Arrastra la línea para comparar",
    "Faire glisser le séparateur",
    "तुलना के लिए विभाजक खींचें",
  ),
  side: words("Switch between A and B", "Alterna entre A y B", "Alterner entre A et B", "A और B के बीच बदलें"),
  search: words("Search the blog", "Busca en el blog", "Rechercher dans le blog", "ब्लॉग खोजें"),
  archive: words(
    "Browse archive pages",
    "Explora las páginas del archivo",
    "Parcourir les archives",
    "पुराने लेखों के पेज देखें",
  ),
  contents: words(
    "Jump to an article section",
    "Ir a una sección del artículo",
    "Aller à une section de l’article",
    "लेख के किसी भाग पर जाएँ",
  ),
  related: words(
    "Explore related reading",
    "Ver lecturas relacionadas",
    "Voir les articles associés",
    "संबंधित लेख देखें",
  ),
};
export type TargetId = keyof typeof hints;
export const ids = Object.keys(hints) as TargetId[];
export const families = [
  "home",
  "company",
  "services",
  "solutions",
  "portfolios",
  "blog",
  "article",
  "contact",
  "public",
] as const;
export type Family = (typeof families)[number];
export type GuideConfig = {
  enabled: boolean;
  sectionHints?: boolean;
  limit: number;
  interval: number;
  targets: TargetId[];
  copy: Partial<Record<TargetId, Partial<Record<Language, string>>>>;
};
export const defaults: GuideConfig = { enabled: true, sectionHints: true, limit: 2, interval: 60, targets: ids, copy: {} };
export const events = ["opened", "shown", "requested", "dismissed", "cta"] as const;
export type GuideEvent = (typeof events)[number];

type Policy = "automatic" | "requested" | "visible-only";
function entry(id: TargetId, priority = 2, eligibility: Policy = "automatic") {
  return {
    id,
    hint: hints[id],
    priority,
    eligibility,
    action: "show" as const,
    completion: ([
      "availability",
      "divider",
      "filter",
      "sample-language",
      "search",
      "reviews",
      "faq",
    ].includes(id)
      ? "input"
      : "click") as "click" | "input",
    fallback: "dock" as const,
  };
}
const ask = (id: TargetId) => entry(id, 1, "requested");
const group = (...ids: TargetId[]) => ids.map((id) => entry(id));
export const registry = {
  home: {
    hero: [entry("demo", 5)],
    solutions: group("tile"),
    "live-demo": [...group("demo-admin", "demo-agent", "demo-multilingual"), ask("fullscreen")],
    asterisk: group("capability"),
    vicidial: group("vici-tab"),
    integrations: group("crm"),
    webphone: group("webphone"),
    video: group("video"),
    industries: group("industry"),
    servers: group("setup"),
    testimonials: group("testimonial"),
    updates: group("updates"),
    inquiry: [ask("prepare")],
  },
  company: {
    "about-us": group("timeline","statistics","expertise"),
    "our-team": group("department"),
    "clients-reviews": [entry("reviews"), ask("filter")],
    pricing: group("product","features"),
    career: [entry("job"), ask("apply"), ask("application")],
    "our-culture": [entry("year"), ask("album"), ask("video")],
    faq: group("faq"),
    brochure: [entry("pdf"), ask("download"), ask("preview-pdf")],
  },
  services: {
    directory: [entry("category")],
    workflow: group(
      "queue",
      "list",
      "next",
      "review",
      "availability",
      "assign",
      "screen",
      "incoming",
      "plan",
      "extension",
      "sample-language",
      "transcript",
      "keypad",
      "broadcast",
      "scenario",
    ),
    resources: [ask("modes"), ask("gallery"), ask("workflow"), ask("video")],
  },
  solutions: {
    directory: [entry("task"), ask("solution")],
    try: group("device", "stage", "match", "brief", "policy", "rule", "source"),
    resources: [entry("try", 3), ask("gallery"), ask("video")],
  },
  portfolios: {
    projects: [entry("project", 4), entry("compare", 3, "visible-only")],
    comparison: [ask("side"), ask("divider")],
  },
  blog: { archive: [entry("search", 4), ask("archive")] },
  article: { reading: [ask("contents"), ask("related"), ask("demo")] },
  contact: { inquiry: [entry("prepare", 4), entry("callback"),entry("details"),ask("inquiry")] },
  public: {},
} satisfies Record<Family, Record<string, ReturnType<typeof entry>[]>>;
export function entries(family: Family, slug: string) {
  const sections: Record<string, ReturnType<typeof entry>[]> = registry[family];
  return Object.entries(sections).flatMap(([section, tips]) =>
    (family === "company" && slug !== section) ||
    (family === "services" && section === "directory" && !!slug)
      ? []
      : tips.map((t) => ({ ...t, section })),
  );
}
export type Tip = ReturnType<typeof entries>[number];
