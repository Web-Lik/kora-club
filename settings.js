/* =========================================================
   KORA CLUB — réglages du site (tout se règle ici)
   Pour adapter la démo à un autre client : change le nom,
   les couleurs, les produits, le téléphone et les réseaux.
   ========================================================= */
window.KORA_CONFIG = {

  brand: {
    name: "KORA CLUB",
    first: "KORA",
    second: "CLUB",
    city: { fr: "Fès", ar: "فاس" },
    tagline: {
      fr: "Maillots de foot, de 4 ans à XXL",
      ar: "قمصان كرة القدم، من 4 سنين حتى XXL"
    }
  },

  /* couleurs (injectées dans le CSS au chargement) */
  colors: {
    ink: "#0a0a0a",
    ink2: "#141414",
    lime: "#c8f53c",
    limeDeep: "#9ac400",
    cream: "#efeee6",
    paper: "#f8f8f2"
  },

  /* numéros : format local pour l'affichage, format international pour wa.me */
  contact: {
    whatsappLocal: "06 00 00 00 00",
    whatsappIntl: "212600000000",        // numéro de DÉMONSTRATION du client
    agencyIntl: "212619529213",           // numéro WhatsApp de Web Lik (bouton agence)
    agencyLabel: { fr: "Tu veux un site comme ça ?", ar: "بغيتي موقع بحال هادا؟" }
  },

  /* tailles proposées par type de produit */
  sizes: {
    kid: ["4", "6", "8", "10", "12", "14"],
    adult: ["S", "M", "L", "XL", "XXL"],
    shoes: ["32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
    one: ["5"]
  },

  /* produits de la boutique
     price = prix adulte / prix unique, priceKid = prix enfant (optionnel)
     kind : kid | adult | both | shoes | one   (quelles tailles afficher) */
  products: [
    {
      id: "jersey-home",
      name: { fr: "Maillot Domicile", ar: "قميص الملعب" },
      meta: { fr: "Vert citron, enfant 4-14 ans et adulte S-XXL", ar: "أصفر ليموني، درّي 4-14 سنة وكبير S-XXL" },
      price: 199, priceKid: 149, kind: "both", cats: ["jerseys"], tag: { fr: "Nouveau", ar: "جديد" },
      img: "assets/jersey-home.webp", canPrint: true, hasModels: true
    },
    {
      id: "jersey-away",
      name: { fr: "Maillot Extérieur", ar: "قميص خارج الملعب" },
      meta: { fr: "Noir, enfant 4-14 ans et adulte S-XXL", ar: "كحل، درّي 4-14 سنة وكبير S-XXL" },
      price: 199, priceKid: 149, kind: "both", cats: ["jerseys"],
      img: "assets/jersey-away.webp", canPrint: true, hasModels: true
    },
    {
      id: "kids-set",
      name: { fr: "Kit Enfant", ar: "كيت الدرّي" },
      meta: { fr: "Maillot + short + chaussettes, 4-14 ans", ar: "قميص + شورت + حوايج، 4-14 سنة" },
      price: 199, kind: "kid", cats: ["kids"], tag: { fr: "Kit 3 pièces", ar: "كيت 3 قطع" },
      img: "assets/kids-set.webp", canPrint: true
    },
    {
      id: "shorts-socks",
      name: { fr: "Short + Chaussettes", ar: "شورت + حوايج" },
      meta: { fr: "Noir et vert citron, enfant 4-14 ans et adulte S-XXL", ar: "كحل وأخضر ليموني، درّي 4-14 سنة وكبير S-XXL" },
      price: 99, kind: "both", cats: ["jerseys", "kids"],
      img: "assets/shorts-socks.webp"
    },
    {
      id: "boots",
      name: { fr: "Crampons", ar: "أحذية التريب" },
      meta: { fr: "Du 32 au 45", ar: "من 32 حتى 45" },
      price: 299, kind: "shoes", cats: ["gear"],
      img: "assets/boots.webp"
    },
    {
      id: "jacket",
      name: { fr: "Veste d'Entraînement", ar: "جاكيت التدريب" },
      meta: { fr: "Noir et vert citron, enfant 4-14 ans et adulte S-XXL", ar: "كحل وأخضر ليموني، درّي 4-14 سنة وكبير S-XXL" },
      price: 259, kind: "both", cats: ["jerseys", "acc"],
      img: "assets/jacket.webp"
    },
    {
      id: "ball",
      name: { fr: "Ballon Match", ar: "كورة الماتش" },
      meta: { fr: "Taille 5", ar: "حجم 5" },
      price: 129, kind: "one", cats: ["acc"], wide: true, ball: true,
      img: "assets/ball.png"
    }
  ],

  /* modèles par âge : affichés quand on clique sur un maillot.
     Le curseur du popup fait grandir le modèle de l'enfant à l'adulte.
     img = maillot domicile (vert), imgAway = maillot extérieur (noir). */
  models: [
    { age: { fr: "6 ans", ar: "6 سنين" }, size: "6", cm: "116 cm", img: "assets/model-06.webp", imgAway: "assets/model-06-away.webp" },
    { age: { fr: "10 ans", ar: "10 سنين" }, size: "10", cm: "140 cm", img: "assets/kid.webp", imgAway: "assets/jersey-away.webp" },
    { age: { fr: "12 ans", ar: "12 سنة" }, size: "12", cm: "152 cm", img: "assets/model-12.webp", imgAway: "assets/model-12-away.webp" },
    { age: { fr: "18 ans", ar: "18 سنة" }, size: "M", cm: "174-180 cm", img: "assets/model-18.webp", imgAway: "assets/model-18-away.webp" },
    { age: { fr: "Adulte", ar: "كبير" }, size: "L", cm: "180-186 cm", img: "assets/man.webp", imgAway: "assets/model-adult-away.webp" }
  ],

  /* floquage : nom + numéro dans le dos */
  printing: {
    price: 30,
    maxName: 10,
    label: { fr: "Floquage nom + numéro", ar: "طباعة الإسم والرقم" },
    text: {
      fr: "Ajoute un nom et un numéro sur le dos du maillot ou du kit enfant. 30 DH, pose comprise.",
      ar: "زيد إسم ورقم على ظهر القميص ولا الكيت. 30 درهم، مع الخدمة."
    }
  },

  /* guide des tailles : âge / taille / stature */
  sizeChart: [
    { age: { fr: "4 ans", ar: "4 سنين" }, size: "4", cm: "104 cm" },
    { age: { fr: "6 ans", ar: "6 سنين" }, size: "6", cm: "116 cm" },
    { age: { fr: "8 ans", ar: "8 سنين" }, size: "8", cm: "128 cm" },
    { age: { fr: "10 ans", ar: "10 سنين" }, size: "10", cm: "140 cm" },
    { age: { fr: "12 ans", ar: "12 سنة" }, size: "12", cm: "152 cm" },
    { age: { fr: "14 ans", ar: "14 سنة" }, size: "14", cm: "164 cm" },
    { age: { fr: "Adulte", ar: "كبير" }, size: "S", cm: "168-174 cm", adult: true },
    { age: { fr: "Adulte", ar: "كبير" }, size: "M", cm: "174-180 cm" },
    { age: { fr: "Adulte", ar: "كبير" }, size: "L", cm: "180-186 cm" },
    { age: { fr: "Adulte", ar: "كبير" }, size: "XL", cm: "186-192 cm" },
    { age: { fr: "Adulte", ar: "كبير" }, size: "XXL", cm: "192 cm +" }
  ],

  /* chercheur de taille : hauteur max en cm -> taille */
  sizeFinder: [
    { max: 104, size: "4", label: { fr: "4 ans", ar: "4 سنين" } },
    { max: 116, size: "6", label: { fr: "6 ans", ar: "6 سنين" } },
    { max: 128, size: "8", label: { fr: "8 ans", ar: "8 سنين" } },
    { max: 140, size: "10", label: { fr: "10 ans", ar: "10 سنين" } },
    { max: 152, size: "12", label: { fr: "12 ans", ar: "12 سنة" } },
    { max: 164, size: "14", label: { fr: "14 ans", ar: "14 سنة" } },
    { max: 174, size: "S", label: { fr: "Adulte S", ar: "كبير S" } },
    { max: 180, size: "M", label: { fr: "Adulte M", ar: "كبير M" } },
    { max: 186, size: "L", label: { fr: "Adulte L", ar: "كبير L" } },
    { max: 192, size: "XL", label: { fr: "Adulte XL", ar: "كبير XL" } },
    { max: 999, size: "XXL", label: { fr: "Adulte XXL", ar: "كبير XXL" } }
  ],

  /* questions fréquentes : uniquement les faits du site */
  faq: [
    {
      q: { fr: "Quels sont les délais de livraison ?", ar: "شحال كياخد التوصيل؟" },
      a: { fr: "Livraison partout au Maroc en 24 à 48 heures.", ar: "التوصيل لجميع المدن المغربية في 24 إلى 48 ساعة." }
    },
    {
      q: { fr: "On paie à la livraison ?", ar: "الخلاص عند التوصيل؟" },
      a: { fr: "Oui. Tu paies quand le livreur te remet la commande, partout au Maroc.", ar: "أيه. كتخلص ملّي يعطيك الموزّع الطلب، فجميع المدن." }
    },
    {
      q: { fr: "Et si la taille ne va pas ?", ar: "وإلا ما جاكش المقاس؟" },
      a: { fr: "Échange gratuit sous 7 jours.", ar: "تبديل مجاني في 7 أيام." }
    },
    {
      q: { fr: "Combien de temps pour un maillot floqué ?", ar: "شحال الوقت لطباعة الإسم على القميص؟" },
      a: { fr: "Le floquage se fait en 24 heures à Fès. Le nom et le numéro coûtent 30 DH de plus.", ar: "الطباعة كتدوز في 24 ساعة في فاس. الإسم والرقم بـ 30 درهم." }
    },
    {
      q: { fr: "Du 4 ans au XXL, c'est vrai ?", ar: "من 4 سنين حتى XXL، بصح؟" },
      a: { fr: "Oui. Les tailles enfant vont du 4 au 14 ans, et les tailles adulte du S au XXL. Le guide des tailles te donne la taille selon la hauteur en cm.", ar: "أيه. مقاسات الدرّي من 4 حتى 14 سنة، ومقاسات الكبار من S حتى XXL. دليل المقاسات كيعطيك المقاس على حساب الطول بالصنتيمتر." }
    },
    {
      q: { fr: "Pourquoi KORA CLUB plutôt qu'un maillot classique ?", ar: "علاش تشري هنا بدل قميص عادي؟" },
      a: { fr: "Parce que le maillot est floqué à ton nom, du 4 ans au XXL, imprimé en 24 h à Fès, échangé gratuitement sous 7 jours et payé à la livraison. Un maillot classique est le même pour tout le monde, sans nom.", ar: "حيت القميص مطبوع بسميتك، من 4 سنين حتى XXL، كيتطبع في 24 ساعة في فاس، التبديل مجاني في 7 أيام، والخلاص عند التوصيل. القميص العادي هو نفس القميص للجميع، بلا إسم." }
    }
  ]
};
