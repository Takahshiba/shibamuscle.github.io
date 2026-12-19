import {
    baseLanguage, dictionary, exerciseName, localesByCode, measurement,
    region, translateBlock, translatedTerms, translatePage
} from "./i18n.mjs";
import { join } from "node:path";
import { standardExample } from "./standards-examples.mjs";

import { ROOT, SRC_ROOT, readJson } from "./source-data.mjs";

const exerciseNames = readJson(join(SRC_ROOT, "exercise-names.json"));

const SITE_ORIGIN = "https://shibamuscle.com";
const UI_TEXT = {
    ja: {
        ad: "広告",
        arm: "腕",
        back: "背中",
        breadcrumb: "パンくず",
        categories: "カテゴリ",
        chest: "胸",
        contact: "お問い合わせ",
        core: "体幹",
        data: "データ",
        female: "女性",
        group: "グループ",
        home: "ホーム",
        language: "言語",
        leg: "脚",
        links: "リンク",
        male: "男性",
        moreWorkouts: "その他のワークアウト",
        muscles: "筋肉",
        musclesHeading: "鍛えられる筋肉",
        privacy: "プライバシーポリシー",
        shoulder: "肩",
        support: "サポート",
        wholeBody: "全身"
    },
    ko: {
        ad: "광고",
        arm: "팔",
        back: "등",
        breadcrumb: "이동 경로",
        categories: "카테고리",
        chest: "가슴",
        contact: "문의하기",
        core: "코어",
        data: "데이터",
        female: "여성",
        group: "그룹",
        home: "홈",
        language: "언어",
        leg: "하체",
        links: "링크",
        male: "남성",
        moreWorkouts: "다른 운동",
        muscles: "근육",
        musclesHeading: "자극되는 근육",
        privacy: "개인정보 처리방침",
        shoulder: "어깨",
        support: "지원",
        wholeBody: "전신"
    },
    "zh-hant": {
        ad: "廣告",
        arm: "手臂",
        back: "背部",
        breadcrumb: "導覽路徑",
        categories: "分類",
        chest: "胸部",
        contact: "聯絡我們",
        core: "核心",
        data: "資料",
        female: "女性",
        group: "分類",
        home: "首頁",
        language: "語言",
        leg: "腿部",
        links: "連結",
        male: "男性",
        moreWorkouts: "其他訓練動作",
        muscles: "肌群",
        musclesHeading: "目標肌群",
        privacy: "隱私權政策",
        shoulder: "肩部",
        support: "支援",
        wholeBody: "全身"
    },
    es: {
        ad: "Anuncio",
        arm: "Brazos",
        back: "Espalda",
        breadcrumb: "Ruta de navegación",
        categories: "Categorías",
        chest: "Pecho",
        contact: "Contacto",
        core: "Core",
        data: "Datos",
        female: "Mujeres",
        group: "Grupo",
        home: "Inicio",
        language: "Idioma",
        leg: "Piernas",
        links: "Enlaces",
        male: "Hombres",
        moreWorkouts: "Otros ejercicios",
        muscles: "Músculos",
        musclesHeading: "Músculos trabajados",
        privacy: "Política de privacidad",
        shoulder: "Hombros",
        support: "Soporte",
        wholeBody: "Cuerpo completo"
    },
    fr: {
        ad: "Annonce",
        arm: "Bras",
        back: "Dos",
        breadcrumb: "Fil d'Ariane",
        categories: "Catégories",
        chest: "Pectoraux",
        contact: "Contact",
        core: "Tronc",
        data: "Données",
        female: "Femmes",
        group: "Groupe",
        home: "Accueil",
        language: "Langue",
        leg: "Jambes",
        links: "Liens",
        male: "Hommes",
        moreWorkouts: "Autres exercices",
        muscles: "Muscles",
        musclesHeading: "Muscles ciblés",
        privacy: "Politique de confidentialité",
        shoulder: "Épaules",
        support: "Support",
        wholeBody: "Corps entier"
    },
    de: {
        ad: "Anzeige",
        arm: "Arme",
        back: "Rücken",
        breadcrumb: "Breadcrumb",
        categories: "Kategorien",
        chest: "Brust",
        contact: "Kontakt",
        core: "Rumpf",
        data: "Daten",
        female: "Frauen",
        group: "Gruppe",
        home: "Startseite",
        language: "Sprache",
        leg: "Beine",
        links: "Links",
        male: "Männer",
        moreWorkouts: "Weitere Übungen",
        muscles: "Muskeln",
        musclesHeading: "Zielmuskulatur",
        privacy: "Datenschutzerklärung",
        shoulder: "Schultern",
        support: "Support",
        wholeBody: "Ganzkörper"
    },
    id: {
        ad: "Iklan",
        arm: "Lengan",
        back: "Punggung",
        breadcrumb: "Breadcrumb",
        categories: "Kategori",
        chest: "Dada",
        contact: "Kontak",
        core: "Core",
        data: "Data",
        female: "Wanita",
        group: "Grup",
        home: "Beranda",
        language: "Bahasa",
        leg: "Kaki",
        links: "Tautan",
        male: "Pria",
        moreWorkouts: "Latihan lainnya",
        muscles: "Otot",
        musclesHeading: "Otot yang dilatih",
        privacy: "Kebijakan Privasi",
        shoulder: "Bahu",
        support: "Dukungan",
        wholeBody: "Seluruh tubuh"
    },
    "pt-br": {
        ad: "Anúncio",
        arm: "Braços",
        back: "Costas",
        breadcrumb: "Navegação",
        categories: "Categorias",
        chest: "Peito",
        contact: "Contato",
        core: "Core",
        data: "Dados",
        female: "Mulheres",
        group: "Grupo",
        home: "Início",
        language: "Idioma",
        leg: "Pernas",
        links: "Links",
        male: "Homens",
        moreWorkouts: "Outros exercícios",
        muscles: "Músculos",
        musclesHeading: "Músculos trabalhados",
        privacy: "Política de privacidade",
        shoulder: "Ombros",
        support: "Suporte",
        wholeBody: "Corpo inteiro"
    },
    en: {
        ad: "Ad",
        arm: "Arms",
        back: "Back",
        breadcrumb: "Breadcrumb",
        categories: "Categories",
        chest: "Chest",
        contact: "Contact",
        core: "Core",
        data: "Data",
        female: "Women",
        group: "Group",
        home: "Home",
        language: "Language",
        leg: "Legs",
        links: "Links",
        male: "Men",
        moreWorkouts: "More exercises",
        muscles: "Muscles",
        musclesHeading: "Muscles worked",
        privacy: "Privacy Policy",
        shoulder: "Shoulders",
        support: "Support",
        wholeBody: "Full body"
    }
};

UI_TEXT["zh-hans"] = mapSimplifiedChineseObject(UI_TEXT["zh-hant"], {
    ad: "广告",
    breadcrumb: "面包屑导航",
    contact: "联系我们",
    data: "数据",
    home: "首页",
    language: "语言",
    links: "链接",
    moreWorkouts: "其他训练动作",
    musclesHeading: "目标肌群",
    privacy: "隐私政策",
    support: "支持"
});

Object.assign(UI_TEXT.ja, {
    about: "Shiba Muscleについて",
    methodology: "データの見方",
    dataTerms: "データ利用条件",
    exerciseLibrary: "種目ライブラリ"
});
Object.assign(UI_TEXT.ko, {
    about: "Shiba Muscle 소개",
    methodology: "데이터 읽는 법",
    dataTerms: "데이터 이용 조건",
    exerciseLibrary: "운동 라이브러리"
});
Object.assign(UI_TEXT["zh-hant"], {
    about: "關於 Shiba Muscle",
    methodology: "資料說明",
    dataTerms: "資料使用條款",
    exerciseLibrary: "動作資料庫"
});
Object.assign(UI_TEXT["zh-hans"], {
    about: "关于 Shiba Muscle",
    methodology: "数据说明",
    dataTerms: "数据使用条款",
    exerciseLibrary: "动作库"
});
Object.assign(UI_TEXT.es, {
    about: "Acerca de Shiba Muscle",
    methodology: "Cómo leer los datos",
    dataTerms: "Condiciones de datos",
    exerciseLibrary: "Biblioteca de ejercicios"
});
Object.assign(UI_TEXT.fr, {
    about: "À propos de Shiba Muscle",
    methodology: "Lire les données",
    dataTerms: "Conditions des données",
    exerciseLibrary: "Bibliothèque d’exercices"
});
Object.assign(UI_TEXT.de, {
    about: "Über Shiba Muscle",
    methodology: "Daten verstehen",
    dataTerms: "Datennutzung",
    exerciseLibrary: "Übungsbibliothek"
});
Object.assign(UI_TEXT.id, {
    about: "Tentang Shiba Muscle",
    methodology: "Cara membaca data",
    dataTerms: "Ketentuan data",
    exerciseLibrary: "Pustaka latihan"
});
Object.assign(UI_TEXT["pt-br"], {
    about: "Sobre o Shiba Muscle",
    methodology: "Como ler os dados",
    dataTerms: "Termos de uso dos dados",
    exerciseLibrary: "Biblioteca de exercícios"
});
Object.assign(UI_TEXT.en, {
    about: "About Shiba Muscle",
    methodology: "How to read the data",
    dataTerms: "Data Usage Terms",
    exerciseLibrary: "Exercise Library"
});

const CATEGORY_NAV = [
    {
        id: "whole-body-section",
        key: "wholeBody",
        icon: "power-clean-white-icon.webp",
        descriptions: {
            ja: "デッドリフト、クリーン、スナッチなど全身連動の基準ページ",
            ko: "데드리프트, 클린, 스내치처럼 전신을 함께 쓰는 운동의 기준 페이지",
            "zh-hant": "硬舉、翻站、抓舉等全身協調動作的標準頁面",
            es: "Páginas de referencia para ejercicios globales como peso muerto, clean y snatch",
            fr: "Pages de référence pour les exercices globaux comme le soulevé de terre, le clean et le snatch",
            de: "Referenzseiten für Ganzkörperübungen wie Kreuzheben, Clean und Snatch",
            id: "Halaman referensi untuk deadlift, clean, snatch, dan gerakan seluruh tubuh",
            "pt-br": "Páginas de referência para movimentos de corpo inteiro como deadlift, clean e snatch",
            en: "Reference pages for full-body lifts like deadlifts, cleans, and snatches"
        }
    },
    {
        id: "chest-section",
        key: "chest",
        icon: "bench-press-white-icon.webp",
        descriptions: {
            ja: "プレス系の平均重量と押す種目の比較",
            ko: "프레스 계열 평균 중량과 미는 운동 비교",
            "zh-hant": "推類動作的平均重量與訓練標準比較",
            es: "Pesos medios y comparativas de ejercicios de empuje",
            fr: "Charges moyennes et comparaisons des exercices de poussée",
            de: "Durchschnittsgewichte und Vergleiche für Druckübungen",
            id: "Berat rata-rata dan perbandingan latihan dorong",
            "pt-br": "Cargas médias e comparações para exercícios de empurrar",
            en: "Average weights and comparisons for pressing exercises"
        }
    },
    {
        id: "back-section",
        key: "back",
        icon: "deadlift-white-icon.webp",
        descriptions: {
            ja: "ローイング、プル系、ヒンジ系の比較",
            ko: "로우, 풀, 힌지 계열 운동 비교",
            "zh-hant": "划船、下拉與髖鉸鏈類動作比較",
            es: "Comparativas de remos, jalones y bisagras de cadera",
            fr: "Comparaisons des tirages, rowings et mouvements de charnière",
            de: "Vergleiche für Rudern, Zugübungen und Hüftstreckbewegungen",
            id: "Perbandingan row, pull, dan gerakan hip hinge",
            "pt-br": "Comparações para remadas, puxadas e movimentos de hinge",
            en: "Comparisons for rows, pulls, and hip-hinge movements"
        }
    },
    {
        id: "shoulder-section",
        key: "shoulder",
        icon: "shoulder-press-white-icon.webp",
        descriptions: {
            ja: "プレス、レイズ、安定性の種目一覧",
            ko: "프레스, 레이즈, 안정성 운동 목록",
            "zh-hant": "肩推、平舉與穩定性訓練動作列表",
            es: "Ejercicios de press, elevaciones y estabilidad del hombro",
            fr: "Exercices de développé, d'élévation et de stabilité des épaules",
            de: "Schulterdrücken, Seitheben und Stabilitätsübungen",
            id: "Daftar press, raise, dan latihan stabilitas bahu",
            "pt-br": "Exercícios de press, elevação e estabilidade de ombros",
            en: "Presses, raises, and shoulder stability exercises"
        }
    },
    {
        id: "arm-section",
        key: "arm",
        icon: "hammer-curl-white-icon.webp",
        descriptions: {
            ja: "カール、トライセプス、前腕の種目",
            ko: "컬, 삼두, 전완 운동",
            "zh-hant": "彎舉、三頭肌與前臂訓練動作",
            es: "Curls, tríceps y ejercicios de antebrazo",
            fr: "Curls, triceps et exercices d'avant-bras",
            de: "Curls, Trizeps- und Unterarmübungen",
            id: "Curl, triseps, dan latihan lengan bawah",
            "pt-br": "Roscas, tríceps e exercícios de antebraço",
            en: "Curls, triceps, and forearm exercises"
        }
    },
    {
        id: "leg-section",
        key: "leg",
        icon: "squat-white-icon.webp",
        descriptions: {
            ja: "スクワット、ランジ、ヒップ主導の種目",
            ko: "스쿼트, 런지, 힙 중심 운동",
            "zh-hant": "深蹲、弓箭步與臀腿主導動作",
            es: "Sentadillas, zancadas y ejercicios dominantes de cadera",
            fr: "Squats, fentes et exercices dominants hanche",
            de: "Kniebeugen, Ausfallschritte und hüftdominante Übungen",
            id: "Squat, lunge, dan latihan dominan pinggul",
            "pt-br": "Agachamentos, avanços e exercícios dominantes de quadril",
            en: "Squats, lunges, and hip-dominant exercises"
        }
    },
    {
        id: "core-section",
        key: "core",
        icon: "sit-ups-white-icon.webp",
        descriptions: {
            ja: "腹筋、回旋、体幹安定の種目",
            ko: "복근, 회전, 코어 안정화 운동",
            "zh-hant": "腹肌、旋轉與核心穩定訓練動作",
            es: "Abdominales, rotación y estabilidad del core",
            fr: "Abdominaux, rotation et stabilité du tronc",
            de: "Bauchübungen, Rotation und Rumpfstabilität",
            id: "Abs, rotasi, dan stabilitas core",
            "pt-br": "Abdômen, rotação e estabilidade do core",
            en: "Abs, rotation, and core stability exercises"
        }
    }
];

const CATEGORY_LABELS_KO = {
    "whole-body-section": "전신",
    "chest-section": "가슴",
    "back-section": "등",
    "shoulder-section": "어깨",
    "arm-section": "팔",
    "leg-section": "하체",
    "core-section": "코어"
};

const CATEGORY_ALIASES_KO = {
    "whole-body-section": ["전신 운동", "BIG3/전신"],
    "chest-section": ["가슴 운동", "대흉근"],
    "back-section": ["등 운동", "광배근"],
    "shoulder-section": ["어깨 운동", "삼각근"],
    "arm-section": ["팔 운동", "이두", "삼두"],
    "leg-section": ["하체 운동", "다리"],
    "core-section": ["코어 운동", "복근"]
};

const CATEGORY_DEFAULT_TAGS_KO = {
    "whole-body-section": ["전신", "전신 협응"],
    "chest-section": ["가슴", "프레스"],
    "back-section": ["등", "풀"],
    "shoulder-section": ["어깨", "프레스"],
    "arm-section": ["팔", "컬"],
    "leg-section": ["하체", "스쿼트"],
    "core-section": ["코어", "복근"]
};

const CATEGORY_LABELS_ZH_HANT = {
    "whole-body-section": "全身",
    "chest-section": "胸部",
    "back-section": "背部",
    "shoulder-section": "肩部",
    "arm-section": "手臂",
    "leg-section": "腿部",
    "core-section": "核心"
};

const CATEGORY_ALIASES_ZH_HANT = {
    "whole-body-section": ["全身訓練", "BIG3 / 全身"],
    "chest-section": ["胸部訓練", "胸大肌"],
    "back-section": ["背部訓練", "闊背肌"],
    "shoulder-section": ["肩部訓練", "三角肌"],
    "arm-section": ["手臂訓練", "二頭肌", "三頭肌"],
    "leg-section": ["腿部訓練", "下半身"],
    "core-section": ["核心訓練", "腹肌"]
};

const CATEGORY_DEFAULT_TAGS_ZH_HANT = {
    "whole-body-section": ["全身", "全身協調"],
    "chest-section": ["胸部", "推"],
    "back-section": ["背部", "拉"],
    "shoulder-section": ["肩部", "推舉"],
    "arm-section": ["手臂", "彎舉"],
    "leg-section": ["腿部", "深蹲"],
    "core-section": ["核心", "腹肌"]
};

const CATEGORY_LABELS_ZH_HANS = {
    "whole-body-section": "全身",
    "chest-section": "胸部",
    "back-section": "背部",
    "shoulder-section": "肩部",
    "arm-section": "手臂",
    "leg-section": "腿部",
    "core-section": "核心"
};

const CATEGORY_ALIASES_ZH_HANS = {
    "whole-body-section": ["全身训练", "BIG3 / 全身"],
    "chest-section": ["胸部训练", "胸大肌"],
    "back-section": ["背部训练", "背阔肌"],
    "shoulder-section": ["肩部训练", "三角肌"],
    "arm-section": ["手臂训练", "二头肌", "三头肌"],
    "leg-section": ["腿部训练", "下肢"],
    "core-section": ["核心训练", "腹肌"]
};

const CATEGORY_DEFAULT_TAGS_ZH_HANS = {
    "whole-body-section": ["全身", "全身协同"],
    "chest-section": ["胸部", "推"],
    "back-section": ["背部", "拉"],
    "shoulder-section": ["肩部", "肩推"],
    "arm-section": ["手臂", "弯举"],
    "leg-section": ["腿部", "深蹲"],
    "core-section": ["核心", "腹肌"]
};

const CATEGORY_LABELS_ES = {
    "whole-body-section": "Cuerpo completo",
    "chest-section": "Pecho",
    "back-section": "Espalda",
    "shoulder-section": "Hombros",
    "arm-section": "Brazos",
    "leg-section": "Piernas",
    "core-section": "Core"
};

const CATEGORY_ALIASES_ES = {
    "whole-body-section": ["Ejercicios de cuerpo completo", "BIG3 / cuerpo completo"],
    "chest-section": ["Ejercicios de pecho", "Pectoral"],
    "back-section": ["Ejercicios de espalda", "Dorsal ancho"],
    "shoulder-section": ["Ejercicios de hombro", "Deltoides"],
    "arm-section": ["Ejercicios de brazos", "Bíceps", "Tríceps"],
    "leg-section": ["Ejercicios de piernas", "Tren inferior"],
    "core-section": ["Ejercicios de core", "Abdominales"]
};

const CATEGORY_DEFAULT_TAGS_ES = {
    "whole-body-section": ["Cuerpo completo", "Coordinación total"],
    "chest-section": ["Pecho", "Press"],
    "back-section": ["Espalda", "Tirón"],
    "shoulder-section": ["Hombros", "Press"],
    "arm-section": ["Brazos", "Curl"],
    "leg-section": ["Piernas", "Sentadilla"],
    "core-section": ["Core", "Abdominales"]
};

const CATEGORY_LABELS_FR = {
    "whole-body-section": "Corps entier",
    "chest-section": "Pectoraux",
    "back-section": "Dos",
    "shoulder-section": "Épaules",
    "arm-section": "Bras",
    "leg-section": "Jambes",
    "core-section": "Tronc"
};

const CATEGORY_ALIASES_FR = {
    "whole-body-section": ["Exercices corps entier", "BIG3 / corps entier"],
    "chest-section": ["Exercices pectoraux", "Pectoral"],
    "back-section": ["Exercices dos", "Grand dorsal"],
    "shoulder-section": ["Exercices épaules", "Deltoïdes"],
    "arm-section": ["Exercices bras", "Biceps", "Triceps"],
    "leg-section": ["Exercices jambes", "Bas du corps"],
    "core-section": ["Exercices de gainage", "Abdominaux"]
};

const CATEGORY_DEFAULT_TAGS_FR = {
    "whole-body-section": ["Corps entier", "Coordination globale"],
    "chest-section": ["Pectoraux", "Développé"],
    "back-section": ["Dos", "Tirage"],
    "shoulder-section": ["Épaules", "Développé"],
    "arm-section": ["Bras", "Curl"],
    "leg-section": ["Jambes", "Squat"],
    "core-section": ["Tronc", "Abdominaux"]
};

const CATEGORY_LABELS_ID = {
    "whole-body-section": "Seluruh tubuh",
    "chest-section": "Dada",
    "back-section": "Punggung",
    "shoulder-section": "Bahu",
    "arm-section": "Lengan",
    "leg-section": "Kaki",
    "core-section": "Core"
};

const CATEGORY_ALIASES_ID = {
    "whole-body-section": ["Latihan seluruh tubuh", "BIG3 / seluruh tubuh"],
    "chest-section": ["Latihan dada", "Pektoral"],
    "back-section": ["Latihan punggung", "Latissimus dorsi"],
    "shoulder-section": ["Latihan bahu", "Deltoid"],
    "arm-section": ["Latihan lengan", "Biseps", "Triseps"],
    "leg-section": ["Latihan kaki", "Tubuh bawah"],
    "core-section": ["Latihan core", "Perut"]
};

const CATEGORY_DEFAULT_TAGS_ID = {
    "whole-body-section": ["Seluruh tubuh", "Koordinasi tubuh penuh"],
    "chest-section": ["Dada", "Press"],
    "back-section": ["Punggung", "Pull"],
    "shoulder-section": ["Bahu", "Press"],
    "arm-section": ["Lengan", "Curl"],
    "leg-section": ["Kaki", "Squat"],
    "core-section": ["Core", "Perut"]
};

const CATEGORY_LABELS_PT_BR = {
    "whole-body-section": "Corpo inteiro",
    "chest-section": "Peito",
    "back-section": "Costas",
    "shoulder-section": "Ombros",
    "arm-section": "Braços",
    "leg-section": "Pernas",
    "core-section": "Core"
};

const CATEGORY_ALIASES_PT_BR = {
    "whole-body-section": ["Exercícios de corpo inteiro", "BIG3 / corpo inteiro"],
    "chest-section": ["Exercícios de peito", "Peitoral"],
    "back-section": ["Exercícios de costas", "Latíssimo do dorso"],
    "shoulder-section": ["Exercícios de ombro", "Deltoides"],
    "arm-section": ["Exercícios de braços", "Bíceps", "Tríceps"],
    "leg-section": ["Exercícios de pernas", "Membros inferiores"],
    "core-section": ["Exercícios de core", "Abdômen"]
};

const CATEGORY_DEFAULT_TAGS_PT_BR = {
    "whole-body-section": ["Corpo inteiro", "Levantamento composto"],
    "chest-section": ["Peito", "Press"],
    "back-section": ["Costas", "Puxada"],
    "shoulder-section": ["Ombros", "Press"],
    "arm-section": ["Braços", "Rosca"],
    "leg-section": ["Pernas", "Agachamento"],
    "core-section": ["Core", "Abdômen"]
};

const CATEGORY_LABELS_EN = {
    "whole-body-section": "Full body",
    "chest-section": "Chest",
    "back-section": "Back",
    "shoulder-section": "Shoulders",
    "arm-section": "Arms",
    "leg-section": "Legs",
    "core-section": "Core"
};

const CATEGORY_ALIASES_EN = {
    "whole-body-section": ["Full-body exercises", "BIG3 / full body"],
    "chest-section": ["Chest exercises", "Pectorals"],
    "back-section": ["Back exercises", "Latissimus dorsi"],
    "shoulder-section": ["Shoulder exercises", "Deltoids"],
    "arm-section": ["Arm exercises", "Biceps", "Triceps"],
    "leg-section": ["Leg exercises", "Lower body"],
    "core-section": ["Core exercises", "Abs"]
};

const CATEGORY_DEFAULT_TAGS_EN = {
    "whole-body-section": ["Full body", "Compound lift"],
    "chest-section": ["Chest", "Press"],
    "back-section": ["Back", "Pull"],
    "shoulder-section": ["Shoulders", "Press"],
    "arm-section": ["Arms", "Curl"],
    "leg-section": ["Legs", "Squat"],
    "core-section": ["Core", "Abs"]
};

const MUSCLE_GROUPS_KO = {
    "グリップ": "그립",
    "主働筋": "주동근",
    "主動筋": "주동근",
    "副働筋": "보조근",
    "副動筋": "보조근",
    "安定筋": "안정근"
};

const MUSCLES_KO = {
    "なし": "없음",
    "ハムストリングス": "햄스트링",
    "三角筋": "삼각근",
    "上腕三頭筋": "상완삼두근",
    "上腕二頭筋": "상완이두근",
    "下腿三頭筋": "종아리근",
    "僧帽筋": "승모근",
    "内転筋群": "내전근군",
    "前脛骨筋": "전경골근",
    "前腕伸筋群": "전완 신전근군",
    "前腕屈筋群": "전완 굴곡근군",
    "外腹斜筋": "외복사근",
    "大円筋": "대원근",
    "大胸筋": "대흉근",
    "大胸筋上部": "상부 대흉근",
    "大胸筋下部": "하부 대흉근",
    "大腿四頭筋": "대퇴사두근",
    "大臀筋": "대둔근",
    "広背筋": "광배근",
    "棘上筋": "극상근",
    "棘下筋": "극하근",
    "胸鎖乳突筋": "흉쇄유돌근",
    "脊柱起立筋": "척추기립근",
    "腹直筋": "복직근"
};

const MUSCLE_GROUPS_ZH_HANT = {
    "グリップ": "握力",
    "主働筋": "主動肌",
    "主動筋": "主動肌",
    "副働筋": "輔助肌群",
    "副動筋": "輔助肌群",
    "安定筋": "穩定肌群"
};

const MUSCLES_ZH_HANT = {
    "なし": "無",
    "ハムストリングス": "腿後肌群",
    "三角筋": "三角肌",
    "上腕三頭筋": "肱三頭肌",
    "上腕二頭筋": "肱二頭肌",
    "下腿三頭筋": "小腿三頭肌",
    "僧帽筋": "斜方肌",
    "内転筋群": "內收肌群",
    "前脛骨筋": "脛前肌",
    "前腕伸筋群": "前臂伸肌群",
    "前腕屈筋群": "前臂屈肌群",
    "外腹斜筋": "腹外斜肌",
    "大円筋": "大圓肌",
    "大胸筋": "胸大肌",
    "大胸筋上部": "上胸",
    "大胸筋下部": "下胸",
    "大腿四頭筋": "股四頭肌",
    "大臀筋": "臀大肌",
    "広背筋": "闊背肌",
    "棘上筋": "棘上肌",
    "棘下筋": "棘下肌",
    "胸鎖乳突筋": "胸鎖乳突肌",
    "脊柱起立筋": "豎脊肌",
    "腹直筋": "腹直肌"
};

const MUSCLE_GROUPS_ZH_HANS = {
    "グリップ": "握力",
    "主働筋": "主要发力肌群",
    "主動筋": "主要发力肌群",
    "副働筋": "辅助肌群",
    "副動筋": "辅助肌群",
    "安定筋": "稳定肌群"
};

const MUSCLES_ZH_HANS = {
    "なし": "无",
    "ハムストリングス": "腿后肌群",
    "三角筋": "三角肌",
    "上腕三頭筋": "肱三头肌",
    "上腕二頭筋": "肱二头肌",
    "下腿三頭筋": "小腿三头肌",
    "僧帽筋": "斜方肌",
    "内転筋群": "内收肌群",
    "前脛骨筋": "胫前肌",
    "前腕伸筋群": "前臂伸肌群",
    "前腕屈筋群": "前臂屈肌群",
    "外腹斜筋": "腹外斜肌",
    "大円筋": "大圆肌",
    "大胸筋": "胸大肌",
    "大胸筋上部": "上胸",
    "大胸筋下部": "下胸",
    "大腿四頭筋": "股四头肌",
    "大臀筋": "臀大肌",
    "広背筋": "背阔肌",
    "棘上筋": "冈上肌",
    "棘下筋": "冈下肌",
    "胸鎖乳突筋": "胸锁乳突肌",
    "脊柱起立筋": "竖脊肌",
    "腹直筋": "腹直肌"
};

const MUSCLE_GROUPS_ES = {
    "グリップ": "Agarre",
    "主働筋": "Músculos principales",
    "主動筋": "Músculos principales",
    "副働筋": "Músculos secundarios",
    "副動筋": "Músculos secundarios",
    "安定筋": "Estabilizadores"
};

const MUSCLES_ES = {
    "なし": "Ninguno",
    "ハムストリングス": "Isquiotibiales",
    "三角筋": "Deltoides",
    "上腕三頭筋": "Tríceps braquial",
    "上腕二頭筋": "Bíceps braquial",
    "下腿三頭筋": "Tríceps sural",
    "僧帽筋": "Trapecio",
    "内転筋群": "Aductores",
    "前脛骨筋": "Tibial anterior",
    "前腕伸筋群": "Extensores del antebrazo",
    "前腕屈筋群": "Flexores del antebrazo",
    "外腹斜筋": "Oblicuo externo",
    "大円筋": "Redondo mayor",
    "大胸筋": "Pectoral mayor",
    "大胸筋上部": "Pectoral superior",
    "大胸筋下部": "Pectoral inferior",
    "大腿四頭筋": "Cuádriceps",
    "大臀筋": "Glúteo mayor",
    "広背筋": "Dorsal ancho",
    "棘上筋": "Supraespinoso",
    "棘下筋": "Infraespinoso",
    "胸鎖乳突筋": "Esternocleidomastoideo",
    "脊柱起立筋": "Erectores espinales",
    "腹直筋": "Recto abdominal"
};

const MUSCLE_GROUPS_FR = {
    "グリップ": "Prise",
    "主働筋": "Muscles principaux",
    "主動筋": "Muscles principaux",
    "副働筋": "Muscles secondaires",
    "副動筋": "Muscles secondaires",
    "安定筋": "Stabilisateurs"
};

const MUSCLES_FR = {
    "なし": "Aucun",
    "ハムストリングス": "Ischio-jambiers",
    "三角筋": "Deltoïdes",
    "上腕三頭筋": "Triceps brachial",
    "上腕二頭筋": "Biceps brachial",
    "下腿三頭筋": "Triceps sural",
    "僧帽筋": "Trapèzes",
    "内転筋群": "Adducteurs",
    "前脛骨筋": "Tibial antérieur",
    "前腕伸筋群": "Extenseurs de l'avant-bras",
    "前腕屈筋群": "Fléchisseurs de l'avant-bras",
    "外腹斜筋": "Obliques externes",
    "大円筋": "Grand rond",
    "大胸筋": "Grand pectoral",
    "大胸筋上部": "Haut des pectoraux",
    "大胸筋下部": "Bas des pectoraux",
    "大腿四頭筋": "Quadriceps",
    "大臀筋": "Grand fessier",
    "広背筋": "Grand dorsal",
    "棘上筋": "Supra-épineux",
    "棘下筋": "Infra-épineux",
    "胸鎖乳突筋": "Sterno-cléido-mastoïdien",
    "脊柱起立筋": "Érecteurs du rachis",
    "腹直筋": "Grand droit"
};

const MUSCLE_GROUPS_ID = {
    "グリップ": "Grip",
    "主働筋": "Otot utama",
    "主動筋": "Otot utama",
    "副働筋": "Otot pendukung",
    "副動筋": "Otot pendukung",
    "安定筋": "Otot stabilisator"
};

const MUSCLES_ID = {
    "なし": "Tidak ada",
    "ハムストリングス": "Hamstring",
    "三角筋": "Deltoid",
    "上腕三頭筋": "Triseps brachii",
    "上腕二頭筋": "Biseps brachii",
    "下腿三頭筋": "Otot betis",
    "僧帽筋": "Trapezius",
    "内転筋群": "Adductor",
    "前脛骨筋": "Tibialis anterior",
    "前腕伸筋群": "Ekstensor lengan bawah",
    "前腕屈筋群": "Fleksor lengan bawah",
    "外腹斜筋": "Oblique eksternal",
    "大円筋": "Teres major",
    "大胸筋": "Pectoralis major",
    "大胸筋上部": "Pectoralis atas",
    "大胸筋下部": "Pectoralis bawah",
    "大腿四頭筋": "Quadriceps",
    "大臀筋": "Gluteus maximus",
    "広背筋": "Latissimus dorsi",
    "棘上筋": "Supraspinatus",
    "棘下筋": "Infraspinatus",
    "胸鎖乳突筋": "Sternocleidomastoid",
    "脊柱起立筋": "Erector spinae",
    "腹直筋": "Rectus abdominis"
};

const MUSCLE_GROUPS_PT_BR = {
    "グリップ": "Pegada",
    "主働筋": "Músculos principais",
    "主動筋": "Músculos principais",
    "副働筋": "Músculos secundários",
    "副動筋": "Músculos secundários",
    "安定筋": "Estabilizadores"
};

const MUSCLES_PT_BR = {
    "なし": "Nenhum",
    "ハムストリングス": "Posteriores de coxa",
    "三角筋": "Deltoides",
    "上腕三頭筋": "Tríceps braquial",
    "上腕二頭筋": "Bíceps braquial",
    "下腿三頭筋": "Panturrilhas",
    "僧帽筋": "Trapézio",
    "内転筋群": "Adutores",
    "前脛骨筋": "Tibial anterior",
    "前腕伸筋群": "Extensores do antebraço",
    "前腕屈筋群": "Flexores do antebraço",
    "外腹斜筋": "Oblíquos externos",
    "大円筋": "Redondo maior",
    "大胸筋": "Peitoral maior",
    "大胸筋上部": "Peitoral superior",
    "大胸筋下部": "Peitoral inferior",
    "大腿四頭筋": "Quadríceps",
    "大臀筋": "Glúteo máximo",
    "広背筋": "Latíssimo do dorso",
    "棘上筋": "Supraespinhal",
    "棘下筋": "Infraespinhal",
    "胸鎖乳突筋": "Esternocleidomastoideo",
    "脊柱起立筋": "Eretores da espinha",
    "腹直筋": "Reto abdominal"
};

const MUSCLE_GROUPS_EN = {
    "グリップ": "Grip",
    "主働筋": "Primary muscles",
    "主動筋": "Primary muscles",
    "副働筋": "Secondary muscles",
    "副動筋": "Secondary muscles",
    "安定筋": "Stabilizers"
};

const MUSCLES_EN = {
    "なし": "None",
    "ハムストリングス": "Hamstrings",
    "三角筋": "Deltoids",
    "上腕三頭筋": "Triceps brachii",
    "上腕二頭筋": "Biceps brachii",
    "下腿三頭筋": "Calves",
    "僧帽筋": "Trapezius",
    "内転筋群": "Adductors",
    "前脛骨筋": "Tibialis anterior",
    "前腕伸筋群": "Forearm extensors",
    "前腕屈筋群": "Forearm flexors",
    "外腹斜筋": "External obliques",
    "大円筋": "Teres major",
    "大胸筋": "Pectoralis major",
    "大胸筋上部": "Upper pectoralis",
    "大胸筋下部": "Lower pectoralis",
    "大腿四頭筋": "Quadriceps",
    "大臀筋": "Gluteus maximus",
    "広背筋": "Latissimus dorsi",
    "棘上筋": "Supraspinatus",
    "棘下筋": "Infraspinatus",
    "胸鎖乳突筋": "Sternocleidomastoid",
    "脊柱起立筋": "Erector spinae",
    "腹直筋": "Rectus abdominis"
};

const EQUIPMENT_TAGS_KO = {
    BIG3: "BIG3",
    "ケーブル": "케이블",
    "スミスマシン": "스미스머신",
    "ダンベル": "덤벨",
    "バーベル": "바벨",
    "マシン": "머신",
    "自重": "맨몸"
};

const EQUIPMENT_TAGS_ZH_HANT = {
    BIG3: "BIG3",
    "ケーブル": "纜繩",
    "スミスマシン": "史密斯機",
    "ダンベル": "啞鈴",
    "バーベル": "槓鈴",
    "マシン": "機械",
    "自重": "自體重"
};

const EQUIPMENT_TAGS_ZH_HANS = {
    BIG3: "BIG3",
    "ケーブル": "绳索",
    "スミスマシン": "史密斯机",
    "ダンベル": "哑铃",
    "バーベル": "杠铃",
    "マシン": "器械",
    "自重": "自重"
};

const EQUIPMENT_TAGS_ES = {
    BIG3: "BIG3",
    "ケーブル": "Cable",
    "スミスマシン": "Máquina Smith",
    "ダンベル": "Mancuernas",
    "バーベル": "Barra",
    "マシン": "Máquina",
    "自重": "Peso corporal"
};

const EQUIPMENT_TAGS_FR = {
    BIG3: "BIG3",
    "ケーブル": "Poulie",
    "スミスマシン": "Smith machine",
    "ダンベル": "Haltères",
    "バーベル": "Barre",
    "マシン": "Machine",
    "自重": "Poids du corps"
};

const EQUIPMENT_TAGS_ID = {
    BIG3: "BIG3",
    "ケーブル": "Cable",
    "スミスマシン": "Smith machine",
    "ダンベル": "Dumbbell",
    "バーベル": "Barbell",
    "マシン": "Machine",
    "自重": "Bodyweight"
};

const EQUIPMENT_TAGS_PT_BR = {
    BIG3: "BIG3",
    "ケーブル": "Cabo",
    "スミスマシン": "Smith machine",
    "ダンベル": "Halteres",
    "バーベル": "Barra",
    "マシン": "Máquina",
    "自重": "Peso corporal"
};

const EQUIPMENT_TAGS_EN = {
    BIG3: "BIG3",
    "ケーブル": "Cable",
    "スミスマシン": "Smith machine",
    "ダンベル": "Dumbbell",
    "バーベル": "Barbell",
    "マシン": "Machine",
    "自重": "Bodyweight"
};

const EXACT_EXERCISE_NAMES_KO = {
    "ab-wheel-rollout": "AB 휠 롤아웃",
    "arnold-press": "아놀드 프레스",
    "back-extension": "백 익스텐션",
    "bench-dips": "벤치 딥스",
    "bench-pin-press": "벤치 핀 프레스",
    "bench-press": "벤치프레스",
    "bench-pull": "벤치 풀",
    "bent-arm-barbell-pullover": "벤트암 바벨 풀오버",
    "bent-over-row": "벤트오버 로우",
    "bicycle-crunch": "바이시클 크런치",
    "bodyweight-calf-raise": "맨몸 카프 레이즈",
    "bodyweight-squat": "맨몸 스쿼트",
    "box-squat": "박스 스쿼트",
    "bulgarian-split-squat": "불가리안 스플릿 스쿼트",
    "burpee-jump": "버피",
    "cable-woodchopper": "케이블 우드초퍼",
    "cheat-curl": "치팅 컬",
    "chest-press": "체스트 프레스",
    "chest-supported-dumbbell-row": "체스트 서포티드 덤벨 로우",
    "chin-up": "친업",
    "clap-pull-up": "클랩 풀업",
    "clean": "클린",
    "clean-and-jerk": "클린 앤 저크",
    "clean-and-press": "클린 앤 프레스",
    "clean-high-pull": "클린 하이 풀",
    "clean-pull": "클린 풀",
    "crunch": "크런치",
    "deadlift": "데드리프트",
    "decline-crunch": "디클라인 크런치",
    "decline-sit-up": "디클라인 싯업",
    "diamond-push-up": "다이아몬드 푸시업",
    "dips": "딥스",
    "donkey-calf-raise": "동키 카프 레이즈",
    "ez-bar-curl": "EZ바 컬",
    "face-pull": "페이스 풀",
    "floor-press": "플로어 프레스",
    "flutter-kicks": "플러터 킥",
    "front-squat": "프론트 스쿼트",
    "glute-bridge": "글루트 브리지",
    "glute-ham-raise": "글루트 햄 레이즈",
    "glute-kickback": "글루트 킥백",
    "goblet-squat": "고블릿 스쿼트",
    "good-morning": "굿모닝",
    "hack-squat": "핵 스쿼트",
    "hammer-curl": "해머 컬",
    "handstand-push-up": "핸드스탠드 푸시업",
    "hang-clean": "행 클린",
    "hang-power-clean": "행 파워 클린",
    "hang-snatch": "행 스내치",
    "hanging-knee-raise": "행잉 니 레이즈",
    "hanging-leg-raise": "행잉 레그 레이즈",
    "hex-bar-deadlift": "헥스바 데드리프트",
    "hex-bar-shrug": "헥스바 슈러그",
    "high-pulley-crunch": "하이 풀리 크런치",
    "hip-abduction": "힙 어브덕션",
    "hip-adduction": "힙 어덕션",
    "hip-extension": "힙 익스텐션",
    "hip-thrust": "힙 쓰러스트",
    "horizontal-leg-press": "호리존탈 레그프레스",
    "inverted-row": "인버티드 로우",
    "jefferson-deadlift": "제퍼슨 데드리프트",
    "jefferson-squat": "제퍼슨 스쿼트",
    "jm-press": "JM 프레스",
    "jumping-jack": "점핑 잭",
    "lat-pulldown": "랫풀다운",
    "leg-extension": "레그 익스텐션",
    "log-press": "로그 프레스",
    "lunge": "런지",
    "meadows-row": "메도우스 로우",
    "military-press": "밀리터리 프레스",
    "mountain-climber": "마운틴 클라이머",
    "muscle-snatch": "머슬 스내치",
    "muscle-up": "머슬업",
    "neck-curl": "넥 컬",
    "neck-extension": "넥 익스텐션",
    "neutral-grip-pull-up": "뉴트럴 그립 풀업",
    "nordic-hamstring-curl": "노르딕 햄스트링 컬",
    "overhead-squat": "오버헤드 스쿼트",
    "pendlay-row": "펜들레이 로우",
    "pike-push-up": "파이크 푸시업",
    "pistol-squat": "피스톨 스쿼트",
    "power-clean": "파워 클린",
    "power-snatch": "파워 스내치",
    "preacher-curl": "프리처 컬",
    "pull-up": "풀업",
    "push-jerk": "푸시 저크",
    "push-press": "푸시 프레스",
    "push-up": "푸시업",
    "rack-pull": "랙 풀",
    "renegade-row": "레니게이드 로우",
    "reverse-crunch": "리버스 크런치",
    "reverse-hyperextension": "리버스 하이퍼익스텐션",
    "ring-dips": "링 딥스",
    "ring-muscle-up": "링 머슬업",
    "roman-chair-side-bend": "로만체어 사이드 밴드",
    "romanian-deadlift": "루마니안 데드리프트",
    "russian-twist": "러시안 트위스트",
    "safety-bar-squat": "세이프티바 스쿼트",
    "scissor-kicks": "시저 킥",
    "seated-dips-machine": "시티드 딥스 머신",
    "shoulder-pin-press": "숄더 핀 프레스",
    "shoulder-press": "숄더 프레스",
    "side-crunch": "사이드 크런치",
    "side-leg-raise": "사이드 레그 레이즈",
    "side-lunge": "사이드 런지",
    "single-leg-deadlift": "싱글레그 데드리프트",
    "sissy-squat": "시시 스쿼트",
    "sit-up": "싯업",
    "sled-leg-press": "슬레드 레그프레스",
    "sled-press-calf-raise": "슬레드 프레스 카프 레이즈",
    "snatch": "스내치",
    "snatch-deadlift": "스내치 데드리프트",
    "snatch-pull": "스내치 풀",
    "spider-curl": "스파이더 컬",
    "split-jerk": "스플릿 저크",
    "split-squat": "스플릿 스쿼트",
    "spoto-press": "스포토 프레스",
    "squat": "스쿼트",
    "squat-jump": "스쿼트 점프",
    "squat-thrust": "스쿼트 쓰러스트",
    "standing-cable-crunch": "스탠딩 케이블 크런치",
    "stiff-leg-deadlift": "스티프레그 데드리프트",
    "strict-curl": "스트릭트 컬",
    "sumo-deadlift": "스모 데드리프트",
    "sumo-squat": "스모 스쿼트",
    "superman": "슈퍼맨",
    "t-bar-row": "티바 로우",
    "tate-press": "테이트 프레스",
    "thruster": "쓰러스터",
    "toes-to-bar": "토즈 투 바",
    "upright-row": "업라이트 로우",
    "vertical-leg-press": "버티컬 레그프레스",
    "viking-press": "바이킹 프레스",
    "walking-lunge": "워킹 런지",
    "wall-ball": "월볼",
    "wrist-curl": "리스트 컬",
    "yates-row": "예이츠 로우",
    "z-press": "Z 프레스",
    "zercher-deadlift": "저처 데드리프트",
    "zercher-squat": "저처 스쿼트",
    "zottman-curl": "조트맨 컬"
};

const PHRASE_NAME_PARTS_KO = {
    "barbell": "바벨",
    "behind-the-back": "비하인드 백",
    "behind-the-neck": "비하인드 넥",
    "belt": "벨트",
    "bent-over": "벤트오버",
    "cable": "케이블",
    "calf-raise": "카프 레이즈",
    "close-grip": "클로즈그립",
    "concentration": "컨센트레이션",
    "decline": "디클라인",
    "deficit": "데피싯",
    "dumbbell": "덤벨",
    "external-rotation": "외회전",
    "floor": "플로어",
    "front": "프론트",
    "half": "하프",
    "hammer": "해머",
    "high-pulley": "하이 풀리",
    "incline": "인클라인",
    "landmine": "랜드마인",
    "lateral": "레터럴",
    "lying": "라잉",
    "machine": "머신",
    "one-arm": "원암",
    "overhead": "오버헤드",
    "paused": "포즈",
    "pin": "핀",
    "reverse": "리버스",
    "reverse-grip": "리버스 그립",
    "seated": "시티드",
    "single-leg": "싱글레그",
    "smith-machine": "스미스머신",
    "standing": "스탠딩",
    "straight-arm": "스트레이트 암",
    "tricep-rope": "트라이셉스 로프",
    "crunch": "크런치",
    "pull-up": "풀업",
    "push-up": "푸시업",
    "sit-up": "싯업",
    "wide-grip": "와이드그립"
};

const TOKEN_NAME_PARTS_KO = {
    abduction: "어브덕션",
    adduction: "어덕션",
    archer: "아처",
    back: "백",
    bar: "바",
    bench: "벤치",
    bicep: "바이셉스",
    calf: "카프",
    curl: "컬",
    deadlift: "데드리프트",
    extension: "익스텐션",
    fly: "플라이",
    hamstring: "햄스트링",
    high: "하이",
    kickback: "킥백",
    lateral: "레터럴",
    leg: "레그",
    press: "프레스",
    pulldown: "풀다운",
    pull: "풀",
    pullover: "풀오버",
    raise: "레이즈",
    row: "로우",
    shrug: "슈러그",
    squat: "스쿼트",
    tricep: "트라이셉스",
    y: "Y"
};

const EXACT_EXERCISE_NAMES_ZH_HANT = {
    "ab-wheel-rollout": "健腹輪",
    "arnold-press": "阿諾肩推",
    "back-extension": "背部伸展",
    "bench-dips": "椅上撐體",
    "bench-pin-press": "臥推停槓推舉",
    "bench-press": "臥推",
    "bench-pull": "臥板划船",
    "bent-over-row": "俯身划船",
    "bodyweight-calf-raise": "自體重提踵",
    "bodyweight-squat": "自體重深蹲",
    "bulgarian-split-squat": "保加利亞分腿蹲",
    "burpee-jump": "波比跳",
    "cable-woodchopper": "纜繩伐木式轉體",
    "chest-press": "胸推",
    "chin-up": "反握引體向上",
    "clean": "翻站",
    "clean-and-jerk": "翻挺",
    "clean-and-press": "翻站推舉",
    "crunch": "捲腹",
    "deadlift": "硬舉",
    "dips": "雙槓撐體",
    "ez-bar-curl": "EZ槓彎舉",
    "face-pull": "臉拉",
    "front-squat": "前蹲",
    "glute-bridge": "臀橋",
    "goblet-squat": "高腳杯深蹲",
    "good-morning": "早安式",
    "hammer-curl": "錘式彎舉",
    "hip-thrust": "臀推",
    "jumping-jack": "開合跳",
    "lat-pulldown": "滑輪下拉",
    "leg-extension": "腿伸展",
    "lunge": "弓箭步",
    "military-press": "軍事推舉",
    "mountain-climber": "登山者",
    "muscle-up": "雙力臂",
    "pull-up": "引體向上",
    "push-up": "伏地挺身",
    "romanian-deadlift": "羅馬尼亞硬舉",
    "russian-twist": "俄羅斯轉體",
    "sit-up": "仰臥起坐",
    "snatch": "抓舉",
    "squat": "深蹲",
    "sumo-deadlift": "相撲硬舉",
    "sumo-squat": "相撲深蹲",
    "superman": "超人式",
    "toes-to-bar": "腳尖碰槓",
    "wall-ball": "藥球深蹲拋球"
};

const PHRASE_NAME_PARTS_ZH_HANT = {
    "ab-wheel": "健腹輪",
    "back-extension": "背部伸展",
    "bench-dips": "椅上撐體",
    "bench-press": "臥推",
    "bench-pull": "臥板划船",
    "bent-arm": "屈臂",
    "bent-over": "俯身",
    "behind-the-back": "背後",
    "behind-the-neck": "頸後",
    "bicep-curl": "二頭彎舉",
    "bodyweight": "自體重",
    "bulgarian-split-squat": "保加利亞分腿蹲",
    "calf-raise": "提踵",
    "chest-fly": "夾胸",
    "chest-press": "胸推",
    "chest-supported": "胸托",
    "clean-and-jerk": "翻挺",
    "clean-and-press": "翻站推舉",
    "clean-high-pull": "翻站高拉",
    "clean-pull": "翻站拉",
    "close-grip": "窄握",
    "concentration-curl": "集中彎舉",
    "decline": "下斜",
    "deficit": "墊高",
    "ez-bar": "EZ槓",
    "external-rotation": "外旋",
    "face-pull": "臉拉",
    "front-raise": "前平舉",
    "front-squat": "前蹲",
    "glute-bridge": "臀橋",
    "glute-ham-raise": "臀腿抬舉",
    "glute-kickback": "臀部後踢",
    "goblet-squat": "高腳杯深蹲",
    "hack-squat": "哈克深蹲",
    "hammer-curl": "錘式彎舉",
    "hang-clean": "懸垂翻站",
    "hang-power-clean": "懸垂高翻",
    "hang-snatch": "懸垂抓舉",
    "hanging-knee-raise": "懸垂提膝",
    "hanging-leg-raise": "懸垂抬腿",
    "hex-bar": "六角槓",
    "high-pulley": "高位滑輪",
    "hip-abduction": "髖外展",
    "hip-adduction": "髖內收",
    "hip-extension": "髖伸展",
    "hip-thrust": "臀推",
    "incline-bench-press": "上斜臥推",
    "incline-push-up": "上斜伏地挺身",
    "inverted-row": "反向划船",
    "lat-pulldown": "滑輪下拉",
    "lateral-raise": "側平舉",
    "leg-curl": "腿彎舉",
    "leg-extension": "腿伸展",
    "leg-press": "腿推",
    "leg-raise": "抬腿",
    "machine-seated-crunch": "坐姿機械捲腹",
    "mountain-climber": "登山者",
    "muscle-snatch": "肌力抓舉",
    "muscle-up": "雙力臂",
    "neck-curl": "頸屈",
    "neck-extension": "頸伸展",
    "neutral-grip": "中立握",
    "nordic-hamstring-curl": "北歐腿後腱彎舉",
    "one-arm": "單臂",
    "one-arm-triceps-pushdown": "單臂下拉",
    "overhead-squat": "過頭深蹲",
    "pin-press": "停槓推舉",
    "pull-through": "纜繩拉臀",
    "pull-up": "引體向上",
    "push-jerk": "借力挺舉",
    "push-press": "借力推舉",
    "push-up": "伏地挺身",
    "rack-pull": "架上硬舉",
    "reverse-fly": "反向飛鳥",
    "reverse-grip": "反握",
    "reverse-hyperextension": "反向背伸",
    "reverse-wrist-curl": "反向腕彎舉",
    "romanchair": "羅馬椅",
    "romanian-deadlift": "羅馬尼亞硬舉",
    "safety-bar": "安全槓",
    "scissor-kicks": "剪刀腳",
    "seated-cable-row": "坐姿纜繩划船",
    "shoulder-press": "肩推",
    "side-bend": "側彎",
    "side-crunch": "側腹捲腹",
    "side-leg-raise": "側抬腿",
    "single-leg": "單腳",
    "sit-up": "仰臥起坐",
    "smith-machine": "史密斯機",
    "split-jerk": "分腿挺舉",
    "split-squat": "分腿蹲",
    "squat-jump": "深蹲跳",
    "squat-thrust": "深蹲推蹬",
    "stiff-leg-deadlift": "直腿硬舉",
    "straight-arm": "直臂",
    "t-bar": "T槓",
    "toes-to-bar": "腳尖碰槓",
    "barbell-french-press": "三頭肌伸展",
    "triceps-pushdown": "三頭肌下壓",
    "tricep-rope": "繩索三頭",
    "upright-row": "直立划船",
    "wall-ball": "藥球深蹲拋球",
    "wide-grip": "寬握",
    "wrist-curl": "腕彎舉",
    "y-raise": "Y字平舉"
};

const TOKEN_NAME_PARTS_ZH_HANT = {
    abduction: "外展",
    adduction: "內收",
    archer: "弓箭手",
    arnold: "阿諾",
    back: "背部",
    bar: "槓",
    barbell: "槓鈴",
    bench: "臥推椅",
    bicycle: "腳踏車",
    bicep: "二頭",
    box: "箱式",
    cable: "纜繩",
    calf: "小腿",
    cheat: "借力",
    clean: "翻站",
    crunches: "捲腹",
    curl: "彎舉",
    deadlift: "硬舉",
    diamond: "鑽石",
    dips: "撐體",
    donkey: "驢式",
    dumbbell: "啞鈴",
    extension: "伸展",
    fly: "飛鳥",
    floor: "地板",
    flutter: "打水",
    front: "前",
    glute: "臀部",
    good: "早安",
    hamstring: "腿後腱",
    handstand: "倒立",
    half: "半程",
    high: "高拉",
    horizontal: "水平",
    incline: "上斜",
    jefferson: "傑佛森",
    jm: "JM",
    kickback: "後踢",
    landmine: "地雷管",
    lateral: "側",
    log: "圓木",
    lunge: "弓箭步",
    lying: "仰臥",
    machine: "機械",
    meadows: "梅多斯",
    military: "軍事",
    overhead: "過頭",
    paused: "暫停",
    pendlay: "Pendlay",
    pike: "屈體",
    pin: "停槓",
    pistol: "手槍",
    power: "高翻",
    preacher: "牧師椅",
    press: "推舉",
    pulldown: "下拉",
    pull: "拉",
    pullover: "過頭拉",
    raise: "平舉",
    renegade: "叛逆",
    reverse: "反向",
    ring: "吊環",
    roller: "滾輪",
    row: "划船",
    seated: "坐姿",
    shrug: "聳肩",
    sissy: "西西",
    sled: "雪橇",
    snatch: "抓舉",
    spider: "蜘蛛",
    spoto: "Spoto",
    squat: "深蹲",
    standing: "站姿",
    strict: "嚴格",
    tate: "Tate",
    thruster: "深蹲推舉",
    tricep: "三頭肌",
    vertical: "垂直",
    viking: "維京",
    walking: "行走",
    yates: "耶茲",
    zercher: "澤奇",
    zottman: "佐特曼",
    z: "Z"
};

const EXACT_EXERCISE_NAMES_ZH_HANS = mapSimplifiedChineseObject(EXACT_EXERCISE_NAMES_ZH_HANT, {
    "bench-press": "卧推",
    "deadlift": "硬拉",
    "romanian-deadlift": "罗马尼亚硬拉",
    "sumo-deadlift": "相扑硬拉",
    "push-up": "俯卧撑",
    "pull-up": "引体向上",
    "chin-up": "反握引体向上",
    "lat-pulldown": "高位下拉",
    "dips": "双杠臂屈伸",
    "lunge": "弓步",
    "wall-ball": "墙球"
});

const PHRASE_NAME_PARTS_ZH_HANS = mapSimplifiedChineseObject(PHRASE_NAME_PARTS_ZH_HANT, {
    "bench-press": "卧推",
    "romanian-deadlift": "罗马尼亚硬拉",
    "sumo-deadlift": "相扑硬拉",
    "push-up": "俯卧撑",
    "pull-up": "引体向上",
    "lat-pulldown": "高位下拉",
    "leg-extension": "腿屈伸",
    "leg-press": "腿举",
    "lunge": "弓步"
});

const TOKEN_NAME_PARTS_ZH_HANS = mapSimplifiedChineseObject(TOKEN_NAME_PARTS_ZH_HANT, {
    barbell: "杠铃",
    cable: "绳索",
    deadlift: "硬拉",
    dumbbell: "哑铃",
    hamstring: "腘绳肌",
    lunge: "弓步",
    machine: "器械",
    overhead: "过顶"
});

const EXACT_EXERCISE_NAMES_ES = {
    "ab-wheel-rollout": "Rueda abdominal",
    "bench-press": "Press de banca",
    "bodyweight-squat": "Sentadilla con peso corporal",
    "burpee-jump": "Burpees",
    "chin-up": "Chin-ups",
    "clean": "Clean",
    "clean-and-jerk": "Clean and jerk",
    "clean-and-press": "Clean and press",
    "crunch": "Crunch abdominal",
    "deadlift": "Peso muerto",
    "dips": "Fondos",
    "front-squat": "Sentadilla frontal",
    "glute-bridge": "Puente de glúteos",
    "good-morning": "Good morning",
    "hammer-curl": "Curl martillo",
    "hip-thrust": "Hip thrust",
    "jumping-jack": "Jumping jack",
    "lat-pulldown": "Jalón al pecho",
    "lunge": "Zancada",
    "military-press": "Press militar",
    "mountain-climber": "Mountain climbers",
    "muscle-up": "Muscle-ups",
    "pull-up": "Dominadas",
    "push-up": "Flexiones",
    "romanian-deadlift": "Peso muerto rumano",
    "russian-twist": "Giro ruso",
    "sit-up": "Sit-ups",
    "snatch": "Snatch",
    "squat": "Sentadilla",
    "sumo-deadlift": "Peso muerto sumo",
    "sumo-squat": "Sentadilla sumo",
    "superman": "Superman",
    "toes-to-bar": "Toes-to-bar",
    "wall-ball": "Wall ball"
};

const PHRASE_NAME_PARTS_ES = {
    "ab-wheel": "rueda abdominal",
    "back-extension": "extensión lumbar",
    "bench-dips": "fondos en banco",
    "bench-press": "press de banca",
    "bent-arm": "brazos flexionados",
    "bent-over": "inclinado",
    "behind-the-back": "detrás de la espalda",
    "behind-the-neck": "tras nuca",
    "bicep-curl": "curl de bíceps",
    "bodyweight": "peso corporal",
    "bulgarian-split-squat": "sentadilla búlgara",
    "calf-raise": "elevación de gemelos",
    "chest-fly": "apertura de pecho",
    "chest-press": "press de pecho",
    "chest-supported": "con apoyo de pecho",
    "clean-and-jerk": "clean and jerk",
    "clean-and-press": "clean and press",
    "clean-high-pull": "clean high pull",
    "clean-pull": "tirón de clean",
    "close-grip": "agarre cerrado",
    "concentration-curl": "curl de concentración",
    "external-rotation": "rotación externa",
    "ez-bar": "barra EZ",
    "face-pull": "face pull",
    "front-raise": "elevación frontal",
    "front-squat": "sentadilla frontal",
    "glute-bridge": "puente de glúteos",
    "glute-ham-raise": "glute ham raise",
    "glute-kickback": "patada de glúteo",
    "goblet-squat": "sentadilla goblet",
    "hack-squat": "hack squat",
    "hammer-curl": "curl martillo",
    "hang-clean": "hang clean",
    "hang-power-clean": "hang power clean",
    "hang-snatch": "hang snatch",
    "hex-bar": "barra hexagonal",
    "hanging-knee-raise": "elevación de rodillas colgado",
    "hanging-leg-raise": "elevación de piernas colgado",
    "high-pulley": "polea alta",
    "hip-abduction": "abducción de cadera",
    "hip-adduction": "aducción de cadera",
    "hip-extension": "extensión de cadera",
    "hip-thrust": "hip thrust",
    "incline-bench-press": "press de banca inclinado",
    "incline-push-up": "flexiones inclinadas",
    "inverted-row": "remo invertido",
    "lat-pulldown": "jalón al pecho",
    "lateral-raise": "elevación lateral",
    "leg-curl": "curl femoral",
    "leg-extension": "extensión de pierna",
    "leg-press": "prensa de piernas",
    "leg-raise": "elevación de piernas",
    "muscle-snatch": "muscle snatch",
    "muscle-up": "muscle-ups",
    "neck-curl": "curl de cuello",
    "neck-extension": "extensión de cuello",
    "neutral-grip": "agarre neutro",
    "nordic-hamstring-curl": "curl nórdico de isquios",
    "one-arm": "a un brazo",
    "overhead-squat": "sentadilla overhead",
    "pin-press": "pin press",
    "pull-through": "pull through",
    "pull-up": "dominadas",
    "push-jerk": "push jerk",
    "push-press": "push press",
    "push-up": "flexiones",
    "rack-pull": "rack pull",
    "reverse-fly": "apertura inversa",
    "reverse-grip": "agarre inverso",
    "reverse-hyperextension": "hiperextensión inversa",
    "reverse-wrist-curl": "curl de muñeca inverso",
    "romanchair": "silla romana",
    "romanian-deadlift": "peso muerto rumano",
    "safety-bar": "safety bar",
    "scissor-kicks": "tijeras abdominales",
    "seated-cable-row": "remo sentado en cable",
    "shoulder-press": "press de hombro",
    "side-bend": "flexión lateral",
    "side-crunch": "crunch lateral",
    "side-leg-raise": "elevación lateral de pierna",
    "single-leg": "a una pierna",
    "sit-up": "sit-ups",
    "smith-machine": "máquina Smith",
    "split-jerk": "split jerk",
    "split-squat": "sentadilla split",
    "squat-jump": "salto con sentadilla",
    "squat-thrust": "squat thrust",
    "stiff-leg-deadlift": "peso muerto con piernas rígidas",
    "straight-arm": "brazos rectos",
    "t-bar": "barra T",
    "barbell-french-press": "extensión de tríceps",
    "triceps-pushdown": "jalón de tríceps",
    "tricep-rope": "cuerda de tríceps",
    "upright-row": "remo al mentón",
    "wide-grip": "agarre amplio",
    "wrist-curl": "curl de muñeca",
    "y-raise": "elevación en Y"
};

const TOKEN_NAME_PARTS_ES = {
    abduction: "abducción",
    adduction: "aducción",
    archer: "arquero",
    arnold: "Arnold",
    back: "espalda",
    bar: "barra",
    barbell: "barra",
    bench: "banco",
    bicycle: "bicicleta",
    bicep: "bíceps",
    box: "box",
    cable: "cable",
    calf: "gemelos",
    cheat: "cheat",
    clean: "clean",
    curl: "curl",
    deadlift: "peso muerto",
    decline: "declinado",
    deficit: "con déficit",
    diamond: "diamante",
    donkey: "donkey",
    dumbbell: "mancuernas",
    extension: "extensión",
    fly: "apertura",
    floor: "en el suelo",
    flutter: "flutter",
    front: "frontal",
    glute: "glúteo",
    hamstring: "isquios",
    handstand: "pino",
    hex: "hexagonal",
    high: "alto",
    horizontal: "horizontal",
    incline: "inclinado",
    jefferson: "Jefferson",
    jm: "JM",
    kickback: "patada",
    landmine: "landmine",
    lateral: "lateral",
    log: "log",
    lying: "tumbado",
    machine: "máquina",
    meadows: "Meadows",
    military: "militar",
    one: "un",
    overhead: "overhead",
    paused: "con pausa",
    pendlay: "Pendlay",
    pike: "pike",
    pin: "pin",
    pistol: "pistol",
    power: "power",
    preacher: "predicador",
    press: "press",
    pulldown: "jalón",
    pull: "tirón",
    pullover: "pullover",
    raise: "elevación",
    renegade: "renegade",
    reverse: "inverso",
    ring: "anillas",
    roller: "rueda",
    row: "remo",
    seated: "sentado",
    shrug: "encogimiento",
    sissy: "sissy",
    sled: "trineo",
    snatch: "snatch",
    spider: "spider",
    spoto: "Spoto",
    squat: "sentadilla",
    standing: "de pie",
    strict: "estricto",
    tate: "Tate",
    thruster: "thruster",
    tricep: "tríceps",
    vertical: "vertical",
    viking: "Viking",
    walking: "caminando",
    yates: "Yates",
    zercher: "Zercher",
    zottman: "Zottman",
    z: "Z"
};

const SPANISH_EQUIPMENT_PARTS = new Map([
    ["barra", "con barra"],
    ["mancuernas", "con mancuernas"],
    ["cable", "en cable"],
    ["máquina", "en máquina"],
    ["máquina Smith", "en máquina Smith"],
    ["barra EZ", "con barra EZ"],
    ["barra hexagonal", "con barra hexagonal"],
    ["barra T", "con barra T"],
    ["anillas", "en anillas"],
    ["landmine", "con landmine"]
]);

const SPANISH_POST_MODIFIERS = new Set([
    "a un brazo",
    "a una pierna",
    "agarre amplio",
    "agarre cerrado",
    "agarre inverso",
    "agarre neutro",
    "brazos rectos",
    "con apoyo de pecho",
    "con déficit",
    "con pausa",
    "de pie",
    "declinado",
    "detrás de la espalda",
    "inclinado",
    "sentado",
    "tras nuca",
    "tumbado"
]);

const EXACT_EXERCISE_NAMES_FR = {
    "ab-wheel-rollout": "Roue abdominale",
    "arnold-press": "Développé Arnold",
    "back-extension": "Extension lombaire",
    "bench-dips": "Dips sur banc",
    "bench-pin-press": "Développé couché aux pins",
    "bench-press": "Développé couché",
    "bench-pull": "Rowing sur banc",
    "bent-arm-barbell-pullover": "Pull-over barre bras fléchis",
    "bent-over-row": "Rowing buste penché",
    "bicycle-crunch": "Crunch bicyclette",
    "bodyweight-calf-raise": "Mollets au poids du corps",
    "bodyweight-squat": "Squat au poids du corps",
    "box-squat": "Box squat",
    "bulgarian-split-squat": "Squat bulgare",
    "burpee-jump": "Burpees",
    "chest-press": "Chest press",
    "chest-supported-dumbbell-row": "Rowing haltères avec appui poitrine",
    "chin-up": "Tractions supination",
    "clean": "Clean",
    "clean-and-jerk": "Épaulé-jeté",
    "clean-and-press": "Épaulé-développé",
    "clean-high-pull": "Clean high pull",
    "clean-pull": "Tirage de clean",
    "crunch": "Crunch",
    "deadlift": "Soulevé de terre",
    "decline-crunch": "Crunch décliné",
    "decline-sit-up": "Sit-up décliné",
    "diamond-push-up": "Pompes diamant",
    "dips": "Dips",
    "donkey-calf-raise": "Mollets donkey",
    "ez-bar-curl": "Curl barre EZ",
    "face-pull": "Face pull",
    "floor-press": "Développé au sol",
    "flutter-kicks": "Battements de jambes",
    "front-squat": "Front squat",
    "glute-bridge": "Pont fessier",
    "glute-ham-raise": "Glute ham raise",
    "glute-kickback": "Kickback fessier",
    "goblet-squat": "Goblet squat",
    "good-morning": "Good morning",
    "hack-squat": "Hack squat",
    "hammer-curl": "Curl marteau",
    "handstand-push-up": "Pompes en équilibre",
    "hang-clean": "Hang clean",
    "hang-power-clean": "Hang power clean",
    "hang-snatch": "Hang snatch",
    "hanging-knee-raise": "Relevé de genoux suspendu",
    "hanging-leg-raise": "Relevé de jambes suspendu",
    "hex-bar-deadlift": "Soulevé de terre à la trap bar",
    "hex-bar-shrug": "Shrug à la trap bar",
    "high-pulley-crunch": "Crunch à la poulie haute",
    "hip-abduction": "Abduction de hanche",
    "hip-adduction": "Adduction de hanche",
    "hip-extension": "Extension de hanche",
    "hip-thrust": "Hip thrust",
    "horizontal-leg-press": "Presse à cuisses horizontale",
    "inverted-row": "Rowing inversé",
    "jefferson-deadlift": "Soulevé de terre Jefferson",
    "jefferson-squat": "Squat Jefferson",
    "jm-press": "JM press",
    "jumping-jack": "Jumping jack",
    "lat-pulldown": "Tirage vertical",
    "leg-extension": "Leg extension",
    "log-press": "Log press",
    "lunge": "Fente",
    "meadows-row": "Rowing Meadows",
    "military-press": "Développé militaire",
    "mountain-climber": "Mountain climbers",
    "muscle-snatch": "Muscle snatch",
    "muscle-up": "Muscle-ups",
    "neck-curl": "Curl de cou",
    "neck-extension": "Extension de cou",
    "neutral-grip-pull-up": "Tractions prise neutre",
    "nordic-hamstring-curl": "Nordic curl",
    "overhead-squat": "Overhead squat",
    "pendlay-row": "Rowing Pendlay",
    "pike-push-up": "Pompes pike",
    "pistol-squat": "Pistol squat",
    "power-clean": "Power clean",
    "power-snatch": "Power snatch",
    "preacher-curl": "Curl pupitre",
    "pull-up": "Tractions",
    "push-jerk": "Push jerk",
    "push-press": "Push press",
    "push-up": "Pompes",
    "rack-pull": "Rack pull",
    "renegade-row": "Renegade row",
    "reverse-crunch": "Crunch inversé",
    "reverse-hyperextension": "Hyperextension inversée",
    "ring-dips": "Dips aux anneaux",
    "ring-muscle-up": "Muscle-ups aux anneaux",
    "roman-chair-side-bend": "Flexion latérale à la chaise romaine",
    "romanian-deadlift": "Soulevé de terre roumain",
    "russian-twist": "Russian twist",
    "safety-bar-squat": "Squat à la safety bar",
    "scissor-kicks": "Ciseaux abdominaux",
    "seated-cable-row": "Rowing assis à la poulie",
    "seated-dips-machine": "Dips assis à la machine",
    "shoulder-press": "Développé épaules",
    "side-crunch": "Crunch latéral",
    "side-leg-raise": "Relevé latéral de jambe",
    "side-lunge": "Fente latérale",
    "single-leg-deadlift": "Soulevé de terre une jambe",
    "sissy-squat": "Sissy squat",
    "sit-up": "Sit-ups",
    "sled-leg-press": "Presse à cuisses",
    "snatch": "Snatch",
    "snatch-deadlift": "Soulevé de terre prise snatch",
    "snatch-pull": "Tirage de snatch",
    "spider-curl": "Spider curl",
    "split-jerk": "Split jerk",
    "split-squat": "Split squat",
    "squat": "Squat",
    "squat-jump": "Squat jump",
    "squat-thrust": "Squat thrust",
    "stiff-leg-deadlift": "Soulevé de terre jambes tendues",
    "strict-curl": "Curl strict",
    "sumo-deadlift": "Soulevé de terre sumo",
    "sumo-squat": "Squat sumo",
    "superman": "Superman",
    "t-bar-row": "Rowing T-bar",
    "thruster": "Thruster",
    "toes-to-bar": "Toes-to-bar",
    "upright-row": "Tirage menton",
    "vertical-leg-press": "Presse à cuisses verticale",
    "walking-lunge": "Fentes marchées",
    "wall-ball": "Wall ball",
    "wrist-curl": "Curl poignets",
    "yates-row": "Rowing Yates",
    "z-press": "Z press",
    "zercher-deadlift": "Soulevé de terre Zercher",
    "zercher-squat": "Squat Zercher",
    "zottman-curl": "Curl Zottman"
};

const PHRASE_NAME_PARTS_FR = {
    "ab-wheel": "roue abdominale",
    "back-extension": "extension lombaire",
    "bench-dips": "dips sur banc",
    "bench-press": "développé couché",
    "bent-arm": "bras fléchis",
    "bent-over": "buste penché",
    "behind-the-back": "derrière le dos",
    "behind-the-neck": "nuque",
    "bicep-curl": "curl biceps",
    "bodyweight": "poids du corps",
    "bulgarian-split-squat": "squat bulgare",
    "calf-raise": "élévation mollets",
    "chest-fly": "écarté pectoraux",
    "chest-press": "chest press",
    "chest-supported": "avec appui poitrine",
    "clean-and-jerk": "épaulé-jeté",
    "clean-and-press": "épaulé-développé",
    "clean-high-pull": "clean high pull",
    "clean-pull": "tirage de clean",
    "close-grip": "prise serrée",
    "concentration-curl": "curl concentration",
    "external-rotation": "rotation externe",
    "ez-bar": "barre EZ",
    "face-pull": "face pull",
    "front-raise": "élévation frontale",
    "front-squat": "front squat",
    "glute-bridge": "pont fessier",
    "glute-ham-raise": "glute ham raise",
    "glute-kickback": "kickback fessier",
    "goblet-squat": "goblet squat",
    "hack-squat": "hack squat",
    "hammer-curl": "curl marteau",
    "hang-clean": "hang clean",
    "hang-power-clean": "hang power clean",
    "hang-snatch": "hang snatch",
    "hex-bar": "trap bar",
    "hanging-knee-raise": "relevé de genoux suspendu",
    "hanging-leg-raise": "relevé de jambes suspendu",
    "high-pulley": "poulie haute",
    "hip-abduction": "abduction de hanche",
    "hip-adduction": "adduction de hanche",
    "hip-extension": "extension de hanche",
    "hip-thrust": "hip thrust",
    "incline-bench-press": "développé incliné",
    "incline-push-up": "pompes inclinées",
    "inverted-row": "rowing inversé",
    "lat-pulldown": "tirage vertical",
    "lateral-raise": "élévation latérale",
    "leg-curl": "leg curl",
    "leg-extension": "leg extension",
    "leg-press": "presse à cuisses",
    "leg-raise": "relevé de jambes",
    "muscle-snatch": "muscle snatch",
    "muscle-up": "muscle-ups",
    "neck-curl": "curl de cou",
    "neck-extension": "extension de cou",
    "neutral-grip": "prise neutre",
    "nordic-hamstring-curl": "nordic curl",
    "one-arm": "unilatéral",
    "overhead-squat": "overhead squat",
    "pin-press": "pin press",
    "pull-through": "pull through",
    "pull-up": "tractions",
    "push-jerk": "push jerk",
    "push-press": "push press",
    "push-up": "pompes",
    "rack-pull": "rack pull",
    "reverse-fly": "écarté inversé",
    "reverse-grip": "prise inversée",
    "reverse-hyperextension": "hyperextension inversée",
    "reverse-wrist-curl": "curl poignets inversé",
    "romanchair": "chaise romaine",
    "romanian-deadlift": "soulevé de terre roumain",
    "safety-bar": "safety bar",
    "scissor-kicks": "ciseaux abdominaux",
    "seated-cable-row": "rowing assis à la poulie",
    "shoulder-press": "développé épaules",
    "side-bend": "flexion latérale",
    "side-crunch": "crunch latéral",
    "side-leg-raise": "relevé latéral de jambe",
    "single-leg": "une jambe",
    "sit-up": "sit-ups",
    "smith-machine": "Smith machine",
    "split-jerk": "split jerk",
    "split-squat": "split squat",
    "squat-jump": "squat jump",
    "squat-thrust": "squat thrust",
    "stiff-leg-deadlift": "soulevé de terre jambes tendues",
    "straight-arm": "bras tendus",
    "t-bar": "T-bar",
    "barbell-french-press": "extension triceps",
    "triceps-pushdown": "pushdown triceps",
    "tricep-rope": "corde triceps",
    "upright-row": "tirage menton",
    "wide-grip": "prise large",
    "wrist-curl": "curl poignets",
    "y-raise": "élévation en Y"
};

const TOKEN_NAME_PARTS_FR = {
    abduction: "abduction",
    adduction: "adduction",
    archer: "archer",
    arnold: "Arnold",
    back: "dos",
    bar: "barre",
    barbell: "barre",
    bench: "banc",
    bicycle: "bicyclette",
    bicep: "biceps",
    box: "box",
    cable: "poulie",
    calf: "mollets",
    cheat: "cheat",
    clean: "clean",
    curl: "curl",
    deadlift: "soulevé de terre",
    decline: "décliné",
    deficit: "déficit",
    diamond: "diamant",
    donkey: "donkey",
    dumbbell: "haltères",
    extension: "extension",
    fly: "écarté",
    floor: "au sol",
    flutter: "battements",
    front: "avant",
    glute: "fessier",
    hamstring: "ischios",
    handstand: "équilibre",
    hex: "hexagonale",
    high: "haut",
    horizontal: "horizontal",
    incline: "incliné",
    jefferson: "Jefferson",
    jm: "JM",
    kickback: "kickback",
    landmine: "landmine",
    lateral: "latéral",
    log: "log",
    lying: "couché",
    machine: "machine",
    meadows: "Meadows",
    military: "militaire",
    one: "un",
    overhead: "overhead",
    paused: "avec pause",
    pendlay: "Pendlay",
    pike: "pike",
    pin: "pin",
    pistol: "pistol",
    power: "power",
    preacher: "pupitre",
    press: "développé",
    pulldown: "tirage",
    pull: "tirage",
    pullover: "pull-over",
    raise: "élévation",
    renegade: "renegade",
    reverse: "inversé",
    ring: "anneaux",
    roller: "roue",
    row: "rowing",
    seated: "assis",
    shrug: "shrug",
    sissy: "sissy",
    sled: "presse",
    snatch: "snatch",
    spider: "spider",
    spoto: "Spoto",
    squat: "squat",
    standing: "debout",
    strict: "strict",
    tate: "Tate",
    thruster: "thruster",
    tricep: "triceps",
    vertical: "vertical",
    viking: "Viking",
    walking: "marché",
    yates: "Yates",
    zercher: "Zercher",
    zottman: "Zottman",
    z: "Z"
};


const FRENCH_EQUIPMENT_PARTS = new Map([
    ["barre", "à la barre"],
    ["haltères", "aux haltères"],
    ["poulie", "à la poulie"],
    ["machine", "à la machine"],
    ["Smith machine", "à la Smith machine"],
    ["barre EZ", "à la barre EZ"],
    ["trap bar", "à la trap bar"],
    ["T-bar", "à la T-bar"],
    ["anneaux", "aux anneaux"],
    ["landmine", "à la landmine"]
]);

const FRENCH_POST_MODIFIERS = new Set([
    "avec appui poitrine",
    "avec pause",
    "bras fléchis",
    "bras tendus",
    "buste penché",
    "décliné",
    "derrière le dos",
    "déficit",
    "incliné",
    "nuque",
    "prise inversée",
    "prise large",
    "prise neutre",
    "prise serrée",
    "unilatéral",
    "une jambe"
]);

const EXACT_EXERCISE_NAMES_ID = {
    "ab-wheel-rollout": "Ab wheel rollout",
    "bench-press": "Bench press",
    "bodyweight-squat": "Bodyweight squat",
    "burpee-jump": "Burpee",
    "chin-up": "Chin-up",
    "clean": "Clean",
    "clean-and-jerk": "Clean and jerk",
    "clean-and-press": "Clean and press",
    "crunch": "Crunch",
    "deadlift": "Deadlift",
    "dips": "Dip",
    "front-squat": "Front squat",
    "glute-bridge": "Glute bridge",
    "good-morning": "Good morning",
    "hammer-curl": "Hammer curl",
    "hip-thrust": "Hip thrust",
    "jumping-jack": "Jumping jack",
    "lat-pulldown": "Lat pulldown",
    "lunge": "Lunge",
    "military-press": "Military press",
    "mountain-climber": "Mountain climber",
    "muscle-up": "Muscle-up",
    "pull-up": "Pull-up",
    "push-up": "Push-up",
    "romanian-deadlift": "Romanian deadlift",
    "russian-twist": "Russian twist",
    "sit-up": "Sit-up",
    "snatch": "Snatch",
    "squat": "Squat",
    "sumo-deadlift": "Sumo deadlift",
    "sumo-squat": "Sumo squat",
    "superman": "Superman",
    "toes-to-bar": "Toes-to-bar",
    "wall-ball": "Wall ball"
};

const PHRASE_NAME_PARTS_ID = {
    "ab-wheel": "ab wheel",
    "back-extension": "back extension",
    "bench-dips": "bench dip",
    "bench-press": "bench press",
    "bent-arm": "bent-arm",
    "bent-over": "bent-over",
    "behind-the-back": "behind-the-back",
    "behind-the-neck": "behind-the-neck",
    "bicep-curl": "bicep curl",
    "bodyweight": "bodyweight",
    "bulgarian-split-squat": "Bulgarian split squat",
    "calf-raise": "calf raise",
    "chest-fly": "chest fly",
    "chest-press": "chest press",
    "chest-supported": "chest-supported",
    "clean-and-jerk": "clean and jerk",
    "clean-and-press": "clean and press",
    "clean-high-pull": "clean high pull",
    "clean-pull": "clean pull",
    "close-grip": "close-grip",
    "concentration-curl": "concentration curl",
    "external-rotation": "external rotation",
    "ez-bar": "EZ bar",
    "face-pull": "face pull",
    "front-raise": "front raise",
    "front-squat": "front squat",
    "glute-bridge": "glute bridge",
    "glute-ham-raise": "glute ham raise",
    "glute-kickback": "glute kickback",
    "goblet-squat": "goblet squat",
    "hack-squat": "hack squat",
    "hammer-curl": "hammer curl",
    "hang-clean": "hang clean",
    "hang-power-clean": "hang power clean",
    "hang-snatch": "hang snatch",
    "hex-bar": "hex bar",
    "hanging-knee-raise": "hanging knee raise",
    "hanging-leg-raise": "hanging leg raise",
    "high-pulley": "high pulley",
    "hip-abduction": "hip abduction",
    "hip-adduction": "hip adduction",
    "hip-extension": "hip extension",
    "hip-thrust": "hip thrust",
    "incline-bench-press": "incline bench press",
    "incline-push-up": "incline push-up",
    "inverted-row": "inverted row",
    "lat-pulldown": "lat pulldown",
    "lateral-raise": "lateral raise",
    "leg-curl": "leg curl",
    "leg-extension": "leg extension",
    "leg-press": "leg press",
    "leg-raise": "leg raise",
    "muscle-snatch": "muscle snatch",
    "muscle-up": "muscle-up",
    "neck-curl": "neck curl",
    "neck-extension": "neck extension",
    "neutral-grip": "neutral-grip",
    "nordic-hamstring-curl": "Nordic hamstring curl",
    "one-arm": "one-arm",
    "overhead-squat": "overhead squat",
    "pin-press": "pin press",
    "pull-through": "pull-through",
    "pull-up": "pull-up",
    "push-jerk": "push jerk",
    "push-press": "push press",
    "push-up": "push-up",
    "rack-pull": "rack pull",
    "reverse-fly": "reverse fly",
    "reverse-grip": "reverse-grip",
    "reverse-hyperextension": "reverse hyperextension",
    "reverse-wrist-curl": "reverse wrist curl",
    "romanchair": "Roman chair",
    "romanian-deadlift": "Romanian deadlift",
    "safety-bar": "safety bar",
    "scissor-kicks": "scissor kick",
    "seated-cable-row": "seated cable row",
    "shoulder-press": "shoulder press",
    "side-bend": "side bend",
    "side-crunch": "side crunch",
    "side-leg-raise": "side leg raise",
    "single-leg": "single-leg",
    "sit-up": "sit-up",
    "smith-machine": "Smith machine",
    "split-jerk": "split jerk",
    "split-squat": "split squat",
    "squat-jump": "squat jump",
    "squat-thrust": "squat thrust",
    "stiff-leg-deadlift": "stiff-leg deadlift",
    "straight-arm": "straight-arm",
    "t-bar": "T-bar",
    "barbell-french-press": "tricep extension",
    "triceps-pushdown": "tricep pushdown",
    "tricep-rope": "tricep rope",
    "upright-row": "upright row",
    "wide-grip": "wide-grip",
    "wrist-curl": "wrist curl",
    "y-raise": "Y raise"
};

const TOKEN_NAME_PARTS_ID = {
    abduction: "abduction",
    adduction: "adduction",
    archer: "archer",
    arnold: "Arnold",
    back: "back",
    bar: "bar",
    barbell: "barbell",
    bench: "bench",
    bicycle: "bicycle",
    bicep: "bicep",
    box: "box",
    cable: "cable",
    calf: "calf",
    clean: "clean",
    curl: "curl",
    deadlift: "deadlift",
    decline: "decline",
    deficit: "deficit",
    diamond: "diamond",
    dumbbell: "dumbbell",
    extension: "extension",
    fly: "fly",
    floor: "floor",
    front: "front",
    glute: "glute",
    hamstring: "hamstring",
    handstand: "handstand",
    incline: "incline",
    kickback: "kickback",
    landmine: "landmine",
    lateral: "lateral",
    lying: "lying",
    machine: "machine",
    overhead: "overhead",
    paused: "paused",
    pike: "pike",
    pistol: "pistol",
    press: "press",
    pull: "pull",
    pulldown: "pulldown",
    pullover: "pullover",
    push: "push",
    row: "row",
    seated: "seated",
    shoulder: "shoulder",
    shrug: "shrug",
    squat: "squat",
    standing: "standing",
    sumo: "sumo",
    tricep: "tricep",
    upright: "upright",
    walking: "walking",
    wrist: "wrist",
    zercher: "Zercher",
    zottman: "Zottman"
};

const JAPANESE_TO_ENGLISH_TEXT = [
    ["その他のワークアウト", "More exercises"],
    ["ワークアウトデータベース", "Workout database"],
    ["鍛えられる筋肉", "Muscles worked"],
    ["テーブルの見方", "How to read the table"],
    ["世界記録", "World records"],
    ["公式記録", "Official record"],
    ["プライバシーポリシー", "Privacy Policy"],
    ["お問い合わせ", "Contact"],
    ["リンク", "Links"],
    ["言語", "Language"],
    ["男性・体重別", "Men by bodyweight"],
    ["女性・体重別", "Women by bodyweight"],
    ["男性・年齢別", "Men by age"],
    ["女性・年齢別", "Women by age"],
    ["平均レップ数", "Average reps"],
    ["基準レップ数", "Rep standards"],
    ["平均重量", "Average weight"],
    ["基準重量", "Strength standards"],
    ["レップ数", "Reps"],
    ["体重別", "By bodyweight"],
    ["年齢別", "By age"],
    ["レベル", "Level"],
    ["グループ", "Group"],
    ["データ", "Data"],
    ["説明", "Description"],
    ["分布", "Distribution"],
    ["体重", "Bodyweight"],
    ["年齢", "Age"],
    ["男性", "Men"],
    ["女性", "Women"],
    ["筋肉", "Muscles"],
    ["重量", "Weight"],
    ["基礎", "Beginner"],
    ["初級", "Novice"],
    ["中級", "Intermediate"],
    ["上級", "Advanced"],
    ["プロ", "Elite"],
    ["上位", "Top"],
    ["下位", "Bottom"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Has learned proper form and trained consistently for at least 1 month."],
    ["6か月以上継続的にトレーニングに励む。", "Has trained consistently for at least 6 months."],
    ["２年以上継続的にトレーニングに励む。", "Has trained consistently for at least 2 years."],
    ["5年以上継続的にトレーニングに励む。", "Has trained consistently for more than 5 years."],
    ["5年以上当該メニューを専門にトレーニング。", "Has specialized in this exercise for more than 5 years."],
    ["注：", "Note: "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_KOREAN_TEXT = [
    ["その他のワークアウト", "다른 운동"],
    ["ワークアウトデータベース", "운동 데이터베이스"],
    ["鍛えられる筋肉", "자극되는 근육"],
    ["テーブルの見方", "기준표 보는 법"],
    ["世界記録", "세계 기록"],
    ["公式記録", "공식 기록"],
    ["プライバシーポリシー", "개인정보 처리방침"],
    ["お問い合わせ", "문의하기"],
    ["リンク", "링크"],
    ["言語", "언어"],
    ["男性・体重別", "남성 체중별"],
    ["女性・体重別", "여성 체중별"],
    ["男性・年齢別", "남성 나이별"],
    ["女性・年齢別", "여성 나이별"],
    ["平均レップ数", "평균 반복 횟수"],
    ["基準レップ数", "기준 반복 횟수"],
    ["平均重量", "평균 중량"],
    ["基準重量", "기준 중량"],
    ["レップ数", "반복 횟수"],
    ["体重別", "체중별"],
    ["年齢別", "나이별"],
    ["レベル", "레벨"],
    ["グループ", "그룹"],
    ["データ", "데이터"],
    ["説明", "설명"],
    ["分布", "분포"],
    ["体重", "체중"],
    ["年齢", "나이"],
    ["男性", "남성"],
    ["女性", "여성"],
    ["筋肉", "근육"],
    ["重量", "중량"],
    ["基礎", "입문"],
    ["初級", "초급"],
    ["中級", "중급"],
    ["上級", "상급"],
    ["プロ", "엘리트"],
    ["上位", "상위"],
    ["下位", "하위"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "올바른 자세를 익히고 1개월 이상 꾸준히 운동하는 단계입니다."],
    ["6か月以上継続的にトレーニングに励む。", "6개월 이상 꾸준히 운동한 단계입니다."],
    ["２年以上継続的にトレーニングに励む。", "2년 이상 꾸준히 운동한 단계입니다."],
    ["5年以上継続的にトレーニングに励む。", "5년 이상 꾸준히 운동한 단계입니다."],
    ["5年以上当該メニューを専門にトレーニング。", "해당 운동을 5년 이상 전문적으로 훈련한 단계입니다."],
    ["注：", "참고: "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_ZH_HANT_TEXT = [
    ["その他のワークアウト", "其他訓練動作"],
    ["ワークアウトデータベース", "重量訓練資料庫"],
    ["鍛えられる筋肉", "目標肌群"],
    ["テーブルの見方", "表格說明"],
    ["世界記録", "世界紀錄"],
    ["公式記録", "官方紀錄"],
    ["プライバシーポリシー", "隱私權政策"],
    ["お問い合わせ", "聯絡我們"],
    ["リンク", "連結"],
    ["言語", "語言"],
    ["男性・体重別", "男性 體重別"],
    ["女性・体重別", "女性 體重別"],
    ["男性・年齢別", "男性 年齡別"],
    ["女性・年齢別", "女性 年齡別"],
    ["平均レップ数", "平均次數"],
    ["基準レップ数", "標準次數"],
    ["平均重量", "平均重量"],
    ["基準重量", "力量標準"],
    ["レップ数", "次數"],
    ["体重別", "體重別"],
    ["年齢別", "年齡別"],
    ["レベル", "等級"],
    ["グループ", "分類"],
    ["データ", "資料"],
    ["説明", "說明"],
    ["分布", "分布"],
    ["体重", "體重"],
    ["年齢", "年齡"],
    ["男性", "男性"],
    ["女性", "女性"],
    ["筋肉", "肌群"],
    ["重量", "重量"],
    ["基礎", "初學者"],
    ["初級", "初級者"],
    ["中級", "中級者"],
    ["上級", "進階者"],
    ["プロ", "菁英"],
    ["上位", "前"],
    ["下位", "後"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "掌握正確動作，並持續訓練至少 1 個月。"],
    ["6か月以上継続的にトレーニングに励む。", "持續規律訓練至少 6 個月。"],
    ["２年以上継続的にトレーニングに励む。", "持續規律訓練至少 2 年。"],
    ["5年以上継続的にトレーニングに励む。", "持續規律訓練超過 5 年。"],
    ["5年以上当該メニューを専門にトレーニング。", "針對該動作專項訓練超過 5 年。"],
    ["注：", "註："]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_ZH_HANS_TEXT = [
    ...JAPANESE_TO_ZH_HANT_TEXT.map(([ja, value]) => [ja, simplifyChineseText(value)]),
    ["ワークアウトデータベース", "力量训练数据库"],
    ["鍛えられる筋肉", "目标肌群"],
    ["世界記録", "世界纪录"],
    ["公式記録", "官方纪录"],
    ["プライバシーポリシー", "隐私政策"],
    ["お問い合わせ", "联系我们"],
    ["リンク", "链接"],
    ["言語", "语言"],
    ["男性・体重別", "男性 按体重"],
    ["女性・体重別", "女性 按体重"],
    ["男性・年齢別", "男性 按年龄"],
    ["女性・年齢別", "女性 按年龄"],
    ["基準重量", "力量标准"],
    ["体重別", "按体重"],
    ["年齢別", "按年龄"],
    ["基礎", "初学者"],
    ["初級", "初级者"],
    ["中級", "中级者"],
    ["上級", "高级者"],
    ["プロ", "精英"]
].sort((left, right) => right[0].length - left[0].length);


const JAPANESE_TO_SPANISH_TEXT = [
    ["その他のワークアウト", "Otros ejercicios"],
    ["ワークアウトデータベース", "Base de datos de ejercicios"],
    ["鍛えられる筋肉", "Músculos trabajados"],
    ["テーブルの見方", "Cómo leer la tabla"],
    ["世界記録", "Récord mundial"],
    ["公式記録", "Récord oficial"],
    ["プライバシーポリシー", "Política de privacidad"],
    ["お問い合わせ", "Contacto"],
    ["リンク", "Enlaces"],
    ["言語", "Idioma"],
    ["男性・体重別", "Hombres por peso corporal"],
    ["女性・体重別", "Mujeres por peso corporal"],
    ["男性・年齢別", "Hombres por edad"],
    ["女性・年齢別", "Mujeres por edad"],
    ["平均レップ数", "Repeticiones medias"],
    ["基準レップ数", "Estándares de repeticiones"],
    ["平均重量", "Peso medio"],
    ["基準重量", "Estándares de fuerza"],
    ["レップ数", "Repeticiones"],
    ["体重別", "Por peso corporal"],
    ["年齢別", "Por edad"],
    ["レベル", "Nivel"],
    ["グループ", "Grupo"],
    ["データ", "Datos"],
    ["説明", "Descripción"],
    ["分布", "Distribución"],
    ["体重", "Peso corporal"],
    ["年齢", "Edad"],
    ["男性", "Hombres"],
    ["女性", "Mujeres"],
    ["筋肉", "Músculos"],
    ["重量", "Peso"],
    ["基礎", "Principiante"],
    ["初級", "Novato"],
    ["中級", "Intermedio"],
    ["上級", "Avanzado"],
    ["プロ", "Élite"],
    ["上位", "Top"],
    ["下位", "Parte inferior"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Domina la técnica correcta y entrena de forma constante durante al menos 1 mes."],
    ["6か月以上継続的にトレーニングに励む。", "Entrena de forma constante durante al menos 6 meses."],
    ["２年以上継続的にトレーニングに励む。", "Entrena de forma constante durante al menos 2 años."],
    ["5年以上継続的にトレーニングに励む。", "Entrena de forma constante durante más de 5 años."],
    ["5年以上当該メニューを専門にトレーニング。", "Entrena este ejercicio de forma especializada durante más de 5 años."],
    ["注：", "Nota: "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_INDONESIAN_TEXT = [
    ["その他のワークアウト", "Latihan lainnya"],
    ["ワークアウトデータベース", "Database latihan"],
    ["鍛えられる筋肉", "Otot yang dilatih"],
    ["テーブルの見方", "Cara membaca tabel"],
    ["世界記録", "Rekor dunia"],
    ["公式記録", "Rekor resmi"],
    ["プライバシーポリシー", "Kebijakan Privasi"],
    ["お問い合わせ", "Kontak"],
    ["リンク", "Tautan"],
    ["言語", "Bahasa"],
    ["男性・体重別", "Pria berdasarkan berat badan"],
    ["女性・体重別", "Wanita berdasarkan berat badan"],
    ["男性・年齢別", "Pria berdasarkan usia"],
    ["女性・年齢別", "Wanita berdasarkan usia"],
    ["平均レップ数", "Repetisi rata-rata"],
    ["基準レップ数", "Standar repetisi"],
    ["平均重量", "Berat rata-rata"],
    ["基準重量", "Standar kekuatan"],
    ["レップ数", "Repetisi"],
    ["体重別", "Berdasarkan berat badan"],
    ["年齢別", "Berdasarkan usia"],
    ["レベル", "Level"],
    ["グループ", "Grup"],
    ["データ", "Data"],
    ["説明", "Deskripsi"],
    ["分布", "Distribusi"],
    ["体重", "Berat badan"],
    ["年齢", "Usia"],
    ["男性", "Pria"],
    ["女性", "Wanita"],
    ["筋肉", "Otot"],
    ["重量", "Berat"],
    ["基礎", "Dasar"],
    ["初級", "Pemula"],
    ["中級", "Menengah"],
    ["上級", "Mahir"],
    ["プロ", "Pro"],
    ["上位", "Atas"],
    ["下位", "Bawah"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Menguasai teknik yang benar dan berlatih konsisten minimal 1 bulan."],
    ["6か月以上継続的にトレーニングに励む。", "Berlatih konsisten minimal 6 bulan."],
    ["２年以上継続的にトレーニングに励む。", "Berlatih konsisten lebih dari 2 tahun."],
    ["5年以上継続的にトレーニングに励む。", "Berlatih terencana lebih dari 5 tahun."],
    ["5年以上当該メニューを専門にトレーニング。", "Menekuni latihan ini secara khusus lebih dari 5 tahun."],
    ["注：", "Catatan: "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_PORTUGUESE_TEXT = [
    ["その他のワークアウト", "Outros exercícios"],
    ["ワークアウトデータベース", "Banco de dados de treinos"],
    ["鍛えられる筋肉", "Músculos trabalhados"],
    ["テーブルの見方", "Como ler a tabela"],
    ["世界記録", "Recordes mundiais"],
    ["公式記録", "Recorde oficial"],
    ["プライバシーポリシー", "Política de privacidade"],
    ["お問い合わせ", "Contato"],
    ["リンク", "Links"],
    ["言語", "Idioma"],
    ["男性・体重別", "Homens por peso corporal"],
    ["女性・体重別", "Mulheres por peso corporal"],
    ["男性・年齢別", "Homens por idade"],
    ["女性・年齢別", "Mulheres por idade"],
    ["平均レップ数", "Repetições médias"],
    ["基準レップ数", "Padrões de repetições"],
    ["平均重量", "Carga média"],
    ["基準重量", "Padrões de força"],
    ["レップ数", "Repetições"],
    ["体重別", "Por peso corporal"],
    ["年齢別", "Por idade"],
    ["レベル", "Nível"],
    ["グループ", "Grupo"],
    ["データ", "Dados"],
    ["説明", "Descrição"],
    ["分布", "Distribuição"],
    ["体重", "Peso corporal"],
    ["年齢", "Idade"],
    ["男性", "Homens"],
    ["女性", "Mulheres"],
    ["筋肉", "Músculos"],
    ["重量", "Carga"],
    ["基礎", "Iniciante"],
    ["初級", "Novato"],
    ["中級", "Intermediário"],
    ["上級", "Avançado"],
    ["プロ", "Elite"],
    ["上位", "Top"],
    ["下位", "Base"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Aprendeu a forma correta e treinou consistentemente por pelo menos 1 mês."],
    ["6か月以上継続的にトレーニングに励む。", "Treinou consistentemente por pelo menos 6 meses."],
    ["２年以上継続的にトレーニングに励む。", "Treinou consistentemente por pelo menos 2 anos."],
    ["5年以上継続的にトレーニングに励む。", "Treinou consistentemente por mais de 5 anos."],
    ["5年以上当該メニューを専門にトレーニング。", "Treinou especificamente este exercício por mais de 5 anos."],
    ["注：", "Nota: "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_TO_FRENCH_TEXT = [
    ["その他のワークアウト", "Autres exercices"],
    ["ワークアウトデータベース", "Base de données de musculation"],
    ["鍛えられる筋肉", "Muscles ciblés"],
    ["テーブルの見方", "Comment lire le tableau"],
    ["世界記録", "Record du monde"],
    ["公式記録", "Record officiel"],
    ["プライバシーポリシー", "Politique de confidentialité"],
    ["お問い合わせ", "Contact"],
    ["リンク", "Liens"],
    ["言語", "Langue"],
    ["男性・体重別", "Hommes par poids de corps"],
    ["女性・体重別", "Femmes par poids de corps"],
    ["男性・年齢別", "Hommes par âge"],
    ["女性・年齢別", "Femmes par âge"],
    ["平均レップ数", "Répétitions moyennes"],
    ["基準レップ数", "Standards de répétitions"],
    ["平均重量", "Charge moyenne"],
    ["基準重量", "Standards de force"],
    ["レップ数", "Répétitions"],
    ["体重別", "Par poids de corps"],
    ["年齢別", "Par âge"],
    ["レベル", "Niveau"],
    ["グループ", "Groupe"],
    ["データ", "Données"],
    ["説明", "Description"],
    ["分布", "Répartition"],
    ["体重", "Poids de corps"],
    ["年齢", "Âge"],
    ["男性", "Hommes"],
    ["女性", "Femmes"],
    ["筋肉", "Muscles"],
    ["重量", "Charge"],
    ["基礎", "Débutant"],
    ["初級", "Novice"],
    ["中級", "Intermédiaire"],
    ["上級", "Avancé"],
    ["プロ", "Élite"],
    ["上位", "Top"],
    ["下位", "Bas"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Maîtrise la bonne technique et s'entraîne régulièrement depuis au moins 1 mois."],
    ["6か月以上継続的にトレーニングに励む。", "S'entraîne régulièrement depuis au moins 6 mois."],
    ["２年以上継続的にトレーニングに励む。", "S'entraîne régulièrement depuis au moins 2 ans."],
    ["5年以上継続的にトレーニングに励む。", "S'entraîne régulièrement depuis plus de 5 ans."],
    ["5年以上当該メニューを専門にトレーニング。", "S'entraîne spécifiquement sur cet exercice depuis plus de 5 ans."],
    ["注：", "Note : "]
].sort((left, right) => right[0].length - left[0].length);

const JAPANESE_LEFTOVER_PATTERNS = [
    /[\u3040-\u30ff]/,
    /平均重量|基準重量|平均レップ数|基準レップ数|鍛えられる筋肉|主働筋|主動筋|副働筋|副動筋|安定筋|体重別|年齢別|男性|女性|基礎|初級|中級|上級|世界記録|種目|その他のワークアウト|お問い合わせ|プライバシーポリシー|カテゴリ|サポート|広告|もっと見る/
];

export {
    CATEGORY_NAV,
    JAPANESE_LEFTOVER_PATTERNS,
    SITE_ORIGIN,
    absoluteUrlForFile,
    assetHref,
    assetPrefix,
    buildAlternateUrls,
    buildExerciseDescription,
    buildExerciseSeo,
    buildExerciseSeoDescription,
    buildExerciseSummary,
    buildLocalizedCard,
    buildOutputPath,
    buildStaticFileEntries,
    cleanSectionLabel,
    getCategoryDescription,
    getCategoryLabel,
    getCategoryNavItems,
    getExerciseName,
    getGeneratedLocales,
    getLocaleConfig,
    getLocaleConfigs,
    getLocalizedMuscleGroups,
    getMeasurementCopy,
    getMuscleGroupLabel,
    getMuscleName,
    getOgLocale,
    getRelatedTags,
    getSearchTerms,
    getStaticContentOgImageAlt,
    getUiText,
    isGeneratedLocale,
    languageAlternates,
    localizeExerciseHtml,
    localizeHtmlAssetPaths,
    localizeStaticPage,
    pageHref,
    stripIntentionalLanguageSwitchText,
    stylesheetHref
};

const STATIC_CONTENT_OG_IMAGE_ALT = {
    ja: {
        "shiba-social-card.png": "Shibaの計画、記録、分析画面をまとめたプレビュー",
        "today-screen-current.png": "Shibaの今日のワークアウト画面プレビュー",
        "strength-percentile.jpg": "ShibaのStrength Percentile分析画面プレビュー",
        "completion-heatmap.png": "Shibaの完了状況ヒートマップ画面プレビュー",
        "muscle-heatmap.png": "Shibaの筋肉ヒートマップ画面プレビュー",
        "shiba-favicon.png": "Shibaのケトルベルアイコン"
    },
    ko: {
        "shiba-social-card.png": "Shiba의 계획, 기록, 분석 화면을 모은 미리보기",
        "today-screen-current.png": "Shiba의 오늘 운동 화면 미리보기",
        "strength-percentile.jpg": "Shiba의 Strength Percentile 분석 화면 미리보기",
        "completion-heatmap.png": "Shiba의 완료 현황 히트맵 화면 미리보기",
        "muscle-heatmap.png": "Shiba의 근육 히트맵 화면 미리보기",
        "shiba-favicon.png": "Shiba 케틀벨 아이콘"
    },
    "zh-hant": {
        "shiba-social-card.png": "Shiba 計畫、記錄與分析畫面的預覽",
        "today-screen-current.png": "Shiba 今日訓練畫面預覽",
        "strength-percentile.jpg": "Shiba Strength Percentile 分析畫面預覽",
        "completion-heatmap.png": "Shiba 完成狀況熱圖畫面預覽",
        "muscle-heatmap.png": "Shiba 肌肉熱圖畫面預覽",
        "shiba-favicon.png": "Shiba 壺鈴圖示"
    },
    "zh-hans": {
        "shiba-social-card.png": "Shiba 计划、记录与分析界面的预览",
        "today-screen-current.png": "Shiba 今日训练界面预览",
        "strength-percentile.jpg": "Shiba Strength Percentile 分析界面预览",
        "completion-heatmap.png": "Shiba 完成情况热图界面预览",
        "muscle-heatmap.png": "Shiba 肌肉热图界面预览",
        "shiba-favicon.png": "Shiba 壶铃图标"
    },
    es: {
        "shiba-social-card.png": "Vista previa de las pantallas de planificación, registro y análisis de Shiba",
        "today-screen-current.png": "Vista previa de la pantalla Today de Shiba",
        "strength-percentile.jpg": "Vista previa del análisis Strength Percentile de Shiba",
        "completion-heatmap.png": "Vista previa del mapa de calor de sesiones completadas en Shiba",
        "muscle-heatmap.png": "Vista previa del mapa muscular de Shiba",
        "shiba-favicon.png": "Icono de pesa rusa de Shiba"
    },
    fr: {
        "shiba-social-card.png": "Aperçu des écrans de planification, de suivi et d’analyse de Shiba",
        "today-screen-current.png": "Aperçu de l’écran Today de Shiba",
        "strength-percentile.jpg": "Aperçu de l’analyse Strength Percentile de Shiba",
        "completion-heatmap.png": "Aperçu de la carte de chaleur des séances terminées dans Shiba",
        "muscle-heatmap.png": "Aperçu de la carte musculaire de Shiba",
        "shiba-favicon.png": "Icône kettlebell de Shiba"
    },
    de: {
        "shiba-social-card.png": "Vorschau der Planungs-, Protokoll- und Analyseansichten von Shiba",
        "today-screen-current.png": "Vorschau der Today-Ansicht von Shiba",
        "strength-percentile.jpg": "Vorschau der Strength Percentile Analyse in Shiba",
        "completion-heatmap.png": "Vorschau der Abschluss-Heatmap in Shiba",
        "muscle-heatmap.png": "Vorschau der Muskel-Heatmap in Shiba",
        "shiba-favicon.png": "Kettlebell-Symbol von Shiba"
    },
    id: {
        "shiba-social-card.png": "Pratinjau layar perencanaan, pencatatan, dan analitik Shiba",
        "today-screen-current.png": "Pratinjau layar Today di Shiba",
        "strength-percentile.jpg": "Pratinjau analisis Strength Percentile di Shiba",
        "completion-heatmap.png": "Pratinjau heatmap penyelesaian latihan di Shiba",
        "muscle-heatmap.png": "Pratinjau heatmap otot di Shiba",
        "shiba-favicon.png": "Ikon kettlebell Shiba"
    },
    en: {
        "shiba-social-card.png": "Preview of Shiba planning, logging, and analytics screens",
        "today-screen-current.png": "Preview of the Shiba Today workout screen",
        "strength-percentile.jpg": "Preview of Shiba Strength Percentile analytics",
        "completion-heatmap.png": "Preview of the Shiba workout completion heatmap",
        "muscle-heatmap.png": "Preview of the Shiba muscle heatmap",
        "shiba-favicon.png": "Shiba kettlebell icon"
    }
};

function getStaticContentOgImageAlt(page = {}, locale = "ja", textLocale = "") {
    const dict = dictionary(locale);
    if (dict) {
        const screen = {
            "today-screen-current.png": "today",
            "strength-percentile.jpg": "shareCard",
            "muscle-heatmap.png": "heatmap"
        }[getStaticContentOgImageKey(page.ogImage)];
        if (screen) return "Shiba · " + dict.home["screens." + screen + ".alt"];
        return dict.nav.preview;
    }
    locale = baseLanguage(locale);
    textLocale = baseLanguage(textLocale);
    if (page.ogImageAlt) {
        return page.ogImageAlt;
    }

    const imageKey = getStaticContentOgImageKey(page.ogImage);
    const language = getStaticContentOgImageAltLocale(textLocale || page.textLocale || locale);
    const copy = STATIC_CONTENT_OG_IMAGE_ALT[language]?.[imageKey]
        || STATIC_CONTENT_OG_IMAGE_ALT.en[imageKey];

    return copy || page.heading || page.title || "";
}

function getStaticContentOgImageKey(image) {
    const value = String(image || "").split(/[?#]/)[0];
    if (value.includes("/assets/og/app/")) return "shiba-social-card.png";
    return value.slice(value.lastIndexOf("/") + 1);
}

function getStaticContentOgImageAltLocale(locale) {
    locale = baseLanguage(locale);
    const normalized = String(locale || "").toLowerCase();
    if (normalized === "zh-hant" || normalized === "zh-tw") return "zh-hant";
    if (normalized === "zh-hans" || normalized === "zh-cn") return "zh-hans";
    if (normalized.startsWith("en")) return "en";

    return STATIC_CONTENT_OG_IMAGE_ALT[normalized] ? normalized : "ja";
}

function getLocaleConfigs() {
    return [...localesByCode.values()];
}

const CATEGORY_LABELS_DE = {
    "whole-body-section": "Ganzkörper",
    "chest-section": "Brust",
    "back-section": "Rücken",
    "shoulder-section": "Schultern",
    "arm-section": "Arme",
    "leg-section": "Beine",
    "core-section": "Rumpf"
};

const CATEGORY_ALIASES_DE = {
    "whole-body-section": ["Ganzkörperübungen", "BIG3 / Ganzkörper"],
    "chest-section": ["Brustübungen", "Brustmuskel"],
    "back-section": ["Rückenübungen", "Latissimus"],
    "shoulder-section": ["Schulterübungen", "Deltamuskel"],
    "arm-section": ["Armübungen", "Bizeps", "Trizeps"],
    "leg-section": ["Beinübungen", "Unterkörper"],
    "core-section": ["Rumpfübungen", "Bauchmuskeln", "Core"]
};

const CATEGORY_DEFAULT_TAGS_DE = {
    "whole-body-section": ["Ganzkörper", "Krafttraining"],
    "chest-section": ["Brust", "Drücken"],
    "back-section": ["Rücken", "Ziehen"],
    "shoulder-section": ["Schultern", "Schulterdrücken"],
    "arm-section": ["Arme", "Curls"],
    "leg-section": ["Beine", "Kniebeuge"],
    "core-section": ["Rumpf", "Bauchmuskeln"]
};

const MUSCLE_GROUPS_DE = {
    "グリップ": "Griff",
    "主働筋": "Zielmuskulatur",
    "主動筋": "Zielmuskulatur",
    "副働筋": "Sekundäre Muskeln",
    "副動筋": "Sekundäre Muskeln",
    "安定筋": "Stabilisatoren"
};

const MUSCLES_DE = {
    "なし": "Keine",
    "ハムストリングス": "Hamstrings",
    "三角筋": "Deltamuskel",
    "上腕三頭筋": "Trizeps",
    "上腕二頭筋": "Bizeps",
    "下腿三頭筋": "Wadenmuskulatur",
    "僧帽筋": "Trapezmuskel",
    "内転筋群": "Adduktoren",
    "前脛骨筋": "Tibialis anterior",
    "前腕伸筋群": "Unterarmstrecker",
    "前腕屈筋群": "Unterarmbeuger",
    "外腹斜筋": "Äußere schräge Bauchmuskeln",
    "大円筋": "Teres major",
    "大胸筋": "Brustmuskel",
    "大胸筋上部": "Oberer Brustmuskel",
    "大胸筋下部": "Unterer Brustmuskel",
    "大腿四頭筋": "Quadrizeps",
    "大臀筋": "Gluteus maximus",
    "広背筋": "Latissimus",
    "棘上筋": "Supraspinatus",
    "棘下筋": "Infraspinatus",
    "胸鎖乳突筋": "Sternocleidomastoideus",
    "脊柱起立筋": "Rückenstrecker",
    "腹直筋": "Gerader Bauchmuskel"
};

const EQUIPMENT_TAGS_DE = {
    BIG3: "BIG3",
    "ケーブル": "Kabelzug",
    "スミスマシン": "Smith-Maschine",
    "ダンベル": "Kurzhantel",
    "バーベル": "Langhantel",
    "マシン": "Maschine",
    "自重": "Körpergewicht"
};

const EXACT_EXERCISE_NAMES_DE = {
    "ab-wheel-rollout": "Bauchroller",
    "archer-push-up": "Bogenschützen-Liegestütze",
    "arnold-press": "Arnold Press",
    "back-extension": "Rückenstrecken",
    "bench-dips": "Bank-Dips",
    "bench-pin-press": "Pin Press auf der Bank",
    "bench-press": "Bankdrücken",
    "bench-pull": "Bankziehen",
    "bent-arm-barbell-pullover": "Langhantel-Pullover mit gebeugten Armen",
    "bent-over-dumbbell-row": "Vorgebeugtes Kurzhantelrudern",
    "bent-over-row": "Vorgebeugtes Rudern",
    "bicycle-crunch": "Bicycle Crunches",
    "bodyweight-calf-raise": "Wadenheben mit Körpergewicht",
    "bodyweight-squat": "Kniebeuge mit Körpergewicht",
    "box-squat": "Box Squat",
    "bulgarian-split-squat": "Bulgarische Split-Kniebeuge",
    "burpee-jump": "Burpees",
    "cable-biceps-curl": "Bizepscurls am Kabelzug",
    "cable-crunch": "Cable Crunches",
    "cable-external-rotation": "Außenrotation am Kabelzug",
    "cable-fly": "Kabel-Flys",
    "cable-hammer-curl": "Hammer Curls am Kabelzug",
    "cable-kickback": "Kickbacks am Kabelzug",
    "cable-lateral-raise": "Seitheben am Kabelzug",
    "cable-leg-extension": "Beinstrecken am Kabelzug",
    "cable-overhead-extension": "Überkopf-Trizepsstrecken am Kabelzug",
    "cable-pull-through": "Pull-through am Kabelzug",
    "cable-reverse-fly": "Reverse Flys am Kabelzug",
    "cable-shrug": "Shrugs am Kabelzug",
    "cable-upright-row": "Aufrechtes Rudern am Kabelzug",
    "cable-woodchopper": "Woodchopper am Kabelzug",
    "cheat-curl": "Cheat Curl",
    "chest-press": "Brustpresse",
    "chest-supported-dumbbell-row": "Brustgestütztes Kurzhantelrudern",
    "chin-up": "Klimmzüge im Untergriff",
    "clap-pull-up": "Klimmzüge mit Klatschen",
    "clean": "Clean",
    "clean-and-jerk": "Clean and Jerk",
    "clean-and-press": "Clean and Press",
    "clean-high-pull": "Clean High Pull",
    "clean-pull": "Clean Pull",
    "close-grip-bench-press": "Enges Bankdrücken",
    "close-grip-dumbbell-bench-press": "Enges Kurzhantel-Bankdrücken",
    "close-grip-incline-bench-press": "Enges Schrägbankdrücken",
    "close-grip-lat-pulldown": "Enger Latzug",
    "close-grip-push-up": "Enge Liegestütze",
    "crunch": "Crunches",
    "deadlift": "Kreuzheben",
    "decline-bench-press": "Negativbankdrücken",
    "decline-crunch": "Decline Crunches",
    "decline-dumbbell-bench-press": "Kurzhantel-Negativbankdrücken",
    "decline-dumbbell-fly": "Kurzhantel-Flys auf der Negativbank",
    "decline-push-up": "Negative Liegestütze",
    "decline-sit-up": "Decline Sit-ups",
    "deficit-deadlift": "Defizit-Kreuzheben",
    "diamond-push-up": "Diamant-Liegestütze",
    "dips": "Dips",
    "donkey-calf-raise": "Donkey Wadenheben",
    "dumbbell-bench-press": "Kurzhantel-Bankdrücken",
    "dumbbell-bench-pull": "Kurzhantel-Bankziehen",
    "dumbbell-bulgarian-split-squat": "Kurzhantel-Bulgarian Split Squat",
    "dumbbell-calf-raise": "Kurzhantel-Wadenheben",
    "dumbbell-clean-and-press": "Kurzhantel-Clean and Press",
    "dumbbell-concentration-curl": "Kurzhantel-Konzentrationscurl",
    "dumbbell-curl": "Kurzhantel-Curl",
    "dumbbell-deadlift": "Kurzhantel-Kreuzheben",
    "dumbbell-external-rotation": "Kurzhantel-Außenrotation",
    "dumbbell-face-pull": "Kurzhantel-Face Pull",
    "dumbbell-floor-press": "Kurzhantel-Floor Press",
    "dumbbell-fly": "Kurzhantel-Flys",
    "dumbbell-front-raise": "Kurzhantel-Frontheben",
    "dumbbell-front-squat": "Kurzhantel-Frontkniebeuge",
    "dumbbell-hang-clean": "Kurzhantel-Hang Clean",
    "dumbbell-high-pull": "Kurzhantel-High Pull",
    "dumbbell-incline-y-raise": "Kurzhantel-Y-Raise auf der Schrägbank",
    "dumbbell-lateral-raise": "Kurzhantel-Seitheben",
    "dumbbell-lunge": "Kurzhantel-Ausfallschritt",
    "dumbbell-pullover": "Kurzhantel-Pullover",
    "dumbbell-push-press": "Kurzhantel-Push Press",
    "dumbbell-reverse-curl": "Kurzhantel-Reverse Curl",
    "dumbbell-reverse-fly": "Kurzhantel-Reverse Fly",
    "dumbbell-reverse-wrist-curl": "Kurzhantel-Reverse Wrist Curl",
    "dumbbell-romanian-deadlift": "Kurzhantel-rumänisches Kreuzheben",
    "dumbbell-row": "Kurzhantelrudern",
    "dumbbell-shoulder-press": "Kurzhantel-Schulterdrücken",
    "dumbbell-shrug": "Kurzhantel-Shrug",
    "dumbbell-side-bend": "Kurzhantel-Seitbeuge",
    "dumbbell-snatch": "Kurzhantel-Snatch",
    "dumbbell-split-squat": "Kurzhantel-Split Squat",
    "dumbbell-squat": "Kurzhantel-Kniebeuge",
    "dumbbell-thruster": "Kurzhantel-Thruster",
    "dumbbell-triceps-extension": "Kurzhantel-Trizepsstrecken",
    "dumbbell-kickback": "Kurzhantel-Trizeps-Kickback",
    "dumbbell-upright-row": "Kurzhantel-Aufrechtes Rudern",
    "dumbbell-walking-calf-raise": "Kurzhantel-Wadenheben im Gehen",
    "dumbbell-wrist-curl": "Kurzhantel-Wrist Curl",
    "dumbbell-z-press": "Kurzhantel-Z-Press",
    "ez-bar-curl": "SZ-Stangen-Curl",
    "face-pull": "Face Pull",
    "floor-press": "Floor Press",
    "flutter-kicks": "Flutter Kicks",
    "front-squat": "Frontkniebeuge",
    "glute-bridge": "Glute Bridge",
    "glute-ham-raise": "Glute-Ham Raise",
    "glute-kickback": "Glute Kickback",
    "goblet-squat": "Goblet Squat",
    "good-morning": "Good Morning",
    "hack-squat": "Hack Squat",
    "half-squat": "Halbe Kniebeuge",
    "hammer-curl": "Hammer Curl",
    "handstand-push-up": "Handstand-Liegestütze",
    "hang-clean": "Hang Clean",
    "hang-power-clean": "Hang Power Clean",
    "hang-snatch": "Hang Snatch",
    "hanging-knee-raise": "Hängendes Knieheben",
    "hanging-leg-raise": "Hängendes Beinheben",
    "hex-bar-deadlift": "Hex-Bar-Kreuzheben",
    "hex-bar-shrug": "Hex-Bar-Shrug",
    "high-pulley-crunch": "Crunches am hohen Kabelzug",
    "hip-abduction": "Hüftabduktion",
    "hip-adduction": "Hüftadduktion",
    "hip-extension": "Hüftstrecken",
    "hip-thrust": "Hip Thrust",
    "horizontal-leg-press": "Horizontale Beinpresse",
    "incline-bench-press": "Schrägbankdrücken",
    "incline-cable-curl": "Schrägbank-Curl am Kabelzug",
    "incline-dumbbell-bench-press": "Kurzhantel-Schrägbankdrücken",
    "incline-dumbbell-curl": "Kurzhantel-Curl auf der Schrägbank",
    "incline-dumbbell-fly": "Kurzhantel-Flys auf der Schrägbank",
    "incline-hammer-curl": "Hammer Curl auf der Schrägbank",
    "incline-push-up": "Erhöhte Liegestütze",
    "inverted-row": "Inverted Row",
    "jefferson-deadlift": "Jefferson-Kreuzheben",
    "jefferson-squat": "Jefferson-Kniebeuge",
    "jm-press": "JM Press",
    "jumping-jack": "Hampelmann",
    "landmine-press": "Landmine Press",
    "landmine-squat": "Landmine Squat",
    "lat-pulldown": "Latzug",
    "leg-extension": "Beinstrecker",
    "log-press": "Log Press",
    "lunge": "Ausfallschritt",
    "lying-cable-curl": "Liegender Kabelcurl",
    "lying-dumbbell-triceps-extension": "Liegendes Kurzhantel-Trizepsstrecken",
    "lying-leg-curl": "Liegender Beinbeuger",
    "lying-leg-raise": "Liegendes Beinheben",
    "skull-crusher": "Liegendes Trizepsstrecken",
    "machine-back-extension": "Rückenstrecken an der Maschine",
    "machine-biceps-curl": "Bizepscurls an der Maschine",
    "machine-calf-raise": "Wadenheben an der Maschine",
    "machine-chest-fly": "Butterfly",
    "machine-lateral-raise": "Seitheben an der Maschine",
    "machine-reverse-fly": "Reverse Fly an der Maschine",
    "machine-row": "Rudern an der Maschine",
    "machine-seated-crunch": "Sitzende Crunches an der Maschine",
    "machine-shoulder-press": "Schulterpresse",
    "machine-shrug": "Shrug an der Maschine",
    "machine-triceps-extension": "Trizepsstrecken an der Maschine",
    "meadows-row": "Meadows Row",
    "military-press": "Military Press",
    "mountain-climber": "Mountain Climbers",
    "muscle-snatch": "Muscle Snatch",
    "muscle-up": "Muscle-ups",
    "neck-curl": "Nackencurl",
    "neck-extension": "Nackenstrecken",
    "neutral-grip-pull-up": "Klimmzüge im neutralen Griff",
    "nordic-hamstring-curl": "Nordic Hamstring Curl",
    "overhead-squat": "Überkopfkniebeuge",
    "pendlay-row": "Pendlay Row",
    "pike-push-up": "Pike Push-ups",
    "pistol-squat": "Pistol Squat",
    "power-clean": "Power Clean",
    "power-snatch": "Power Snatch",
    "preacher-curl": "Scottcurl",
    "pull-up": "Klimmzüge",
    "push-jerk": "Push Jerk",
    "push-press": "Push Press",
    "push-up": "Liegestütze",
    "rack-pull": "Rack Pull",
    "renegade-row": "Renegade Row",
    "reverse-barbell-curl": "Reverse Curl mit Langhantel",
    "reverse-crunch": "Reverse Crunches",
    "reverse-grip-bench-press": "Bankdrücken im Untergriff",
    "reverse-grip-lat-pulldown": "Latzug im Untergriff",
    "reverse-grip-pushdown": "Trizepsdrücken im Untergriff",
    "reverse-hyperextension": "Reverse Hyperextension",
    "reverse-lunge": "Rückwärts-Ausfallschritt",
    "reverse-wrist-curl": "Reverse Wrist Curl",
    "ring-dips": "Ring-Dips",
    "ring-muscle-up": "Ring Muscle-ups",
    "roman-chair-side-bend": "Seitbeuge auf der Römischen Bank",
    "romanian-deadlift": "Rumänisches Kreuzheben",
    "russian-twist": "Russian Twist",
    "safety-bar-squat": "Safety-Bar-Kniebeuge",
    "scissor-kicks": "Scissor Kicks",
    "seated-cable-row": "Sitzendes Kabelrudern",
    "seated-calf-raise": "Sitzendes Wadenheben",
    "seated-dips-machine": "Sitzende Dip-Maschine",
    "seated-dumbbell-curl": "Sitzender Kurzhantel-Curl",
    "seated-dumbbell-shoulder-press": "Sitzendes Kurzhantel-Schulterdrücken",
    "seated-dumbbell-french-press": "Sitzendes Kurzhantel-Trizepsstrecken",
    "seated-leg-curl": "Sitzender Beinbeuger",
    "seated-shoulder-press": "Sitzendes Schulterdrücken",
    "shoulder-pin-press": "Schulter-Pin-Press",
    "shoulder-press": "Schulterdrücken",
    "side-crunch": "Seitliche Crunches",
    "side-leg-raise": "Seitliches Beinheben",
    "side-lunge": "Seitlicher Ausfallschritt",
    "single-leg-deadlift": "Einbeiniges Kreuzheben",
    "single-leg-dumbbell-deadlift": "Einbeiniges Kurzhantel-Kreuzheben",
    "single-leg-press": "Einbeinige Beinpresse",
    "single-leg-romanian-deadlift": "Einbeiniges rumänisches Kreuzheben",
    "single-leg-seated-calf-raise": "Einbeiniges sitzendes Wadenheben",
    "single-leg-squat": "Einbeinige Kniebeuge",
    "sissy-squat": "Sissy Squat",
    "sit-up": "Sit-ups",
    "sled-leg-press": "Beinpresse am Schlitten",
    "sled-press-calf-raise": "Wadenheben an der Schlittenpresse",
    "smith-machine-bench-press": "Bankdrücken an der Smith-Maschine",
    "smith-machine-shrug": "Shrug an der Smith-Maschine",
    "smith-machine-squat": "Kniebeuge an der Smith-Maschine",
    "snatch-deadlift": "Snatch-Kreuzheben",
    "snatch-pull": "Snatch Pull",
    "snatch": "Snatch",
    "spider-curl": "Spider Curl",
    "split-jerk": "Split Jerk",
    "split-squat": "Split Squat",
    "spoto-press": "Spoto Press",
    "squat-jump": "Kniebeugensprung",
    "squat-thrust": "Squat Thrust",
    "squat": "Kniebeuge",
    "standing-cable-crunch": "Stehende Cable Crunches",
    "standing-leg-curl": "Stehender Beinbeuger",
    "stiff-leg-deadlift": "Kreuzheben mit gestreckten Beinen",
    "straight-arm-pulldown": "Straight-Arm Pulldown",
    "strict-curl": "Strict Curl",
    "sumo-deadlift": "Sumo-Kreuzheben",
    "sumo-squat": "Sumo-Kniebeuge",
    "superman": "Superman",
    "t-bar-row": "T-Bar Rudern",
    "tate-press": "Tate Press",
    "thruster": "Thruster",
    "toes-to-bar": "Toes-to-Bar",
    "barbell-french-press": "Trizepsstrecken",
    "triceps-pushdown": "Trizepsdrücken",
    "triceps-rope-pushdown": "Trizepsdrücken mit Seil",
    "upright-row": "Aufrechtes Rudern",
    "vertical-leg-press": "Vertikale Beinpresse",
    "viking-press": "Viking Press",
    "walking-lunge": "Walking Lunge",
    "wall-ball": "Wall Ball",
    "wide-grip-bench-press": "Bankdrücken mit weitem Griff",
    "wrist-curl": "Wrist Curl",
    "yates-row": "Yates Row",
    "z-press": "Z-Press",
    "zercher-deadlift": "Zercher-Kreuzheben",
    "zercher-squat": "Zercher-Kniebeuge",
    "zottman-curl": "Zottman Curl"
};

const PHRASE_NAME_PARTS_DE = {
    "ab-wheel": "Bauchroller",
    "back-extension": "Rückenstrecken",
    "bench-dips": "Bank-Dips",
    "bench-press": "Bankdrücken",
    "bench-pull": "Bankziehen",
    "bent-arm": "mit gebeugten Armen",
    "bent-over": "vorgebeugt",
    "behind-the-back": "hinter dem Rücken",
    "behind-the-neck": "hinter dem Kopf",
    "bicep-curl": "Bizepscurl",
    "bodyweight": "mit Körpergewicht",
    "bulgarian-split-squat": "Bulgarian Split Squat",
    "calf-raise": "Wadenheben",
    "chest-fly": "Brust-Fly",
    "chest-press": "Brustpresse",
    "chest-supported": "brustgestützt",
    "clean-and-jerk": "Clean and Jerk",
    "clean-and-press": "Clean and Press",
    "clean-high-pull": "Clean High Pull",
    "clean-pull": "Clean Pull",
    "close-grip": "enger Griff",
    "concentration-curl": "Konzentrationscurl",
    "decline": "negativ",
    "deficit": "Defizit",
    "ez-bar": "SZ-Stange",
    "external-rotation": "Außenrotation",
    "face-pull": "Face Pull",
    "front-raise": "Frontheben",
    "front-squat": "Frontkniebeuge",
    "glute-bridge": "Glute Bridge",
    "glute-ham-raise": "Glute-Ham Raise",
    "glute-kickback": "Glute Kickback",
    "goblet-squat": "Goblet Squat",
    "hack-squat": "Hack Squat",
    "hammer-curl": "Hammer Curl",
    "hang-clean": "Hang Clean",
    "hang-power-clean": "Hang Power Clean",
    "hang-snatch": "Hang Snatch",
    "hanging-knee-raise": "hängendes Knieheben",
    "hanging-leg-raise": "hängendes Beinheben",
    "hex-bar": "Hex-Bar",
    "high-pulley": "hoher Kabelzug",
    "hip-abduction": "Hüftabduktion",
    "hip-adduction": "Hüftadduktion",
    "hip-extension": "Hüftstrecken",
    "hip-thrust": "Hip Thrust",
    "incline-bench-press": "Schrägbankdrücken",
    "incline-push-up": "erhöhte Liegestütze",
    "inverted-row": "Inverted Row",
    "lat-pulldown": "Latzug",
    "lateral-raise": "Seitheben",
    "leg-curl": "Beinbeuger",
    "leg-extension": "Beinstrecker",
    "leg-press": "Beinpresse",
    "leg-raise": "Beinheben",
    "machine-seated-crunch": "sitzende Crunches an der Maschine",
    "muscle-snatch": "Muscle Snatch",
    "muscle-up": "Muscle-ups",
    "neck-curl": "Nackencurl",
    "neck-extension": "Nackenstrecken",
    "neutral-grip": "neutraler Griff",
    "nordic-hamstring-curl": "Nordic Hamstring Curl",
    "one-arm": "einarmig",
    "one-arm-triceps-pushdown": "einarmiger Pulldown",
    "overhead-squat": "Überkopfkniebeuge",
    "pin-press": "Pin Press",
    "pull-through": "Pull-through",
    "pull-up": "Klimmzüge",
    "push-jerk": "Push Jerk",
    "push-press": "Push Press",
    "push-up": "Liegestütze",
    "rack-pull": "Rack Pull",
    "reverse-fly": "Reverse Fly",
    "reverse-grip": "Untergriff",
    "reverse-hyperextension": "Reverse Hyperextension",
    "reverse-wrist-curl": "Reverse Wrist Curl",
    "romanchair": "Römische Bank",
    "romanian-deadlift": "rumänisches Kreuzheben",
    "safety-bar": "Safety Bar",
    "scissor-kicks": "Scissor Kicks",
    "seated-cable-row": "sitzendes Kabelrudern",
    "shoulder-press": "Schulterdrücken",
    "side-bend": "Seitbeuge",
    "side-crunch": "seitliche Crunches",
    "side-leg-raise": "seitliches Beinheben",
    "single-leg": "einbeinig",
    "sit-up": "Sit-ups",
    "smith-machine": "Smith-Maschine",
    "split-jerk": "Split Jerk",
    "split-squat": "Split Squat",
    "squat-jump": "Kniebeugensprung",
    "squat-thrust": "Squat Thrust",
    "stiff-leg-deadlift": "Kreuzheben mit gestreckten Beinen",
    "straight-arm": "mit gestreckten Armen",
    "t-bar": "T-Bar",
    "toes-to-bar": "Toes-to-Bar",
    "barbell-french-press": "Trizepsstrecken",
    "triceps-pushdown": "Trizepsdrücken",
    "tricep-rope": "Trizepsseil",
    "upright-row": "aufrechtes Rudern",
    "wall-ball": "Wall Ball",
    "wide-grip": "weiter Griff",
    "wrist-curl": "Wrist Curl",
    "y-raise": "Y-Raise"
};

const TOKEN_NAME_PARTS_DE = {
    abduction: "Abduktion",
    adduction: "Adduktion",
    archer: "Bogenschütze",
    arnold: "Arnold",
    back: "Rücken",
    bar: "Stange",
    barbell: "Langhantel",
    bench: "Bank",
    bicycle: "Bicycle",
    bicep: "Bizeps",
    box: "Box",
    cable: "Kabelzug",
    calf: "Wade",
    cheat: "Cheat",
    clean: "Clean",
    crunches: "Crunches",
    curl: "Curl",
    deadlift: "Kreuzheben",
    diamond: "Diamant",
    dips: "Dips",
    donkey: "Donkey",
    dumbbell: "Kurzhantel",
    extension: "Strecken",
    fly: "Fly",
    floor: "Floor",
    flutter: "Flutter",
    front: "Front",
    glute: "Glute",
    good: "Good",
    hamstring: "Hamstring",
    handstand: "Handstand",
    half: "halb",
    high: "High",
    horizontal: "horizontal",
    incline: "Schrägbank",
    jefferson: "Jefferson",
    jm: "JM",
    kickback: "Kickback",
    landmine: "Landmine",
    lateral: "Seitheben",
    log: "Log",
    lunge: "Ausfallschritt",
    lying: "liegend",
    machine: "Maschine",
    meadows: "Meadows",
    military: "Military",
    mountain: "Mountain",
    one: "ein",
    overhead: "Überkopf",
    paused: "pausiert",
    pendlay: "Pendlay",
    pike: "Pike",
    pin: "Pin",
    pistol: "Pistol",
    power: "Power",
    preacher: "Scott",
    press: "Press",
    pulldown: "Pulldown",
    pull: "Pull",
    pullover: "Pullover",
    raise: "Heben",
    renegade: "Renegade",
    reverse: "Reverse",
    ring: "Ring",
    roller: "Roller",
    row: "Rudern",
    seated: "sitzend",
    shrug: "Shrug",
    sissy: "Sissy",
    sled: "Schlitten",
    snatch: "Snatch",
    spider: "Spider",
    spoto: "Spoto",
    squat: "Kniebeuge",
    standing: "stehend",
    strict: "Strict",
    sumo: "Sumo",
    superman: "Superman",
    tate: "Tate",
    thruster: "Thruster",
    tricep: "Trizeps",
    vertical: "vertikal",
    viking: "Viking",
    walking: "Walking",
    yates: "Yates",
    zercher: "Zercher",
    zottman: "Zottman",
    z: "Z"
};

const JAPANESE_TO_GERMAN_TEXT = [
    ["その他のワークアウト", "Weitere Übungen"],
    ["ワークアウトデータベース", "Krafttraining-Datenbank"],
    ["鍛えられる筋肉", "Zielmuskulatur"],
    ["テーブルの見方", "Tabellenhinweise"],
    ["世界記録", "Weltrekord"],
    ["公式記録", "Offizieller Rekord"],
    ["プライバシーポリシー", "Datenschutzerklärung"],
    ["お問い合わせ", "Kontakt"],
    ["リンク", "Links"],
    ["言語", "Sprache"],
    ["男性・体重別", "Männer nach Körpergewicht"],
    ["女性・体重別", "Frauen nach Körpergewicht"],
    ["男性・年齢別", "Männer nach Alter"],
    ["女性・年齢別", "Frauen nach Alter"],
    ["平均レップ数", "Durchschnittliche Wiederholungen"],
    ["基準レップ数", "Wiederholungsstandards"],
    ["平均重量", "Durchschnittsgewicht"],
    ["基準重量", "Kraftstandards"],
    ["レップ数", "Wiederholungen"],
    ["体重別", "Nach Körpergewicht"],
    ["年齢別", "Nach Alter"],
    ["レベル", "Level"],
    ["グループ", "Gruppe"],
    ["データ", "Daten"],
    ["説明", "Beschreibung"],
    ["分布", "Verteilung"],
    ["体重", "Körpergewicht"],
    ["年齢", "Alter"],
    ["男性", "Männer"],
    ["女性", "Frauen"],
    ["筋肉", "Muskeln"],
    ["重量", "Gewicht"],
    ["基礎", "Einsteiger"],
    ["初級", "Anfänger"],
    ["中級", "Fortgeschrittene"],
    ["上級", "Erfahrene"],
    ["プロ", "Elite"],
    ["上位", "Top"],
    ["下位", "Untere"],
    ["正しいフォームを身につけ、1か月以上継続してトレーニングに励む。", "Beherrscht die saubere Technik und trainiert seit mindestens 1 Monat regelmäßig."],
    ["6か月以上継続的にトレーニングに励む。", "Trainiert seit mindestens 6 Monaten regelmäßig."],
    ["２年以上継続的にトレーニングに励む。", "Trainiert seit mindestens 2 Jahren regelmäßig."],
    ["5年以上継続的にトレーニングに励む。", "Trainiert seit mehr als 5 Jahren regelmäßig."],
    ["5年以上当該メニューを専門にトレーニング。", "Trainiert diese Übung seit mehr als 5 Jahren gezielt."],
    ["注：", "Hinweis: "]
].sort((left, right) => right[0].length - left[0].length);

function getGeneratedLocales() {
    const locales = getLocaleConfigs().filter((locale) => locale.generated);
    const filter = process.env.SHIBA_LOCALE_FILTER
        ? new Set(process.env.SHIBA_LOCALE_FILTER.split(",").map((code) => code.trim()).filter(Boolean))
        : null;

    return filter ? locales.filter((locale) => filter.has(locale.code)) : locales;
}

function getLocaleConfig(localeCode = "ja") {
    const locale = localesByCode.get(localeCode);
    if (!locale) throw new Error(`Unknown website locale ${localeCode}`);
    return locale;
}

function isGeneratedLocale(localeCode) {
    return Boolean(localesByCode.get(localeCode)?.generated);
}

function getOgLocale(localeCode) {
    return getLocaleConfig(localeCode)?.ogLocale || "ja_JP";
}

function buildOutputPath(file, localeCode = "ja") {
    const locale = getLocaleConfig(localeCode);
    const outputDir = locale.outputDir;
    return outputDir ? join(ROOT, outputDir, file) : join(ROOT, file);
}

function buildStaticFileEntries(files, localeCodes = getGeneratedLocales().map((locale) => locale.code)) {
    return localeCodes.flatMap((localeCode) => {
        return files.map((file) => ({
            file,
            locale: localeCode,
            relativePath: getLocaleConfig(localeCode).outputDir ? `${getLocaleConfig(localeCode).outputDir}/${file}` : file,
            path: buildOutputPath(file, localeCode)
        }));
    });
}

function assetPrefix(localeCode = "ja") {
    return getLocaleConfig(localeCode).outputDir ? ".." : ".";
}

function assetHref(file, localeCode = "ja") {
    const prefix = assetPrefix(localeCode);
    const normalized = file.replace(/^\.?\/?assets\//, "");
    return `${prefix}/assets/${normalized}`;
}

function stylesheetHref(file, localeCode = "ja") {
    if (/^https?:\/\//.test(file)) {
        return file;
    }

    return getLocaleConfig(localeCode).outputDir ? `../${file}` : file;
}

function pageHref(file) {
    return file;
}

function absoluteUrlForFile(file, localeCode = "ja") {
    const locale = getLocaleConfig(localeCode);
    const route = file === "index.html" ? locale.routePrefix : joinRoute(locale.routePrefix, file);
    return `${locale.origin}${route}`;
}

function buildAlternateUrls(file) {
    return Object.fromEntries(getLocaleConfigs().map((locale) => {
        return [locale.code, absoluteUrlForFile(file, locale.code)];
    }));
}

function languageAlternates(file) {
    return getGeneratedLocales().map((locale) => ({
        ...locale,
        href: absoluteUrlForFile(file, locale.code)
    }));
}

function localizeStaticPage(page, localeCode = "ja") {
    return translatePage(page, localeCode);
}

function getUiText(localeCode, key) {
    const dict = dictionary(localeCode);
    if (!dict) return region(localeCode)?.nav?.[key] || UI_TEXT[baseLanguage(localeCode)]?.[key] || key;
    const text = dict.nav[key] || ({
        exerciseLibrary: dict.interface.library, about: dict.about.heading, moreWorkouts: dict.exercises.libraryHeading,
        data: dict.methodology.heading, muscles: dict.interface.area, group: dict.nav.categories
    })[key];
    if (!text) throw new Error(`Missing UI label: ${localeCode} / ${key}`);
    return text;
}

function getCategoryLabels(localeCode) {
    const terms = translatedTerms(localeCode);
    if (terms) return terms.categories;
    localeCode = baseLanguage(localeCode);
    if (localeCode === "ko") return CATEGORY_LABELS_KO;
    if (localeCode === "zh-hant") return CATEGORY_LABELS_ZH_HANT;
    if (localeCode === "zh-hans") return CATEGORY_LABELS_ZH_HANS;
    if (localeCode === "es") return CATEGORY_LABELS_ES;
    if (localeCode === "fr") return CATEGORY_LABELS_FR;
    if (localeCode === "de") return CATEGORY_LABELS_DE;
    if (localeCode === "id") return CATEGORY_LABELS_ID;
    if (localeCode === "pt-br") return CATEGORY_LABELS_PT_BR;
    if (localeCode === "en") return CATEGORY_LABELS_EN;
    return null;
}

function getCategoryAliases(localeCode) {
    localeCode = baseLanguage(localeCode);
    if (localeCode === "ko") return CATEGORY_ALIASES_KO;
    if (localeCode === "zh-hant") return CATEGORY_ALIASES_ZH_HANT;
    if (localeCode === "zh-hans") return CATEGORY_ALIASES_ZH_HANS;
    if (localeCode === "es") return CATEGORY_ALIASES_ES;
    if (localeCode === "fr") return CATEGORY_ALIASES_FR;
    if (localeCode === "de") return CATEGORY_ALIASES_DE;
    if (localeCode === "id") return CATEGORY_ALIASES_ID;
    if (localeCode === "pt-br") return CATEGORY_ALIASES_PT_BR;
    if (localeCode === "en") return CATEGORY_ALIASES_EN;
    return {};
}

function getCategoryDefaultTags(localeCode) {
    localeCode = baseLanguage(localeCode);
    if (localeCode === "ko") return CATEGORY_DEFAULT_TAGS_KO;
    if (localeCode === "zh-hant") return CATEGORY_DEFAULT_TAGS_ZH_HANT;
    if (localeCode === "zh-hans") return CATEGORY_DEFAULT_TAGS_ZH_HANS;
    if (localeCode === "es") return CATEGORY_DEFAULT_TAGS_ES;
    if (localeCode === "fr") return CATEGORY_DEFAULT_TAGS_FR;
    if (localeCode === "de") return CATEGORY_DEFAULT_TAGS_DE;
    if (localeCode === "id") return CATEGORY_DEFAULT_TAGS_ID;
    if (localeCode === "pt-br") return CATEGORY_DEFAULT_TAGS_PT_BR;
    if (localeCode === "en") return CATEGORY_DEFAULT_TAGS_EN;
    return {};
}

function getEquipmentTags(localeCode) {
    const terms = translatedTerms(localeCode);
    if (terms) return terms.equipment;
    localeCode = baseLanguage(localeCode);
    if (localeCode === "ko") return EQUIPMENT_TAGS_KO;
    if (localeCode === "zh-hant") return EQUIPMENT_TAGS_ZH_HANT;
    if (localeCode === "zh-hans") return EQUIPMENT_TAGS_ZH_HANS;
    if (localeCode === "es") return EQUIPMENT_TAGS_ES;
    if (localeCode === "fr") return EQUIPMENT_TAGS_FR;
    if (localeCode === "de") return EQUIPMENT_TAGS_DE;
    if (localeCode === "id") return EQUIPMENT_TAGS_ID;
    if (localeCode === "pt-br") return EQUIPMENT_TAGS_PT_BR;
    if (localeCode === "en") return EQUIPMENT_TAGS_EN;
    return {};
}

function getCategoryNavItems(localeCode = "ja") {
    return CATEGORY_NAV.map((item) => ({
        id: item.id,
        label: getUiText(localeCode, item.key),
        icon: assetHref(item.icon, localeCode),
        alt: getUiText(localeCode, item.key),
        description: getCategoryDescription(item.id, localeCode)
    }));
}

function getCategoryLabel(sectionOrId, localeCode = "ja") {
    const localizedLabels = getCategoryLabels(localeCode);

    if (typeof sectionOrId === "string") {
        return localizedLabels?.[sectionOrId] || sectionOrId;
    }

    if (!sectionOrId) {
        return localizedLabels?.["whole-body-section"] || "全身";
    }

    if (localeCode !== "ja") {
        return sectionOrId.label?.[localeCode] || sectionOrId.titles?.[localeCode] || localizedLabels?.[sectionOrId.id] || sectionOrId.label?.ja || sectionOrId.titles?.ja || "";
    }

    return sectionOrId.label?.ja || sectionOrId.titles?.ja || sectionOrId.title || "";
}

function getCategoryDescription(sectionOrId, localeCode = "ja") {
    if (dictionary(localeCode)) return getCategoryLabel(sectionOrId, localeCode);
    localeCode = baseLanguage(localeCode);
    const id = typeof sectionOrId === "string" ? sectionOrId : sectionOrId?.id;
    const navItem = CATEGORY_NAV.find((item) => item.id === id);
    return navItem?.descriptions[localeCode] || (localeCode === "zh-hans" ? simplifyChineseText(navItem?.descriptions["zh-hant"] || "") : navItem?.descriptions.ja || "");
}

function getMeasurementCopy(kind = "weight", localeCode = "ja") {
    const dict = dictionary(localeCode);
    if (dict) return measurement(kind, dict);
    if (region(localeCode)) {
        const copy = getMeasurementCopy(kind, baseLanguage(localeCode));
        const overrides = region(localeCode).interface || {};
        return { ...copy, averageLabel: overrides[kind] || copy.averageLabel,
            standardsLabel: overrides[kind === "reps" ? "repGuide" : "weightGuide"] || copy.standardsLabel };
    }
    if (localeCode === "zh-hant") {
        if (kind === "reps") {
            return {
                averageLabel: "平均次數",
                standardsLabel: "標準次數",
                detailLabel: "次數",
                pageTerm: "次數",
                note: "表格中的數值是單組可完成次數的參考。"
            };
        }

        return {
            averageLabel: "平均重量",
            standardsLabel: "力量標準",
            detailLabel: "1RM",
            pageTerm: "重量",
            note: "表格中的數值是以 1RM 估算的參考。"
        };
    }

    if (localeCode === "zh-hans") {
        if (kind === "reps") {
            return {
                averageLabel: "平均次数",
                standardsLabel: "标准次数",
                detailLabel: "次数",
                pageTerm: "次数",
                note: "表格中的数值是单组可完成次数的参考。"
            };
        }

        return {
            averageLabel: "平均重量",
            standardsLabel: "力量标准",
            detailLabel: "1RM",
            pageTerm: "重量",
            note: "表格中的数值是按 1RM 估算的参考。"
        };
    }


    if (localeCode === "es") {
        if (kind === "reps") {
            return {
                averageLabel: "Repeticiones medias",
                standardsLabel: "Estándares de repeticiones",
                detailLabel: "Repeticiones",
                pageTerm: "Repeticiones",
                note: "Los valores de la tabla son una referencia de repeticiones posibles en una serie."
            };
        }

        return {
            averageLabel: "Peso medio",
            standardsLabel: "Estándares de fuerza",
            detailLabel: "1RM",
            pageTerm: "Peso",
            note: "Los valores de la tabla son estimaciones basadas en 1RM."
        };
    }

    if (localeCode === "fr") {
        if (kind === "reps") {
            return {
                averageLabel: "Répétitions moyennes",
                standardsLabel: "Standards de répétitions",
                detailLabel: "Répétitions",
                pageTerm: "Répétitions",
                note: "Les valeurs du tableau indiquent une estimation des répétitions possibles sur une série."
            };
        }

        return {
            averageLabel: "Poids moyen",
            standardsLabel: "Standards de force",
            detailLabel: "1RM",
            pageTerm: "Poids",
            note: "Les valeurs du tableau sont des estimations basées sur le 1RM."
        };
    }

    if (localeCode === "de") {
            if (kind === "reps") {
                return {
                    averageLabel: "Durchschnittliche Wiederholungen",
                    standardsLabel: "Wiederholungsstandards",
                    detailLabel: "Wiederholungen",
                    pageTerm: "Wiederholungen",
                    note: "Die Tabellenwerte sind Richtwerte für Wiederholungen, die in einem Satz möglich sind."
                };
            }

            return {
                averageLabel: "Durchschnittsgewicht",
                standardsLabel: "Kraftstandards",
                detailLabel: "1RM",
                pageTerm: "Gewicht",
                note: "Die Tabellenwerte sind Schätzwerte auf Basis des 1RM."
            };
        }

    if (localeCode === "id") {
        if (kind === "reps") {
            return {
                averageLabel: "Repetisi rata-rata",
                standardsLabel: "Standar repetisi",
                detailLabel: "Repetisi",
                pageTerm: "Repetisi",
                note: "Nilai pada tabel adalah referensi jumlah repetisi yang dapat dilakukan dalam satu set."
            };
        }

        return {
            averageLabel: "Berat rata-rata",
            standardsLabel: "Standar kekuatan",
            detailLabel: "1RM",
            pageTerm: "Berat",
            note: "Nilai pada tabel adalah estimasi berdasarkan 1RM."
        };
    }

    if (localeCode === "pt-br") {
        if (kind === "reps") {
            return {
                averageLabel: "Repetições médias",
                standardsLabel: "Padrões de repetições",
                detailLabel: "Repetições",
                pageTerm: "Repetições",
                note: "Os valores da tabela são referências de repetições possíveis em uma série."
            };
        }

        return {
            averageLabel: "Carga média",
            standardsLabel: "Padrões de força",
            detailLabel: "1RM",
            pageTerm: "Carga",
            note: "Os valores da tabela são estimativas baseadas em 1RM."
        };
    }

    if (localeCode === "en") {
        if (kind === "reps") {
            return {
                averageLabel: "Average reps",
                standardsLabel: "Rep standards",
                detailLabel: "Reps",
                pageTerm: "Reps",
                note: "The values in the table are reference rep counts for one set."
            };
        }

        return {
            averageLabel: "Average weight",
            standardsLabel: "Strength standards",
            detailLabel: "1RM",
            pageTerm: "Weight",
            note: "The values in the table are estimates based on 1RM."
        };
    }

    if (localeCode === "ko") {
        if (kind === "reps") {
            return {
                averageLabel: "평균 반복 횟수",
                standardsLabel: "기준 반복 횟수",
                detailLabel: "반복 횟수",
                pageTerm: "반복 횟수",
                note: "표의 수치는 한 세트에서 수행할 수 있는 반복 횟수의 기준입니다."
            };
        }

        return {
            averageLabel: "평균 중량",
            standardsLabel: "기준 중량",
            detailLabel: "1RM",
            pageTerm: "중량",
            note: "표의 수치는 1RM 기준 추정치입니다."
        };
    }

    if (kind === "reps") {
        return {
            averageLabel: "平均レップ数",
            standardsLabel: "基準レップ数",
            detailLabel: "レップ数",
            pageTerm: "レップ数",
            note: "表中の数値は1セットで行えるレップ数の目安です。"
        };
    }

    return {
        averageLabel: "平均重量",
        standardsLabel: "基準重量",
        detailLabel: "1RM",
        pageTerm: "重量",
        note: "表中の数値は1RMの目安です。"
    };
}

function getExerciseName(exerciseOrCard, localeCode = "ja") {
    const localized = exerciseName(exerciseOrCard.slug, localeCode);
    if (localized) return localized;
    localeCode = baseLanguage(localeCode);
    const label = exerciseNames[localeCode]?.[exerciseOrCard.slug];
    if (label) return label;
    if (localeCode === "zh-hant") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.["zh-hant"] || EXACT_EXERCISE_NAMES_ZH_HANT[slug] || inferTraditionalChineseExerciseName(slug);
    }

    if (localeCode === "zh-hans") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.["zh-hans"] || EXACT_EXERCISE_NAMES_ZH_HANS[slug] || inferSimplifiedChineseExerciseName(slug);
    }


    if (localeCode === "es") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.es || EXACT_EXERCISE_NAMES_ES[slug] || inferSpanishExerciseName(slug);
    }

    if (localeCode === "fr") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.fr || EXACT_EXERCISE_NAMES_FR[slug] || inferFrenchExerciseName(slug);
    }

    if (localeCode === "de") {
            const slug = exerciseOrCard.slug || "";
            return exerciseOrCard.names?.de || EXACT_EXERCISE_NAMES_DE[slug] || inferGermanExerciseName(slug);
        }

    if (localeCode === "id") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.id || EXACT_EXERCISE_NAMES_ID[slug] || inferIndonesianExerciseName(slug);
    }

    if (localeCode === "pt-br") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.["pt-br"] || exerciseOrCard.names?.en || inferEnglishExerciseName(slug);
    }

    if (localeCode === "en") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.en || inferEnglishExerciseName(slug);
    }

    if (localeCode === "ko") {
        const slug = exerciseOrCard.slug || "";
        return exerciseOrCard.names?.ko || EXACT_EXERCISE_NAMES_KO[slug] || inferKoreanExerciseName(slug);
    }

    return exerciseOrCard.names?.ja || exerciseOrCard.name || exerciseOrCard.slug || "";
}

function getExerciseTitleMetric(kind = "weight", localeCode = "ja") {
    const metrics = {
        ja: {
            reps: "平均・基準レップ",
            weight: "平均・基準重量"
        },
        en: {
            reps: "Rep standards",
            weight: "Strength standards"
        },
        es: {
            reps: "Reps",
            weight: "Fuerza"
        },
        "zh-hant": {
            reps: "次數標準",
            weight: "力量標準"
        },
        "zh-hans": {
            reps: "次数标准",
            weight: "力量标准"
        },
        de: {
            reps: "Wdh.-Werte",
            weight: "Kraftwerte"
        },
        fr: {
            reps: "Répétitions",
            weight: "Force"
        },
        id: {
            reps: "Repetisi",
            weight: "Standar"
        },
        "pt-br": {
            reps: "Repetições",
            weight: "Padrões de força"
        },
        ko: {
            reps: "반복 기준",
            weight: "중량 기준"
        }
    };

    const metricKind = kind === "reps" ? "reps" : "weight";
    return metrics[localeCode]?.[metricKind] || metrics.ja[metricKind];
}

function missingTerm(locale, text) {
    throw new Error(`Missing muscle term for ${locale}: ${text}`);
}

function getMuscleGroupLabel(label, localeCode = "ja") {
    const terms = translatedTerms(localeCode);
    if (terms) return terms.muscles[label] || missingTerm(localeCode, label);
    localeCode = baseLanguage(localeCode);
    if (localeCode === "zh-hant") {
        return MUSCLE_GROUPS_ZH_HANT[label] || label;
    }

    if (localeCode === "zh-hans") {
        return MUSCLE_GROUPS_ZH_HANS[label] || label;
    }


    if (localeCode === "es") {
        return MUSCLE_GROUPS_ES[label] || label;
    }

    if (localeCode === "fr") {
        return MUSCLE_GROUPS_FR[label] || label;
    }

    if (localeCode === "de") {
            return MUSCLE_GROUPS_DE[label] || label;
        }

    if (localeCode === "id") {
        return MUSCLE_GROUPS_ID[label] || label;
    }

    if (localeCode === "pt-br") {
        return MUSCLE_GROUPS_PT_BR[label] || label;
    }

    if (localeCode === "en") {
        return MUSCLE_GROUPS_EN[label] || label;
    }

    return localeCode === "ko" ? MUSCLE_GROUPS_KO[label] || label : label;
}

function getMuscleName(name, localeCode = "ja") {
    const terms = translatedTerms(localeCode);
    if (terms) return terms.muscles[name] || missingTerm(localeCode, name);
    localeCode = baseLanguage(localeCode);
    if (localeCode === "zh-hant") {
        return MUSCLES_ZH_HANT[name] || name;
    }

    if (localeCode === "zh-hans") {
        return MUSCLES_ZH_HANS[name] || name;
    }


    if (localeCode === "es") {
        return MUSCLES_ES[name] || name;
    }

    if (localeCode === "fr") {
        return MUSCLES_FR[name] || name;
    }

    if (localeCode === "de") {
            return MUSCLES_DE[name] || name;
        }

    if (localeCode === "id") {
        return MUSCLES_ID[name] || name;
    }

    if (localeCode === "pt-br") {
        return MUSCLES_PT_BR[name] || name;
    }

    if (localeCode === "en") {
        return MUSCLES_EN[name] || name;
    }

    return localeCode === "ko" ? MUSCLES_KO[name] || name : name;
}

function getLocalizedMuscleGroups(exercise, localeCode = "ja") {
    return (exercise.muscles || []).map((group) => ({
        label: getMuscleGroupLabel(group.label, localeCode),
        items: (group.items || []).map((item) => getMuscleName(item, localeCode))
    }));
}

function hasKoreanFinalConsonant(text) {
    const match = String(text || "").match(/[가-힣](?=[^가-힣]*$)/);
    if (!match) return false;
    return (match[0].charCodeAt(0) - 0xac00) % 28 !== 0;
}

function topicParticle(text) {
    return hasKoreanFinalConsonant(text) ? "은" : "는";
}

function objectParticle(text) {
    return hasKoreanFinalConsonant(text) ? "을" : "를";
}

function andParticle(text) {
    return hasKoreanFinalConsonant(text) ? "과" : "와";
}

function formatKoreanMeasurementPair(copy) {
    return `${copy.averageLabel}${andParticle(copy.averageLabel)} ${copy.standardsLabel}${objectParticle(copy.standardsLabel)}`;
}

function buildExerciseSummary(exercise, section, measurementKind, localeCode = "ja") {
    if (dictionary(localeCode) || region(localeCode)) {
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items || [];
        return [getExerciseName(exercise, localeCode), getUiText(localeCode, "musclesHeading"), muscles.join(", ")].join(" · ");
    }
    if (localeCode === "ja") {
        return exercise.metadata?.summary?.ja || "";
    }

    if (localeCode === "en") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "primary muscles";

        if (measurementKind === "reps") {
            return `${name} is a ${category.toLowerCase()} exercise focused on ${muscles}. You can review average reps and rep standards on one page.`;
        }

        return `${name} shows average weight and strength standards as a reference for ${category.toLowerCase()}. Primary muscles: ${muscles}.`;
    }

    if (localeCode === "es") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "músculos principales";

        if (measurementKind === "reps") {
            return `${name} es un ejercicio de ${category.toLowerCase()} centrado en ${muscles}. Puedes consultar las repeticiones medias y los estándares de repeticiones en una sola página.`;
        }

        return `${name} permite consultar el peso medio y los estándares de fuerza como referencia dentro de ${category.toLowerCase()}. Los músculos principales son ${muscles}.`;
    }

    if (localeCode === "zh-hant") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join("、") || "主要肌群";

        return measurementKind === "reps"
            ? `${name}是${category}中以${muscles}為主的訓練動作。你可以在同一頁查看平均次數與標準次數。`
            : `你可以查看${name}作為${category}代表動作的平均重量與力量標準。主要肌群為${muscles}。`;
    }

    if (localeCode === "zh-hans") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join("、") || "主要肌群";

        return measurementKind === "reps"
            ? `${name}是${category}中以${muscles}为主的训练动作。你可以在同一页查看平均次数与标准次数。`
            : `你可以查看${name}作为${category}代表动作的平均重量与力量标准。主要肌群为${muscles}。`;
    }

    if (localeCode === "de") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "Zielmuskulatur";

        if (measurementKind === "reps") {
            return `${name} ist eine Übung für den Bereich ${category} mit Schwerpunkt auf ${muscles}. Durchschnittliche Wiederholungen und Wiederholungsstandards findest du auf einer Seite.`;
        }

        return `Für ${name} kannst du Durchschnittsgewicht und Kraftstandards als Referenz für den Bereich ${category} vergleichen. Die Zielmuskulatur ist ${muscles}.`;
    }


    if (localeCode === "fr") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "muscles principaux";

        if (measurementKind === "reps") {
            return `${name} est un exercice de ${category.toLowerCase()} axé sur ${muscles}. Consulte les répétitions moyennes et les standards de répétitions sur une seule page.`;
        }

        return `${name} permet de consulter la charge moyenne et les standards de force comme repères pour ${category.toLowerCase()}. Les muscles principaux sont ${muscles}.`;
    }

    if (localeCode === "de") {
            const name = getExerciseName(exercise, localeCode);
            const category = getCategoryLabel(section || exercise.categoryId, localeCode);
            const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "Zielmuskulatur";

            if (measurementKind === "reps") {
                return `${name} ist eine Übung für den Bereich ${category} mit Schwerpunkt auf ${muscles}. Durchschnittliche Wiederholungen und Wiederholungsstandards findest du auf einer Seite.`;
            }

            return `Für ${name} kannst du Durchschnittsgewicht und Kraftstandards als Referenz für den Bereich ${category} vergleichen. Die Zielmuskulatur ist ${muscles}.`;
        }

    if (localeCode === "id") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "otot utama";

        if (measurementKind === "reps") {
            return `${name} adalah latihan ${category.toLowerCase()} yang berfokus pada ${muscles}. Repetisi rata-rata dan standar repetisi dapat dilihat dalam satu halaman.`;
        }

        return `${name} menampilkan berat rata-rata dan standar kekuatan sebagai referensi untuk kategori ${category.toLowerCase()}. Otot utama: ${muscles}.`;
    }

    if (localeCode === "pt-br") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "músculos principais";

        if (measurementKind === "reps") {
            return `${name} é um exercício de ${category.toLowerCase()} focado em ${muscles}. Você pode revisar repetições médias e padrões de repetições em uma página.`;
        }

        return `${name} mostra carga média e padrões de força como referência para ${category.toLowerCase()}. Músculos principais: ${muscles}.`;
    }

    const name = getExerciseName(exercise, localeCode);
    const category = getCategoryLabel(section || exercise.categoryId, localeCode);
    const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "주요 근육";

    if (measurementKind === "reps") {
        return `${name}${topicParticle(name)} ${category} 운동 중에서도 ${muscles}을 중심으로 단련하는 운동입니다. 평균 반복 횟수와 기준 반복 횟수를 한 페이지에서 확인할 수 있습니다.`;
    }

    return `${name}의 평균 중량과 기준 중량을 ${category} 대표 운동 기준으로 확인할 수 있습니다. 주동근은 ${muscles}입니다.`;
}

function buildExerciseDescription(exercise, section, measurementKind, localeCode = "ja") {
    if (dictionary(localeCode) || region(localeCode)) {
        return exerciseSynopsis(exercise, measurementKind, localeCode);
    }
    if (localeCode === "ja") {
        return exercise.metadata?.description?.ja || "";
    }

    if (localeCode === "en") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "primary muscles";

        if (measurementKind === "reps") {
            return `${name} is useful within ${category.toLowerCase()}, especially for bodyweight or low-load training. Compare average reps and rep standards while checking the stimulus for ${muscles}.`;
        }

        return `${name} is a representative ${category.toLowerCase()} exercise. It mainly uses ${muscles} and helps compare average weight, strength standards, and related exercises.`;
    }

    if (localeCode === "es") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "músculos principales";

        if (measurementKind === "reps") {
            return `${name} es una opción útil dentro de ${category.toLowerCase()}, especialmente para trabajo con peso corporal o baja carga. Compara repeticiones medias y estándares mientras revisas el estímulo en ${muscles}.`;
        }

        return `${name} es un ejercicio representativo de ${category.toLowerCase()}. Usa principalmente ${muscles} y permite comparar peso medio, estándares de fuerza y ejercicios relacionados.`;
    }

    if (localeCode === "zh-hant") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join("、") || "主要肌群";

        return measurementKind === "reps"
            ? `${name}適合用於${category}的自體重或低負重訓練。你可以比較平均次數、標準次數，並確認${muscles}的訓練刺激。`
            : `${name}是${category}的代表訓練動作，主要使用${muscles}，可同時比較平均重量、力量標準與相關動作。`;
    }

    if (localeCode === "zh-hans") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join("、") || "主要肌群";

        return measurementKind === "reps"
            ? `${name}适合用于${category}的自重或低负重训练。你可以比较平均次数、标准次数，并确认${muscles}的训练刺激。`
            : `${name}是${category}的代表训练动作，主要使用${muscles}，可同时比较平均重量、力量标准与相关动作。`;
    }

    if (localeCode === "de") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "Zielmuskulatur";

        if (measurementKind === "reps") {
            return `${name} passt gut in das Training für den Bereich ${category}, besonders bei Körpergewicht oder niedriger Last. Vergleiche durchschnittliche Wiederholungen, Standards und die Belastung für ${muscles}.`;
        }

        return `${name} ist eine typische Übung für den Bereich ${category}. Sie beansprucht vor allem ${muscles} und hilft beim Vergleich von Durchschnittsgewicht, Kraftstandards und verwandten Übungen.`;
    }


    if (localeCode === "fr") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "muscles principaux";

        if (measurementKind === "reps") {
            return `${name} est une option utile pour ${category.toLowerCase()}, surtout au poids du corps ou à faible charge. Compare les répétitions moyennes et les standards tout en vérifiant le travail sur ${muscles}.`;
        }

        return `${name} est un exercice représentatif pour ${category.toLowerCase()}. Il sollicite surtout ${muscles} et permet de comparer charge moyenne, standards de force et exercices liés.`;
    }

    if (localeCode === "de") {
            const name = getExerciseName(exercise, localeCode);
            const category = getCategoryLabel(section || exercise.categoryId, localeCode);
            const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "Zielmuskulatur";

            if (measurementKind === "reps") {
                return `${name} passt gut in das Training für den Bereich ${category}, besonders bei Körpergewicht oder niedriger Last. Vergleiche durchschnittliche Wiederholungen, Standards und die Belastung für ${muscles}.`;
            }

            return `${name} ist eine typische Übung für den Bereich ${category}. Sie beansprucht vor allem ${muscles} und hilft beim Vergleich von Durchschnittsgewicht, Kraftstandards und verwandten Übungen.`;
        }

    if (localeCode === "id") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "otot utama";

        if (measurementKind === "reps") {
            return `${name} cocok untuk latihan ${category.toLowerCase()}, terutama pada latihan bodyweight atau beban ringan. Bandingkan repetisi rata-rata, standar repetisi, dan stimulasi pada ${muscles}.`;
        }

        return `${name} adalah latihan representatif untuk ${category.toLowerCase()}. Latihan ini terutama melibatkan ${muscles} dan membantu membandingkan berat rata-rata, standar kekuatan, dan latihan terkait.`;
    }

    if (localeCode === "pt-br") {
        const name = getExerciseName(exercise, localeCode);
        const category = getCategoryLabel(section || exercise.categoryId, localeCode);
        const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "músculos principais";

        if (measurementKind === "reps") {
            return `${name} é útil em ${category.toLowerCase()}, especialmente para treino com peso corporal ou baixa carga. Compare repetições médias e padrões enquanto confere o estímulo em ${muscles}.`;
        }

        return `${name} é um exercício representativo de ${category.toLowerCase()}. Ele usa principalmente ${muscles} e ajuda a comparar carga média, padrões de força e exercícios relacionados.`;
    }

    const name = getExerciseName(exercise, localeCode);
    const category = getCategoryLabel(section || exercise.categoryId, localeCode);
    const muscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items?.slice(0, 3).join(", ") || "주요 근육";

    if (measurementKind === "reps") {
        return `${name}${topicParticle(name)} ${category}에서 활용하기 좋은 맨몸 또는 저부하 계열 운동입니다. ${muscles}을 중심으로 자극하면서 평균 반복 횟수와 기준 반복 횟수를 비교할 수 있습니다.`;
    }

    return `${name}${topicParticle(name)} ${category}의 대표 운동입니다. ${muscles}을 주동근으로 사용하며 평균 중량, 기준 중량, 관련 운동을 함께 비교할 수 있습니다.`;
}

function buildExerciseSeo(exercise, measurementKind, unit, localeCode = "ja") {
    const seo = exerciseSeoCopy(exercise, measurementKind, unit, localeCode);
    if (countCharacters(seo.title) > 75) seo.title = getExerciseName(exercise, localeCode) + " | Shiba Muscle";
    return seo;
}

function exerciseSeoCopy(exercise, measurementKind, unit, localeCode) {
    if (dictionary(localeCode) || region(localeCode)) {
        const name = getExerciseName(exercise, localeCode);
        const metric = getMeasurementCopy(measurementKind, localeCode).standardsLabel;
        const suffix = " | Shiba Muscle";
        const title = [name + " · " + metric, name].find(text => countCharacters(text + suffix) <= 75) || name;
        return { title: title + suffix, descriptionPrefix: exerciseSynopsis(exercise, measurementKind, localeCode) };
    }
    if (localeCode === "ja") {
        const copy = getMeasurementCopy(measurementKind, "ja");
        const titleMetric = getExerciseTitleMetric(measurementKind, "ja");
        const unitLabel = unit === "lb" ? "lb表" : "kg表";
        return {
            title: `${exercise.names.ja}の${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `${exercise.names.ja}の${copy.averageLabel}と${copy.standardsLabel}を${unitLabel}で確認できるページです。`
        };
    }

    if (localeCode === "en") {
        const copy = getMeasurementCopy(measurementKind, "en");
        const titleMetric = getExerciseTitleMetric(measurementKind, "en");
        const name = getExerciseName(exercise, "en");
        const unitLabel = unit === "lb" ? "lb table" : "kg table";

        return {
            title: `${name}: ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `View ${copy.averageLabel.toLowerCase()} and ${copy.standardsLabel.toLowerCase()} for ${name} with the ${unitLabel}.`
        };
    }

    if (localeCode === "es") {
        const copy = getMeasurementCopy(measurementKind, "es");
        const titleMetric = getExerciseTitleMetric(measurementKind, "es");
        const name = getExerciseName(exercise, "es");
        const unitLabel = unit === "lb" ? "tabla en lb" : "tabla en kg";

        return {
            title: `${name}: ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `Página para consultar ${copy.averageLabel.toLowerCase()} y ${copy.standardsLabel.toLowerCase()} de ${name} con ${unitLabel}.`
        };
    }

    if (localeCode === "zh-hant") {
        const copy = getMeasurementCopy(measurementKind, "zh-hant");
        const titleMetric = getExerciseTitleMetric(measurementKind, "zh-hant");
        const name = getExerciseName(exercise, "zh-hant");
        const unitLabel = unit === "lb" ? "lb 表" : "kg 表";

        return {
            title: `${name}的${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `${name}的${copy.averageLabel}與${copy.standardsLabel}可透過${unitLabel}查看。`
        };
    }

    if (localeCode === "zh-hans") {
        const copy = getMeasurementCopy(measurementKind, "zh-hans");
        const titleMetric = getExerciseTitleMetric(measurementKind, "zh-hans");
        const name = getExerciseName(exercise, "zh-hans");
        const unitLabel = unit === "lb" ? "lb 表" : "kg 表";

        return {
            title: `${name}的${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `可通过${unitLabel}查看${name}的${copy.averageLabel}与${copy.standardsLabel}。`
        };
    }

    if (localeCode === "de") {
        const copy = getMeasurementCopy(measurementKind, "de");
        const titleMetric = getExerciseTitleMetric(measurementKind, "de");
        const name = getExerciseName(exercise, "de");
        const unitLabel = unit === "lb" ? "lb Tabelle" : "kg Tabelle";

        return {
            title: `${name}: ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `Sieh dir ${copy.averageLabel} und ${copy.standardsLabel} für ${name} in der ${unitLabel} an.`
        };
    }


    if (localeCode === "fr") {
        const copy = getMeasurementCopy(measurementKind, "fr");
        const titleMetric = getExerciseTitleMetric(measurementKind, "fr");
        const name = getExerciseName(exercise, "fr");
        const unitLabel = unit === "lb" ? "tableau en lb" : "tableau en kg";

        return {
            title: `${name} : ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `Page pour consulter ${copy.averageLabel.toLowerCase()} et ${copy.standardsLabel.toLowerCase()} de ${name} avec un ${unitLabel}.`
        };
    }

    if (localeCode === "id") {
        const copy = getMeasurementCopy(measurementKind, "id");
        const titleMetric = getExerciseTitleMetric(measurementKind, "id");
        const name = getExerciseName(exercise, "id");
        const unitLabel = unit === "lb" ? "tabel lb" : "tabel kg";

        return {
            title: `${name}: ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `Halaman untuk melihat ${copy.averageLabel.toLowerCase()} dan ${copy.standardsLabel.toLowerCase()} ${name} dengan ${unitLabel}.`
        };
    }

    if (localeCode === "pt-br") {
        const copy = getMeasurementCopy(measurementKind, "pt-br");
        const titleMetric = getExerciseTitleMetric(measurementKind, "pt-br");
        const name = getExerciseName(exercise, "pt-br");
        const unitLabel = unit === "lb" ? "tabela em lb" : "tabela em kg";

        return {
            title: `${name}: ${titleMetric} | Shiba Muscle`,
            descriptionPrefix: `Veja ${copy.averageLabel.toLowerCase()} e ${copy.standardsLabel.toLowerCase()} de ${name} com a ${unitLabel}.`
        };
    }

    const copy = getMeasurementCopy(measurementKind, "ko");
    const titleMetric = getExerciseTitleMetric(measurementKind, "ko");
    const name = getExerciseName(exercise, "ko");
    const unitLabel = unit === "lb" ? "lb 기준표" : "kg 기준표";

    return {
        title: `${name} ${titleMetric} | Shiba Muscle`,
        descriptionPrefix: `${name}의 ${formatKoreanMeasurementPair(copy)} ${unitLabel}로 확인하는 페이지입니다.`
    };
}

const SEO_DESCRIPTION_MAX_CHARACTERS = 170;

function exerciseSynopsis(exercise, kind, locale) {
    const name = getExerciseName(exercise, locale);
    const text = (dictionary(locale) || region(locale)).detail[kind + "Description"];
    return text.replace("{name}", () => name);
}

function buildExerciseSeoDescription(exercise, section, measurementKind, unit, localeCode = "ja") {
    if (dictionary(localeCode) || region(localeCode)) {
        const copy = exerciseSynopsis(exercise, measurementKind, localeCode);
        const metric = getMeasurementCopy(measurementKind, localeCode);
        const summary = [getExerciseName(exercise, localeCode), metric.averageLabel,
            metric.standardsLabel, getCategoryLabel(section, localeCode)].join(" · ");
        const specific = countCharacters(copy) <= 174 ? copy : summary;
        return specific + " (" + unit + ")";
    }
    if (localeCode === "ja") {
        const name = getExerciseName(exercise, "ja");
        const category = section?.label?.ja || section?.titles?.ja || getCategoryLabel(section || exercise.categoryId, "ja");
        const unitLabel = unit === "lb" ? "lb表" : "kg表";
        const metricPhrase = measurementKind === "reps" ? "平均回数・基準回数" : "平均重量・筋力基準";
        const requiredParts = [
            `${name}の${metricPhrase}を${unitLabel}で確認できます。`,
            unit === "kg" ? standardExample(exercise, "ja") : `${category}の代表種目です。`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "ja", {
            separator: "・",
            format: (muscles) => `主働筋は${muscles}。`
        });
        const metricSummary = measurementKind === "reps"
            ? "関連種目も確認できます。"
            : "体重別・年齢別の基準表も確認できます。";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "en") {
        const name = getExerciseName(exercise, "en");
        const category = getCategoryLabel(section || exercise.categoryId, "en").toLowerCase();
        const unitLabel = unit === "lb" ? "lb table" : "kg table";
        const metricPhrase = measurementKind === "reps" ? "average reps and rep standards" : "average weight and strength standards";
        const requiredParts = [
            `${name}: ${metricPhrase} (${unitLabel}).`,
            `Category: ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "en", {
            separator: ", ",
            format: (muscles) => `Primary muscles: ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Related exercises included."
            : "Bodyweight and age tables included.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "es") {
        const name = getExerciseName(exercise, "es");
        const category = getCategoryLabel(section || exercise.categoryId, "es").toLowerCase();
        const unitLabel = unit === "lb" ? "tabla en lb" : "tabla en kg";
        const metricPhrase = measurementKind === "reps" ? "repeticiones medias y estándares" : "peso medio y estándares de fuerza";
        const requiredParts = [
            `${name}: ${metricPhrase} (${unitLabel}).`,
            `Categoría: ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "es", {
            separator: ", ",
            format: (muscles) => `Músculos principales: ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Incluye ejercicios relacionados."
            : "Incluye peso corporal y edad.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "zh-hant") {
        const name = getExerciseName(exercise, "zh-hant");
        const category = getCategoryLabel(section || exercise.categoryId, "zh-hant");
        const unitLabel = unit === "lb" ? "lb 表" : "kg 表";
        const metricPhrase = measurementKind === "reps" ? "平均次數與標準次數" : "平均重量與力量標準";
        const requiredParts = [
            `${name}的${metricPhrase}可透過${unitLabel}查看。`,
            `這是${category}的訓練參考頁。`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "zh-hant", {
            separator: "、",
            format: (muscles) => `主要肌群為${muscles}。`
        });
        const metricSummary = measurementKind === "reps"
            ? "也可查看相關訓練動作。"
            : "包含體重別與年齡別標準表。";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "zh-hans") {
        const name = getExerciseName(exercise, "zh-hans");
        const category = getCategoryLabel(section || exercise.categoryId, "zh-hans");
        const unitLabel = unit === "lb" ? "lb 表" : "kg 表";
        const metricPhrase = measurementKind === "reps" ? "平均次数与标准次数" : "平均重量与力量标准";
        const requiredParts = [
            `可通过${unitLabel}查看${name}的${metricPhrase}。`,
            `这是${category}的训练参考页。`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "zh-hans", {
            separator: "、",
            format: (muscles) => `主要肌群为${muscles}。`
        });
        const metricSummary = measurementKind === "reps"
            ? "也可查看相关训练动作。"
            : "包含按体重和年龄的标准表。";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "de") {
        const name = getExerciseName(exercise, "de");
        const category = getCategoryLabel(section || exercise.categoryId, "de");
        const unitLabel = unit === "lb" ? "lb Tabelle" : "kg Tabelle";
        const metricPhrase = measurementKind === "reps" ? "Wiederholungen und Standards" : "Durchschnittsgewicht und Kraftwerte";
        const requiredParts = [
            `${name}: ${metricPhrase} (${unitLabel}).`,
            `Bereich: ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "de", {
            separator: ", ",
            format: (muscles) => `Zielmuskulatur: ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Verwandte Übungen enthalten."
            : "Gewicht und Alter enthalten.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "fr") {
        const name = getExerciseName(exercise, "fr");
        const category = getCategoryLabel(section || exercise.categoryId, "fr").toLowerCase();
        const unitLabel = unit === "lb" ? "tableau en lb" : "tableau en kg";
        const metricPhrase = measurementKind === "reps" ? "répétitions moyennes et standards" : "charge moyenne et standards de force";
        const requiredParts = [
            `${name} : ${metricPhrase} (${unitLabel}).`,
            `Catégorie : ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "fr", {
            separator: ", ",
            format: (muscles) => `Muscles principaux : ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Exercices liés inclus."
            : "Poids et âge inclus.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "id") {
        const name = getExerciseName(exercise, "id");
        const category = getCategoryLabel(section || exercise.categoryId, "id").toLowerCase();
        const unitLabel = unit === "lb" ? "tabel lb" : "tabel kg";
        const metricPhrase = measurementKind === "reps" ? "repetisi rata-rata dan standar" : "berat rata-rata dan standar kekuatan";
        const requiredParts = [
            `${name}: ${metricPhrase} (${unitLabel}).`,
            `Kategori: ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "id", {
            separator: ", ",
            format: (muscles) => `Otot utama: ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Latihan terkait tersedia."
            : "Berat badan dan usia tersedia.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    if (localeCode === "pt-br") {
        const name = getExerciseName(exercise, "pt-br");
        const category = getCategoryLabel(section || exercise.categoryId, "pt-br").toLowerCase();
        const unitLabel = unit === "lb" ? "tabela em lb" : "tabela em kg";
        const metricPhrase = measurementKind === "reps" ? "repetições médias e padrões" : "carga média e padrões de força";
        const requiredParts = [
            `${name}: ${metricPhrase} (${unitLabel}).`,
            `Categoria: ${category}.`
        ];
        const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "pt-br", {
            separator: ", ",
            format: (muscles) => `Músculos principais: ${muscles}.`
        });
        const metricSummary = measurementKind === "reps"
            ? "Exercícios relacionados incluídos."
            : "Tabelas por peso corporal e idade incluídas.";
        return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
    }

    const name = getExerciseName(exercise, "ko");
    const category = getCategoryLabel(section || exercise.categoryId, "ko");
    const unitLabel = unit === "lb" ? "lb 기준표" : "kg 기준표";
    const metricPhrase = measurementKind === "reps" ? "평균 반복 횟수와 기준 반복 횟수" : "평균 중량과 기준 중량";
    const requiredParts = [
        `${name}의 ${metricPhrase}를 ${unitLabel}로 확인할 수 있습니다.`,
        `${category} 대표 운동 기준입니다.`
    ];
    const muscleDescription = buildFittingSeoMuscleDescription(requiredParts, exercise, "ko", {
        separator: ", ",
        format: (muscles) => `주동근은 ${muscles}입니다.`
    });
    const metricSummary = measurementKind === "reps"
        ? "관련 운동도 확인할 수 있습니다."
        : "체중별, 나이별 기준표도 확인할 수 있습니다.";
    return buildSeoDescription(requiredParts, [muscleDescription, metricSummary]);
}

function buildSeoDescription(requiredParts, optionalParts, maxLength = SEO_DESCRIPTION_MAX_CHARACTERS) {
    const parts = requiredParts.filter(Boolean);
    optionalParts.filter(Boolean).forEach((part) => {
        const candidate = [...parts, part].join(" ");
        if (countCharacters(candidate) <= maxLength) {
            parts.push(part);
        }
    });

    return parts.join(" ");
}

function buildFittingSeoMuscleDescription(baseParts, exercise, localeCode, { separator, format }, maxLength = SEO_DESCRIPTION_MAX_CHARACTERS) {
    for (const limit of [2, 1]) {
        const muscles = getSeoMuscleList(exercise, localeCode, limit, separator);
        if (!muscles) {
            return "";
        }

        const description = format(muscles);
        if (countCharacters([...baseParts, description].join(" ")) <= maxLength) {
            return description;
        }
    }

    return "";
}

function getSeoMuscleList(exercise, localeCode, limit, separator) {
    const muscles = localeCode === "ja"
        ? exercise.metadata?.primaryMuscles?.ja || []
        : getLocalizedMuscleGroups(exercise, localeCode)[0]?.items || [];

    return muscles.filter(Boolean).slice(0, limit).join(separator);
}

function countCharacters(text) {
    return Array.from(text || "").length;
}

function buildLocalizedCard(card, section, localeCode = "ja") {
    if (localeCode === "ja") {
        return card;
    }

    const exerciseLike = { slug: card.slug, names: card.names };
    const measurementKind = card.measurementKind || "weight";
    const primaryMuscles = (card.primaryMuscles?.ja || []).map((item) => getMuscleName(item, localeCode));

    return {
        ...card,
        names: {
            ...(card.names || {}),
            [localeCode]: getExerciseName(exerciseLike, localeCode)
        },
        categories: {
            ...(card.categories || {}),
            [localeCode]: formatCardCategory(section.id, card.slug, measurementKind, getRelatedTagsFromCard(card, section.id, localeCode), localeCode)
        },
        description: {
            ...(card.description || {}),
            [localeCode]: buildCardDescription(card, section, localeCode)
        },
        primaryMuscles: {
            ...(card.primaryMuscles || {}),
            [localeCode]: primaryMuscles
        },
        tags: {
            ...(card.tags || {}),
            [localeCode]: getRelatedTagsFromCard(card, section.id, localeCode)
        },
        aliases: {
            ...(card.aliases || {}),
            [localeCode]: getCategoryAliases(localeCode)[section.id] || []
        },
        searchTerms: {
            ...(card.searchTerms || {}),
            [localeCode]: getSearchTerms({ slug: card.slug, names: card.names, metadata: { measurementKind, primaryMuscles: { [localeCode]: primaryMuscles } } }, section.id, localeCode)
        }
    };
}

function getRelatedTags(exercise, sectionId, localeCode = "ja") {
    if (localeCode === "ja") {
        return exercise.metadata?.relatedTags?.ja || [];
    }

    const measurementKind = exercise.metadata?.measurementKind || "weight";
    const primaryMuscles = getLocalizedMuscleGroups(exercise, localeCode)[0]?.items || [];
    const aliases = getCategoryAliases(localeCode);
    const defaultTags = getCategoryDefaultTags(localeCode);

    return uniqueList([
        getCategoryLabel(sectionId, localeCode),
        ...(aliases[sectionId] || []),
        ...primaryMuscles,
        ...inferEquipmentTags(exercise.slug, localeCode),
        ...(defaultTags[sectionId] || []),
        getMeasurementCopy(measurementKind, localeCode).pageTerm,
        ...(isBig3(exercise.slug) ? ["BIG3"] : [])
    ]);
}

function getSearchTerms(exercise, sectionId, localeCode = "ja") {
    if (localeCode === "ja") {
        return exercise.metadata?.searchTerms?.ja || [];
    }

    return uniqueList([
        getExerciseName(exercise, localeCode),
        exercise.slug,
        ...exercise.slug.split("-"),
        ...getRelatedTags(exercise, sectionId, localeCode)
    ]);
}

function localizeExerciseHtml(html, { exercise, unit, locale = "ja", block = "" } = {}) {
    let next = localizeHtmlAssetPaths(html || "", locale);
    next = keepCurrentUnitWeights(next, unit);
    // recordTitle reads the original English event, including sex, class
    // and conditions. A partial translation would erase those distinctions.
    if (block === "records") return next;
    const dict = dictionary(locale);
    if (dict) return translateBlock(next, block, dict, escapeHtml);
    if (region(locale)) {
        // Region-specific names are already used in the H1, hero and links.
        // The shared language supplies only the table labels here.
        locale = baseLanguage(locale);
    }

    if (locale === "ja") {
        return next;
    }

    const measurementKind = exercise.metadata?.measurementKind || "weight";
    const copy = getMeasurementCopy(measurementKind, locale);
    const name = getExerciseName(exercise, locale);
    const suffix = measurementKind === "weight" ? " [1RM]" : "";
    const isSpanish = locale === "es";
    const isEnglish = locale === "en";
    const isGerman = locale === "de";
    const isIndonesian = locale === "id";
    const isPortuguese = locale === "pt-br";
    const isTraditionalChinese = locale === "zh-hant";
    const isSimplifiedChinese = locale === "zh-hans";
    const isChinese = isTraditionalChinese || isSimplifiedChinese;
    const isFrench = locale === "fr";

    next = next.replaceAll(exercise.names?.ja || "", name);

    if (block === "average") {
        const heading = isEnglish
            ? `${name}: ${copy.averageLabel}${suffix}`
            : isSpanish || isFrench || isPortuguese
            ? `${copy.averageLabel} de ${name}${suffix}`
            : isGerman
                ? `${name}: ${copy.averageLabel}${suffix}`
                : isIndonesian
                    ? `${copy.averageLabel} ${name}${suffix}`
                    : isChinese
                    ? `${name}${copy.averageLabel}${suffix}`
                    : `${name} ${copy.averageLabel}${suffix}`;
        next = next.replace(/<h2 class="section-title">[\s\S]*?<\/h2>/i, `<h2 class="section-title">
            ${escapeHtml(heading)}
        </h2>`);
        next = next.replace(/<p class="average-section-note">[\s\S]*?<\/p>/i, `<p class="average-section-note">${escapeHtml(buildAverageNote(measurementKind, locale))}
        </p>`);
    }

    if (block === "standards") {
        const unitLabel = measurementKind === "weight" ? `(${unit})` : "";
        const detailLabel = measurementKind === "weight" ? "1RM" : copy.detailLabel;
        const heading = isEnglish
            ? `${name}: ${copy.standardsLabel}${unitLabel ? ` ${unitLabel}` : ""}`
            : isSpanish || isFrench || isPortuguese
            ? `${copy.standardsLabel} de ${name}${unitLabel ? ` ${unitLabel}` : ""}`
            : isGerman
                ? `${name}: ${copy.standardsLabel}${unitLabel}`
                : isIndonesian
                    ? `${copy.standardsLabel} ${name}${unitLabel ? ` ${unitLabel}` : ""}`
                    : isChinese
                    ? `${name}${copy.standardsLabel}${unitLabel}`
                    : `${name} ${copy.standardsLabel}${unitLabel}`;
        next = next.replace(/<h2 class="section-title">[\s\S]*?<\/h2>/i, `<h2 class="section-title">${escapeHtml(heading)}</h2>`);

        if (isChinese || isSpanish || isFrench || isGerman || isIndonesian || isPortuguese || isEnglish) {
            const standardsTableLabels = isChinese
                ? {
                    maleByWeight: `${isTraditionalChinese ? "男性按體重" : "男性按体重"}(${unit})${isTraditionalChinese ? "資料" : "数据"} [${detailLabel}]`,
                    femaleByWeight: `${isTraditionalChinese ? "女性按體重" : "女性按体重"}(${unit})${isTraditionalChinese ? "資料" : "数据"} [${detailLabel}]`,
                    maleByAge: `${isTraditionalChinese ? "男性按年齡" : "男性按年龄"}${isTraditionalChinese ? "資料" : "数据"} [${detailLabel}]`,
                    femaleByAge: `${isTraditionalChinese ? "女性按年齡" : "女性按年龄"}${isTraditionalChinese ? "資料" : "数据"} [${detailLabel}]`
                }
                : isEnglish
                ? {
                    maleByWeight: `Men by bodyweight (${unit}) [${detailLabel}]`,
                    femaleByWeight: `Women by bodyweight (${unit}) [${detailLabel}]`,
                    maleByAge: `Men by age [${detailLabel}]`,
                    femaleByAge: `Women by age [${detailLabel}]`
                }
                : isFrench
                ? {
                    maleByWeight: `Hommes par poids de corps (${unit}) [${detailLabel}]`,
                    femaleByWeight: `Femmes par poids de corps (${unit}) [${detailLabel}]`,
                    maleByAge: `Hommes par âge [${detailLabel}]`,
                    femaleByAge: `Femmes par âge [${detailLabel}]`
                }
                : isGerman
                    ? {
                        maleByWeight: `Männer nach Körpergewicht (${unit}) [${detailLabel}]`,
                        femaleByWeight: `Frauen nach Körpergewicht (${unit}) [${detailLabel}]`,
                        maleByAge: `Männer nach Alter [${detailLabel}]`,
                        femaleByAge: `Frauen nach Alter [${detailLabel}]`
                    }
                    : isIndonesian
                    ? {
                        maleByWeight: `Pria berdasarkan berat badan (${unit}) [${detailLabel}]`,
                        femaleByWeight: `Wanita berdasarkan berat badan (${unit}) [${detailLabel}]`,
                        maleByAge: `Pria berdasarkan usia [${detailLabel}]`,
                        femaleByAge: `Wanita berdasarkan usia [${detailLabel}]`
                    }
                    : isPortuguese
                    ? {
                        maleByWeight: `Homens por peso corporal (${unit}) [${detailLabel}]`,
                        femaleByWeight: `Mulheres por peso corporal (${unit}) [${detailLabel}]`,
                        maleByAge: `Homens por idade [${detailLabel}]`,
                        femaleByAge: `Mulheres por idade [${detailLabel}]`
                    }
                    : {
                        maleByWeight: `Hombres por peso corporal (${unit}) [${detailLabel}]`,
                        femaleByWeight: `Mujeres por peso corporal (${unit}) [${detailLabel}]`,
                        maleByAge: `Hombres por edad [${detailLabel}]`,
                        femaleByAge: `Mujeres por edad [${detailLabel}]`
                    };
            const { maleByWeight, femaleByWeight, maleByAge, femaleByAge } = standardsTableLabels;
            next = next.replace(/男性・体重別\((kg|lb)\)データ \[[^\]]+\]/g, maleByWeight);
            next = next.replace(/女性・体重別\((kg|lb)\)データ \[[^\]]+\]/g, femaleByWeight);
            next = next.replace(/男性・年齢別データ \[[^\]]+\]/g, maleByAge);
            next = next.replace(/女性・年齢別データ \[[^\]]+\]/g, femaleByAge);
        } else {
            next = next.replace(/男性・体重別\((kg|lb)\)データ \[[^\]]+\]/g, `남성 체중별(${unit}) 데이터 [${detailLabel}]`);
            next = next.replace(/女性・体重別\((kg|lb)\)データ \[[^\]]+\]/g, `여성 체중별(${unit}) 데이터 [${detailLabel}]`);
            next = next.replace(/男性・年齢別データ \[[^\]]+\]/g, `남성 나이별 데이터 [${detailLabel}]`);
            next = next.replace(/女性・年齢別データ \[[^\]]+\]/g, `여성 나이별 데이터 [${detailLabel}]`);
        }

        next = next.replace(/<p class="average-section-note">[\s\S]*?<\/p>/i, `<p class="average-section-note">${escapeHtml(buildStandardsNote(exercise, unit, measurementKind, locale))}</p>`);
    }

    next = replaceJapaneseText(next, locale);

    if (isEnglish) {
        next = next
            .replace(/alt="male"/g, 'alt="Men"')
            .replace(/alt="female"/g, 'alt="Women"')
            .replace(/alt="Male"/g, 'alt="Men"')
            .replace(/alt="Female"/g, 'alt="Women"');
    } else if (isSpanish) {
        next = next
            .replace(/alt="male"/g, 'alt="Hombres"')
            .replace(/alt="female"/g, 'alt="Mujeres"')
            .replace(/alt="Male"/g, 'alt="Hombres"')
            .replace(/alt="Female"/g, 'alt="Mujeres"')
            .replace(/alt="Official Record"/g, 'alt="Récord oficial"')
            .replace(/Last Updated:/g, "Actualizado:");
    } else if (isFrench) {
        next = next
            .replace(/alt="male"/g, 'alt="Hommes"')
            .replace(/alt="female"/g, 'alt="Femmes"')
            .replace(/alt="Male"/g, 'alt="Hommes"')
            .replace(/alt="Female"/g, 'alt="Femmes"')
            .replace(/alt="Official Record"/g, 'alt="Record officiel"')
            .replace(/Last Updated:/g, "Mis à jour :")
            .replace(/Men's Raw/g, "Hommes raw")
            .replace(/Men's Equipped/g, "Hommes équipé")
            .replace(/Women's Raw/g, "Femmes raw")
            .replace(/Women's Equipped/g, "Femmes équipé")
            .replace(/Heaviest/g, "Plus lourd")
            .replace(/Overall/g, "toutes catégories")
            .replace(/Official Record/g, "Record officiel");
    } else if (isGerman) {
        next = next
            .replace(/alt="male"/g, 'alt="Männer"')
            .replace(/alt="female"/g, 'alt="Frauen"')
            .replace(/alt="Male"/g, 'alt="Männer"')
            .replace(/alt="Female"/g, 'alt="Frauen"')
            .replace(/alt="Official Record"/g, 'alt="Offizieller Rekord"')
            .replace(/Last Updated:/g, "Aktualisiert:")
            .replace(/Men's Raw/g, "Männer Raw")
            .replace(/Men's Equipped/g, "Männer Equipped")
            .replace(/Women's Raw/g, "Frauen Raw")
            .replace(/Women's Equipped/g, "Frauen Equipped")
            .replace(/Heaviest/g, "Schwerster")
            .replace(/Overall/g, "gesamt")
            .replace(/Official Record/g, "Offizieller Rekord");
    } else if (isChinese) {
        next = next
            .replace(/alt="male"/g, 'alt="男性"')
            .replace(/alt="female"/g, 'alt="女性"')
            .replace(/alt="Male"/g, 'alt="男性"')
            .replace(/alt="Female"/g, 'alt="女性"')
            .replace(/alt="Official Record"/g, `alt="${isTraditionalChinese ? "官方紀錄" : "官方记录"}"`)
            .replace(/Last Updated:/g, isTraditionalChinese ? "更新：" : "更新：")
            .replace(/Men's Raw/g, isTraditionalChinese ? "男子 Raw" : "男子 Raw")
            .replace(/Men's Equipped/g, isTraditionalChinese ? "男子 Equipped" : "男子 Equipped")
            .replace(/Women's Raw/g, isTraditionalChinese ? "女子 Raw" : "女子 Raw")
            .replace(/Women's Equipped/g, isTraditionalChinese ? "女子 Equipped" : "女子 Equipped")
            .replace(/Heaviest/g, isTraditionalChinese ? "最重" : "最重")
            .replace(/Overall/g, isTraditionalChinese ? "總排名" : "总排名")
            .replace(/Official Record/g, isTraditionalChinese ? "官方紀錄" : "官方记录");
    } else if (isIndonesian) {
        next = next
            .replace(/alt="male"/g, 'alt="Pria"')
            .replace(/alt="female"/g, 'alt="Wanita"')
            .replace(/alt="Male"/g, 'alt="Pria"')
            .replace(/alt="Female"/g, 'alt="Wanita"')
            .replace(/alt="Official Record"/g, 'alt="Rekor resmi"')
            .replace(/Last Updated:/g, "Diperbarui:")
            .replace(/Men's Raw/g, "Pria Raw")
            .replace(/Men's Equipped/g, "Pria Equipped")
            .replace(/Women's Raw/g, "Wanita Raw")
            .replace(/Women's Equipped/g, "Wanita Equipped")
            .replace(/Heaviest/g, "Terberat")
            .replace(/Overall/g, "Keseluruhan")
            .replace(/Official Record/g, "Rekor resmi");
    } else if (isPortuguese) {
        next = next
            .replace(/alt="male"/g, 'alt="Homens"')
            .replace(/alt="female"/g, 'alt="Mulheres"')
            .replace(/alt="Male"/g, 'alt="Homens"')
            .replace(/alt="Female"/g, 'alt="Mulheres"')
            .replace(/alt="Official Record"/g, 'alt="Recorde oficial"')
            .replace(/Last Updated:/g, "Atualizado:")
            .replace(/Men's Raw/g, "Homens Raw")
            .replace(/Men's Equipped/g, "Homens Equipped")
            .replace(/Women's Raw/g, "Mulheres Raw")
            .replace(/Women's Equipped/g, "Mulheres Equipped")
            .replace(/Heaviest/g, "Mais pesado")
            .replace(/Overall/g, "Geral")
            .replace(/Official Record/g, "Recorde oficial");
    } else {
        next = next
            .replace(/alt="male"/g, 'alt="남성"')
            .replace(/alt="female"/g, 'alt="여성"')
            .replace(/alt="Male"/g, 'alt="남성"')
            .replace(/alt="Female"/g, 'alt="여성"')
            .replace(/alt="Official Record"/g, 'alt="공식 기록"')
            .replace(/Last Updated:/g, "업데이트:");
    }

    return locale === "zh-hans" ? simplifyChineseText(next) : next;
}

function keepCurrentUnitWeights(html, unit) {
    if (unit !== "kg" && unit !== "lb") {
        return html;
    }

    return String(html || "").replace(/([0-9][0-9,.]*(?:\.[0-9]+)?)\s*kg\s*\(\s*([^)]*\blbs?[^)]*)\)/gi, (_match, kgValue, imperialValue) => {
        return unit === "kg" ? `${kgValue} kg` : imperialValue.replace(/\blbs\b/gi, "lb").trim();
    });
}

function localizeHtmlAssetPaths(html, localeCode = "ja") {
    const prefix = assetPrefix(localeCode);
    return String(html || "")
        .replace(/(src|href)="\.\/assets\//g, `$1="${prefix}/assets/`)
        .replace(/url\(\.\/assets\//g, `url(${prefix}/assets/`);
}

function stripIntentionalLanguageSwitchText(html) {
    return String(html || "")
        .replace(/<div class="footer-section languages">[\s\S]*?<\/div>\s*/gi, "")
        .replace(/<div class="footer-languages">[\s\S]*?<\/div>/gi, "")
        .replace(/<a\b[^>]*data-lang="[^"]+"[^>]*>[\s\S]*?<\/a>/gi, "")
        .replace(/<link rel="alternate"[^>]*>/gi, "");
}

function cleanSectionLabel(text, localeCode = "ja") {
    if (localeCode === "en") {
        return String(text || "").replace(/\s*exercises?/gi, "").trim();
    }

    if (localeCode === "es") {
        return String(text || "").replace(/\s*ejercicios?/gi, "").trim();
    }

    if (localeCode === "zh-hant") {
        return String(text || "").replace(/\s*訓練/g, "").trim();
    }

    if (localeCode === "zh-hans") {
        return String(text || "").replace(/\s*训练/g, "").trim();
    }

    if (localeCode === "de") {
        return String(text || "").replace(/\s*(übungen|training)$/i, "").trim();
    }


    if (localeCode === "fr") {
        return String(text || "").replace(/\s*exercices?/gi, "").trim();
    }

    if (localeCode === "id") {
        return String(text || "").replace(/\s*latihan/gi, "").trim();
    }

    if (localeCode === "pt-br") {
        return String(text || "").replace(/\s*exercícios?/gi, "").trim();
    }

    if (localeCode === "de") {
            return String(text || "").replace(/\s*(übungen|training)$/i, "").trim();
        }

    if (localeCode === "ko") {
        return String(text || "").replace(/\s*운동/g, "").trim();
    }

    return String(text || "").replace("トレーニング", "").replace("トレ", "").trim();
}

function joinRoute(prefix, file) {
    const normalizedPrefix = prefix.endsWith("/") ? prefix : `${prefix}/`;
    return `${normalizedPrefix}${file}`;
}

function inferTraditionalChineseExerciseName(slug) {
    return inferChineseExerciseName(slug, PHRASE_NAME_PARTS_ZH_HANT, TOKEN_NAME_PARTS_ZH_HANT)
        .replace(/啞鈴啞鈴/g, "啞鈴")
        .replace(/槓鈴槓鈴/g, "槓鈴")
        .replace(/纜繩纜繩/g, "纜繩")
        .replace(/機械機械/g, "機械")
        .replace(/深蹲深蹲/g, "深蹲")
        .replace(/硬舉硬舉/g, "硬舉")
        .replace(/推舉推舉/g, "推舉")
        .replace(/彎舉彎舉/g, "彎舉")
        .replace(/划船划船/g, "划船")
        .replace(/\s+/g, " ")
        .trim();
}

function inferSimplifiedChineseExerciseName(slug) {
    return inferChineseExerciseName(slug, PHRASE_NAME_PARTS_ZH_HANS, TOKEN_NAME_PARTS_ZH_HANS)
        .replace(/哑铃哑铃/g, "哑铃")
        .replace(/杠铃杠铃/g, "杠铃")
        .replace(/绳索绳索/g, "绳索")
        .replace(/器械器械/g, "器械")
        .replace(/深蹲深蹲/g, "深蹲")
        .replace(/硬拉硬拉/g, "硬拉")
        .replace(/推举推举/g, "推举")
        .replace(/弯举弯举/g, "弯举")
        .replace(/划船划船/g, "划船")
        .replace(/\s+/g, " ")
        .trim();
}


function inferChineseExerciseName(slug, phraseParts, tokenParts) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = phraseParts[phrase] || tokenParts[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(tokenParts[token] || toTitleCase(token));
            index += 1;
        }
    }

    return parts.join("");
}

function inferKoreanExerciseName(slug) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(4, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_KO[phrase] || TOKEN_NAME_PARTS_KO[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_KO[token] || toTitleCase(token));
            index += 1;
        }
    }

    return parts.join(" ")
        .replace(/벤치 프레스/g, "벤치프레스")
        .replace(/레그 프레스/g, "레그프레스")
        .replace(/푸시 업/g, "푸시업")
        .replace(/풀 업/g, "풀업")
        .replace(/\s+/g, " ")
        .trim();
}

function inferSpanishExerciseName(slug) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_ES[phrase] || TOKEN_NAME_PARTS_ES[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_ES[token] || token);
            index += 1;
        }
    }

    const equipment = [];
    const modifiers = [];
    const base = [];

    parts.forEach((part) => {
        if (SPANISH_EQUIPMENT_PARTS.has(part)) {
            equipment.push(SPANISH_EQUIPMENT_PARTS.get(part));
        } else if (SPANISH_POST_MODIFIERS.has(part)) {
            modifiers.push(part);
        } else {
            base.push(part);
        }
    });

    const name = [...base, ...modifiers, ...equipment].join(" ")
        .replace(/press press/g, "press")
        .replace(/curl curl/g, "curl")
        .replace(/remo remo/g, "remo")
        .replace(/peso muerto peso muerto/g, "peso muerto")
        .replace(/sentadilla sentadilla/g, "sentadilla")
        .replace(/\s+/g, " ")
        .trim();

    return capitalizeSpanish(name || slug.replace(/-/g, " "));
}

function inferFrenchExerciseName(slug) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_FR[phrase] || TOKEN_NAME_PARTS_FR[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_FR[token] || token);
            index += 1;
        }
    }

    const equipment = [];
    const modifiers = [];
    const base = [];

    parts.forEach((part) => {
        if (FRENCH_EQUIPMENT_PARTS.has(part)) {
            equipment.push(FRENCH_EQUIPMENT_PARTS.get(part));
        } else if (FRENCH_POST_MODIFIERS.has(part)) {
            modifiers.push(part);
        } else {
            base.push(part);
        }
    });

    const name = [...base, ...modifiers, ...equipment].join(" ")
        .replace(/développé développé/g, "développé")
        .replace(/curl curl/g, "curl")
        .replace(/rowing rowing/g, "rowing")
        .replace(/soulevé de terre soulevé de terre/g, "soulevé de terre")
        .replace(/squat squat/g, "squat")
        .replace(/\s+/g, " ")
        .trim();

    return capitalizeFrench(name || slug.replace(/-/g, " "));
}


function inferGermanExerciseName(slug) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_DE[phrase] || TOKEN_NAME_PARTS_DE[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_DE[token] || toTitleCase(token));
            index += 1;
        }
    }

    return toGermanTitle(parts.join(" ")
        .replace(/Kurzhantel Kurzhantel/g, "Kurzhantel")
        .replace(/Langhantel Langhantel/g, "Langhantel")
        .replace(/Kabelzug Kabelzug/g, "Kabelzug")
        .replace(/Maschine Maschine/g, "Maschine")
        .replace(/Kniebeuge Kniebeuge/g, "Kniebeuge")
        .replace(/Kreuzheben Kreuzheben/g, "Kreuzheben")
        .replace(/Press Press/g, "Press")
        .replace(/Curl Curl/g, "Curl")
        .replace(/Rudern Rudern/g, "Rudern")
        .replace(/\s+/g, " ")
        .trim());
}

function inferIndonesianExerciseName(slug) {
    const tokens = slug.split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_ID[phrase] || TOKEN_NAME_PARTS_ID[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_ID[token] || token);
            index += 1;
        }
    }

    return capitalizeIndonesian(parts.join(" ")
        .replace(/bench press press/g, "bench press")
        .replace(/deadlift deadlift/g, "deadlift")
        .replace(/squat squat/g, "squat")
        .replace(/curl curl/g, "curl")
        .replace(/row row/g, "row")
        .replace(/push up/g, "push-up")
        .replace(/pull up/g, "pull-up")
        .replace(/\s+/g, " ")
        .trim());
}

function inferEnglishExerciseName(slug) {
    const tokens = String(slug || "").split("-");
    const parts = [];
    let index = 0;

    while (index < tokens.length) {
        let matched = false;
        for (let size = Math.min(5, tokens.length - index); size > 0; size -= 1) {
            const phrase = tokens.slice(index, index + size).join("-");
            const value = PHRASE_NAME_PARTS_ID[phrase] || TOKEN_NAME_PARTS_ID[phrase];
            if (value) {
                parts.push(value);
                index += size;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const token = tokens[index];
            parts.push(TOKEN_NAME_PARTS_ID[token] || token);
            index += 1;
        }
    }

    return toEnglishTitle(parts.join(" ")
        .replace(/bench press press/g, "bench press")
        .replace(/deadlift deadlift/g, "deadlift")
        .replace(/squat squat/g, "squat")
        .replace(/curl curl/g, "curl")
        .replace(/row row/g, "row")
        .replace(/push up/g, "push-up")
        .replace(/pull up/g, "pull-up")
        .replace(/\s+/g, " ")
        .trim());
}

function formatCardCategory(sectionId, slug, measurementKind, tags, localeCode = "ko") {
    const sectionLabel = getCategoryLabel(sectionId, localeCode);
    if (isBig3(slug)) {
        return `${sectionLabel} / BIG3`;
    }

    const localizedEquipment = Object.values(getEquipmentTags(localeCode));
    const bodyweightTag = getEquipmentTags(localeCode)["自重"];
    const equipmentTag = tags.find((tag) => localizedEquipment.includes(tag));
    if (measurementKind === "reps" && tags.includes(bodyweightTag)) {
        return `${sectionLabel} / ${bodyweightTag}`;
    }

    return equipmentTag ? `${sectionLabel} / ${equipmentTag}` : sectionLabel;
}

function buildCardDescription(card, section, localeCode) {
    if (dictionary(localeCode) || region(localeCode)) {
        const metric = getMeasurementCopy(card.measurementKind, localeCode);
        return [getExerciseName(card, localeCode), getCategoryLabel(section, localeCode), metric.standardsLabel].join(" · ");
    }
    const name = getExerciseName({ slug: card.slug, names: card.names }, localeCode);
    const sectionLabel = getCategoryLabel(section, localeCode);
    const primaryMuscles = (card.primaryMuscles?.ja || [])
        .map((item) => getMuscleName(item, localeCode))
        .slice(0, 3)
        .join(localeCode === "zh-hant" || localeCode === "zh-hans" ? "、" : ", ");
    const measurementKind = card.measurementKind || "weight";

    if (localeCode === "en") {
        if (measurementKind === "reps") {
            return `View average reps and rep standards for ${name} in ${sectionLabel.toLowerCase()}.`;
        }

        return `View average weight and strength standards for ${name} in ${sectionLabel.toLowerCase()}.${primaryMuscles ? ` Primary muscles: ${primaryMuscles}.` : ""}`;
    }

    if (localeCode === "es") {
        if (measurementKind === "reps") {
            return `Consulta repeticiones medias y estándares de ${name} dentro de ${sectionLabel.toLowerCase()}.`;
        }

        return `Consulta el peso medio y los estándares de fuerza de ${name} dentro de ${sectionLabel.toLowerCase()}.${primaryMuscles ? ` Músculos principales: ${primaryMuscles}.` : ""}`;
    }

    if (localeCode === "zh-hant") {
        return measurementKind === "reps"
            ? `查看${name}在${sectionLabel}中的平均次數與標準次數。`
            : `查看${name}在${sectionLabel}中的平均重量與力量標準。${primaryMuscles ? `主要肌群為${primaryMuscles}。` : ""}`;
    }

    if (localeCode === "zh-hans") {
        return measurementKind === "reps"
            ? `查看${name}在${sectionLabel}中的平均次数与标准次数。`
            : `查看${name}在${sectionLabel}中的平均重量与力量标准。${primaryMuscles ? `主要肌群为${primaryMuscles}。` : ""}`;
    }

    if (localeCode === "de") {
        if (measurementKind === "reps") {
            return `Vergleiche durchschnittliche Wiederholungen und Wiederholungsstandards für ${name} im Bereich ${sectionLabel}.`;
        }

        return `Vergleiche Durchschnittsgewicht und Kraftstandards für ${name} im Bereich ${sectionLabel}.${primaryMuscles ? ` Zielmuskulatur: ${primaryMuscles}.` : ""}`;
    }


    if (localeCode === "fr") {
        if (measurementKind === "reps") {
            return `Consulte les répétitions moyennes et les standards de ${name} pour ${sectionLabel.toLowerCase()}.`;
        }

        return `Consulte la charge moyenne et les standards de force de ${name} pour ${sectionLabel.toLowerCase()}.${primaryMuscles ? ` Muscles principaux : ${primaryMuscles}.` : ""}`;
    }

    if (localeCode === "id") {
        if (measurementKind === "reps") {
            return `Lihat repetisi rata-rata dan standar repetisi ${name} untuk kategori ${sectionLabel.toLowerCase()}.`;
        }

        return `Lihat berat rata-rata dan standar kekuatan ${name} untuk kategori ${sectionLabel.toLowerCase()}.${primaryMuscles ? ` Otot utama: ${primaryMuscles}.` : ""}`;
    }

    if (localeCode === "pt-br") {
        if (measurementKind === "reps") {
            return `Veja repetições médias e padrões de repetições de ${name} em ${sectionLabel.toLowerCase()}.`;
        }

        return `Veja carga média e padrões de força de ${name} em ${sectionLabel.toLowerCase()}.${primaryMuscles ? ` Músculos principais: ${primaryMuscles}.` : ""}`;
    }

    if (localeCode === "de") {
            if (measurementKind === "reps") {
                return `Vergleiche durchschnittliche Wiederholungen und Wiederholungsstandards für ${name} im Bereich ${sectionLabel}.`;
            }

            return `Vergleiche Durchschnittsgewicht und Kraftstandards für ${name} im Bereich ${sectionLabel}.${primaryMuscles ? ` Zielmuskulatur: ${primaryMuscles}.` : ""}`;
        }

    if (measurementKind === "reps") {
        return `${name}의 평균 반복 횟수와 기준 반복 횟수를 ${sectionLabel} 운동 기준으로 확인할 수 있습니다.`;
    }

    return `${name}의 평균 중량과 기준 중량을 ${sectionLabel} 운동 기준으로 확인할 수 있습니다.${primaryMuscles ? ` 주동근은 ${primaryMuscles}입니다.` : ""}`;
}

function getRelatedTagsFromCard(card, sectionId, localeCode) {
    const primaryMuscles = (card.primaryMuscles?.ja || []).map((item) => getMuscleName(item, localeCode));
    const aliases = getCategoryAliases(localeCode);
    const defaultTags = getCategoryDefaultTags(localeCode);
    return uniqueList([
        getCategoryLabel(sectionId, localeCode),
        ...(aliases[sectionId] || []),
        ...primaryMuscles,
        ...inferEquipmentTags(card.slug, localeCode),
        ...(defaultTags[sectionId] || []),
        getMeasurementCopy(card.measurementKind || "weight", localeCode).pageTerm,
        ...(isBig3(card.slug) ? ["BIG3"] : [])
    ]);
}

function inferEquipmentTags(slug, localeCode = "ko") {
    const equipmentTags = getEquipmentTags(localeCode);
    const tags = [];
    if (slug.includes("dumbbell")) tags.push(equipmentTags["ダンベル"]);
    if (slug.includes("barbell")) tags.push(equipmentTags["バーベル"]);
    if (slug.includes("machine")) tags.push(equipmentTags["マシン"]);
    if (slug.includes("cable")) tags.push(equipmentTags["ケーブル"]);
    if (slug.includes("smith-machine")) tags.push(equipmentTags["スミスマシン"]);
    if (/push-up|pull-up|chin-up|dips|muscle-up|burpee-jump|jumping-jack|mountain-climber|crunch|sit-up|leg-raise|knee-raise|toes-to-bar|superman|flutter-kicks|scissor-kicks|russian-twist/.test(slug)) {
        tags.push(equipmentTags["自重"]);
    }
    if (isBig3(slug)) tags.push("BIG3");
    return uniqueList(tags);
}

function isBig3(slug) {
    return ["bench-press", "deadlift", "squat"].includes(slug);
}

function buildAverageNote(measurementKind, localeCode = "ko") {
    if (localeCode === "zh-hant") {
        return measurementKind === "reps"
            ? "註：這些數值是單組可完成平均次數的估算。體重、活動範圍、節奏等個人因素都可能造成差異。詳細資料請參考下方表格。"
            : "註：這些標準是以一般訓練者的 1RM 為基準估算。體重、年齡等個人因素都可能造成差異。詳細資料請參考下方表格。";
    }

    if (localeCode === "zh-hans") {
        return measurementKind === "reps"
            ? "注：这些数值是单组可完成平均次数的估算。体重、动作幅度、节奏等个人因素都可能造成差异。详细数据请参考下方表格。"
            : "注：这些标准是以一般训练者的 1RM 为基准估算。体重、年龄等个人因素都可能造成差异。详细数据请参考下方表格。";
    }


    if (localeCode === "es") {
        return measurementKind === "reps"
            ? "Nota: estos valores son estimaciones de repeticiones medias que pueden realizarse en una serie. Pueden variar según el peso corporal, el rango de movimiento, el tempo y otros factores personales. Consulta los datos detallados en la tabla inferior."
            : "Nota: estos estándares son estimaciones de 1RM basadas en levantadores promedio. Pueden variar según el peso corporal, la edad y otros factores personales. Consulta los datos detallados en la tabla inferior.";
    }

    if (localeCode === "de") {
        return measurementKind === "reps"
            ? "Hinweis: Diese Werte sind Schätzungen für durchschnittliche Wiederholungen in einem Satz. Körpergewicht, Bewegungsumfang, Tempo und andere persönliche Faktoren können die Leistung beeinflussen. Die detaillierten Daten stehen in der Tabelle unten."
            : "Hinweis: Diese Standards sind 1RM-Schätzwerte auf Basis durchschnittlicher Kraftsportlerinnen und Kraftsportler. Körpergewicht, Alter und andere persönliche Faktoren können die Werte beeinflussen. Die detaillierten Daten stehen in der Tabelle unten.";
    }

    if (localeCode === "fr") {
        if (measurementKind === "reps") {
            return "Note : ces valeurs sont des estimations des répétitions moyennes réalisables sur une série. Elles peuvent varier selon le poids de corps, l'amplitude, le tempo et d'autres facteurs personnels. Consulte les données détaillées dans le tableau ci-dessous.";
        }

        return "Note : ces standards sont des estimations de 1RM basées sur des pratiquants moyens. Ils peuvent varier selon le poids de corps, l'âge et d'autres facteurs personnels. Consulte les données détaillées dans le tableau ci-dessous.";
    }

    if (localeCode === "de") {
            return measurementKind === "reps"
                ? "Hinweis: Diese Werte sind Schätzungen für durchschnittliche Wiederholungen in einem Satz. Körpergewicht, Bewegungsumfang, Tempo und andere persönliche Faktoren können die Leistung beeinflussen. Die detaillierten Daten stehen in der Tabelle unten."
                : "Hinweis: Diese Standards sind 1RM-Schätzwerte auf Basis durchschnittlicher Kraftsportlerinnen und Kraftsportler. Körpergewicht, Alter und andere persönliche Faktoren können die Werte beeinflussen. Die detaillierten Daten stehen in der Tabelle unten.";
        }

    if (localeCode === "id") {
        return measurementKind === "reps"
            ? "Catatan: nilai ini adalah estimasi repetisi rata-rata yang bisa dilakukan dalam satu set. Berat badan, rentang gerak, tempo, dan faktor pribadi lain dapat memengaruhi hasil. Lihat data detail pada tabel di bawah."
            : "Catatan: standar ini adalah estimasi 1RM berdasarkan lifter rata-rata. Berat badan, usia, dan faktor pribadi lain dapat memengaruhi hasil. Lihat data detail pada tabel di bawah.";
    }

    if (localeCode === "pt-br") {
        return measurementKind === "reps"
            ? "Nota: estes valores estimam repetições médias que podem ser feitas em uma série. Peso corporal, amplitude, tempo e outros fatores pessoais podem afetar o desempenho. Veja as tabelas detalhadas abaixo."
            : "Nota: estes padrões são estimativas de 1RM baseadas em atletas médios. Peso corporal, idade e outros fatores pessoais podem afetar os valores. Veja as tabelas detalhadas abaixo.";
    }

    if (localeCode === "en") {
        return measurementKind === "reps"
            ? "Note: These values estimate average reps that can be completed in one set. Bodyweight, range of motion, tempo, and other personal factors can affect performance. See the detailed tables below."
            : "Note: These standards are 1RM estimates based on average lifters. Bodyweight, age, and other personal factors can affect the values. See the detailed tables below.";
    }

    if (measurementKind === "reps") {
        return "참고: 이 기준은 한 세트에서 수행할 수 있는 평균 반복 횟수의 추정치입니다. 체중, 가동 범위, 템포 같은 개인 요인에 따라 달라질 수 있습니다. 자세한 데이터는 아래 표에서 확인하세요.";
    }

    return "참고: 이 기준은 평균적인 리프터의 1RM을 기준으로 한 추정치입니다. 체중, 나이 등 개인 요인에 따라 달라질 수 있습니다. 자세한 데이터는 아래 표에서 확인하세요.";
}

function buildStandardsNote(exercise, unit, measurementKind, localeCode = "ko") {
    if (localeCode === "zh-hant") {
        if (measurementKind === "reps") {
            return "註：表格中的數值是單組可完成次數的參考。體重別資料可用來估算相對負荷，年齡別資料可用來觀察趨勢差異。";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("啞鈴")) {
            return "註：表格中的啞鈴重量是以單手一顆啞鈴計算。";
        }

        if (tags.some((tag) => ["機械", "纜繩", "史密斯機"].includes(tag))) {
            return "註：機械與纜繩設備的標示重量會因品牌與結構而異，請作為相同條件下的比較參考。";
        }

        return `註：一般健身房的標準槓鈴通常為${unit === "lb" ? "44 lb" : "20 kg"}。`;
    }

    if (localeCode === "zh-hans") {
        if (measurementKind === "reps") {
            return "注：表格中的数值是单组可完成次数的参考。按体重数据可用来估算相对负荷，按年龄数据可用来观察趋势差异。";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("哑铃")) {
            return "注：表格中的哑铃重量按单手一只哑铃计算。";
        }

        if (tags.some((tag) => ["器械", "绳索", "史密斯机"].includes(tag))) {
            return "注：器械与绳索设备的标示重量会因品牌与结构而异，请作为相同条件下的比较参考。";
        }

        return `注：一般健身房的标准杠铃通常为${unit === "lb" ? "44 lb" : "20 kg"}。`;
    }


    if (localeCode === "es") {
        if (measurementKind === "reps") {
            return "Nota: los valores de la tabla son una referencia de repeticiones posibles en una serie. Usa los datos por peso corporal para estimar la carga relativa y los datos por edad para ver tendencias.";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("Mancuernas")) {
            return "Nota: el peso de mancuerna mostrado en la tabla corresponde a una sola mancuerna.";
        }

        if (tags.some((tag) => ["Máquina", "Cable", "Máquina Smith"].includes(tag))) {
            return "Nota: el peso indicado en máquinas y cables puede variar según el fabricante. Úsalo como referencia para comparar en equipos con condiciones similares.";
        }

        return `Nota: una barra estándar de gimnasio suele pesar ${unit === "lb" ? "44 lb" : "20 kg"}.`;
    }

    if (localeCode === "fr") {
        if (measurementKind === "reps") {
            return "Note : les valeurs du tableau sont une référence des répétitions possibles sur une série. Utilise les données par poids de corps pour estimer la charge relative et les données par âge pour observer les tendances.";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("Haltères")) {
            return "Note : la charge d'haltère indiquée dans le tableau correspond à un seul haltère.";
        }

        if (tags.some((tag) => ["Machine", "Poulie", "Smith machine"].includes(tag))) {
            return "Note : la charge affichée sur les machines et les poulies peut varier selon le fabricant. Utilise ces valeurs comme repères dans des conditions comparables.";
        }

        return `Note : une barre standard de salle de sport pèse généralement ${unit === "lb" ? "44 lb" : "20 kg"}.`;
    }

    if (localeCode === "de") {
            if (measurementKind === "reps") {
                return "Hinweis: Die Tabellenwerte sind Richtwerte für Wiederholungen, die in einem Satz möglich sind. Die Daten nach Körpergewicht helfen beim Einschätzen der relativen Belastung, die Daten nach Alter zeigen Trends.";
            }

            const tags = inferEquipmentTags(exercise.slug, localeCode);
            if (tags.includes("Kurzhantel")) {
                return "Hinweis: Das angegebene Kurzhantelgewicht bezieht sich auf eine einzelne Kurzhantel.";
            }

            if (tags.some((tag) => ["Maschine", "Kabelzug", "Smith-Maschine"].includes(tag))) {
                return "Hinweis: Angezeigte Gewichte an Maschinen und Kabelzügen können je nach Hersteller abweichen. Nutze sie als Vergleichswert unter ähnlichen Bedingungen.";
            }

            return `Hinweis: Eine Standard-Langhantel im Fitnessstudio wiegt meist ${unit === "lb" ? "44 lb" : "20 kg"}.`;
        }

    if (localeCode === "id") {
        if (measurementKind === "reps") {
            return "Catatan: nilai pada tabel adalah referensi repetisi yang dapat dilakukan dalam satu set. Data berdasarkan berat badan membantu memperkirakan beban relatif, sedangkan data berdasarkan usia membantu melihat perbedaan tren.";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("Dumbbell")) {
            return "Catatan: berat dumbbell pada tabel dihitung untuk satu dumbbell.";
        }

        if (tags.some((tag) => ["Machine", "Cable", "Smith machine"].includes(tag))) {
            return "Catatan: beban yang tertera pada machine dan cable dapat berbeda menurut merek dan mekanisme alat. Gunakan sebagai referensi untuk kondisi alat yang sebanding.";
        }

        return `Catatan: barbell standar di gym umumnya berbobot ${unit === "lb" ? "44 lb" : "20 kg"}.`;
    }

    if (localeCode === "pt-br") {
        if (measurementKind === "reps") {
            return "Nota: os valores da tabela são referências de repetições possíveis em uma série. Dados por peso corporal ajudam a estimar carga relativa, e dados por idade ajudam a observar tendências.";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("Halteres")) {
            return "Nota: a carga de halter indicada na tabela corresponde a um halter.";
        }

        if (tags.some((tag) => ["Máquina", "Cabo", "Smith machine"].includes(tag))) {
            return "Nota: a carga exibida em máquinas e cabos pode variar por fabricante e configuração. Use estes valores como referência em equipamentos com condições semelhantes.";
        }

        return `Nota: uma barra padrão de academia geralmente pesa ${unit === "lb" ? "44 lb" : "20 kg"}.`;
    }

    if (localeCode === "en") {
        if (measurementKind === "reps") {
            return "Note: The table values are reference rep counts for one set. Bodyweight data can help estimate relative load, while age data can show trend differences.";
        }

        const tags = inferEquipmentTags(exercise.slug, localeCode);
        if (tags.includes("Dumbbell")) {
            return "Note: Dumbbell weights in the table are for one dumbbell.";
        }

        if (tags.some((tag) => ["Machine", "Cable", "Smith machine"].includes(tag))) {
            return "Note: The displayed load on machines and cables can vary by manufacturer and setup. Use these values as a comparison reference under similar equipment conditions.";
        }

        return `Note: A standard gym barbell usually weighs ${unit === "lb" ? "44 lb" : "20 kg"}.`;
    }

    if (measurementKind === "reps") {
        return "참고: 표의 수치는 한 세트에서 수행할 수 있는 반복 횟수의 기준입니다. 체중별 데이터는 상대적 부담을, 나이별 데이터는 경향 차이를 보는 데 활용하세요.";
    }

    const tags = inferEquipmentTags(exercise.slug, localeCode);
    if (tags.includes("덤벨")) {
        return "참고: 표에 표시된 덤벨 중량은 덤벨 한 개 기준입니다.";
    }

    if (tags.some((tag) => ["머신", "케이블", "스미스머신"].includes(tag))) {
        return "참고: 머신과 케이블의 표시 중량은 제조사마다 차이가 있습니다. 같은 조건의 기구에서 비교하는 기준으로 사용하세요.";
    }

    return `참고: 일반적인 헬스장 바벨은 기본적으로 ${unit === "lb" ? "44lb" : "20kg"}입니다.`;
}

function replaceJapaneseText(html, localeCode = "ko") {
    let next = html;
    const muscleGroups = localeCode === "en"
        ? MUSCLE_GROUPS_EN
        : localeCode === "fr"
        ? MUSCLE_GROUPS_FR
        : localeCode === "es"
            ? MUSCLE_GROUPS_ES
            : localeCode === "de"
                ? MUSCLE_GROUPS_DE
                : localeCode === "id"
                    ? MUSCLE_GROUPS_ID
                : localeCode === "pt-br"
                    ? MUSCLE_GROUPS_PT_BR
                : localeCode === "zh-hant"
                    ? MUSCLE_GROUPS_ZH_HANT
                    : localeCode === "zh-hans"
                        ? MUSCLE_GROUPS_ZH_HANS
                        : MUSCLE_GROUPS_KO;
    const muscles = localeCode === "en"
        ? MUSCLES_EN
        : localeCode === "fr"
        ? MUSCLES_FR
        : localeCode === "es"
            ? MUSCLES_ES
            : localeCode === "de"
                ? MUSCLES_DE
                : localeCode === "id"
                    ? MUSCLES_ID
                : localeCode === "pt-br"
                    ? MUSCLES_PT_BR
                : localeCode === "zh-hant"
                    ? MUSCLES_ZH_HANT
                    : localeCode === "zh-hans"
                        ? MUSCLES_ZH_HANS
                        : MUSCLES_KO;
    const replacements = localeCode === "en"
        ? JAPANESE_TO_ENGLISH_TEXT
        : localeCode === "fr"
        ? JAPANESE_TO_FRENCH_TEXT
        : localeCode === "es"
            ? JAPANESE_TO_SPANISH_TEXT
            : localeCode === "de"
                ? JAPANESE_TO_GERMAN_TEXT
                : localeCode === "id"
                    ? JAPANESE_TO_INDONESIAN_TEXT
                : localeCode === "pt-br"
                    ? JAPANESE_TO_PORTUGUESE_TEXT
                : localeCode === "zh-hant"
                    ? JAPANESE_TO_ZH_HANT_TEXT
                    : localeCode === "zh-hans"
                        ? JAPANESE_TO_ZH_HANS_TEXT
                        : JAPANESE_TO_KOREAN_TEXT;

    Object.entries(muscleGroups).forEach(([ja, localized]) => {
        next = next.replaceAll(ja, localized);
    });

    Object.entries(muscles).forEach(([ja, localized]) => {
        next = next.replaceAll(ja, localized);
    });

    replacements.forEach(([ja, localized]) => {
        next = next.replaceAll(ja, localized);
    });

    return next;
}

function mapSimplifiedChineseObject(record, overrides = {}) {
    if (Array.isArray(record)) {
        return record.map((value, index) => Object.prototype.hasOwnProperty.call(overrides, index) ? overrides[index] : simplifyChineseText(value));
    }

    return Object.fromEntries(Object.entries(record || {}).map(([key, value]) => {
        if (Object.prototype.hasOwnProperty.call(overrides, key)) {
            return [key, overrides[key]];
        }

        return [key, simplifyChineseText(value)];
    }));
}

function simplifyChineseText(value) {
    if (typeof value === "function") {
        return (...args) => simplifyChineseText(value(...args));
    }

    if (Array.isArray(value)) {
        return value.map((item) => simplifyChineseText(item));
    }

    if (value && typeof value === "object") {
        return mapSimplifiedChineseObject(value);
    }

    return String(value || "")
        .replaceAll("查詢", "查询")
        .replaceAll("詢問", "咨询")
        .replaceAll("支援", "支持")
        .replaceAll("切換", "切换")
        .replaceAll("回覆", "回复")
        .replaceAll("身分", "身份")
        .replaceAll("刊載", "刊载")
        .replaceAll("資訊", "信息")
        .replaceAll("使用者", "用户")
        .replaceAll("個人化", "个性化")
        .replaceAll("電子郵件", "电子邮件")
        .replaceAll("伺服器", "服务器")
        .replaceAll("透過", "通过")
        .replaceAll("設定", "设置")
        .replaceAll("重量訓練資料庫", "力量训练数据库")
        .replaceAll("訓練動作", "训练动作")
        .replaceAll("硬舉", "硬拉")
        .replaceAll("伏地挺身", "俯卧撑")
        .replaceAll("弓箭步", "弓步")
        .replaceAll("自體重", "自重")
        .replaceAll("資料庫", "数据库")
        .replaceAll("資料", "数据")
        .replaceAll("數據", "数据")
        .replaceAll("力量標準", "力量标准")
        .replaceAll("平均次數", "平均次数")
        .replaceAll("標準次數", "标准次数")
        .replaceAll("訓練", "训练")
        .replaceAll("註：", "注：")
        .replaceAll("飛鳥", "飞鸟")
        .replaceAll("目標肌群", "目标肌群")
        .replace(/[體國與為個動練訓數據資標準頁語關聯絡隱項錄圖則廣導覽徑髖鉸鏈協調穩輔後內轉義寫發復聲權條務變經許擾損礙營運責會盡維誤產瀏覽資訊趨勢網站顯應確認齡連結臉藥拋懸圓鎖腳較庫選擇繼續歸類進階級學從開啟統總簡雙單區塊裡這舉臥鈴槓繩纜機彎鍵後頸歐過頭側圓滾輪嚴澤茲醫麼紀說並針對專該亞撲鳥暫傑錘師諾軍鑽寬墊橋驢環撐捲羅馬聳夾壓視參註別規飛點]/g, (char) => ({
            體: "体", 國: "国", 與: "与", 為: "为", 個: "个", 動: "动", 練: "练", 訓: "训", 數: "数", 據: "据", 資: "资", 標: "标", 準: "准", 頁: "页", 語: "语", 關: "关", 聯: "联", 絡: "络", 隱: "隐", 項: "项", 錄: "录", 圖: "图", 則: "则", 廣: "广", 導: "导", 覽: "览", 徑: "径", 髖: "髋", 鉸: "铰", 鏈: "链", 協: "协", 調: "调", 穩: "稳", 輔: "辅", 後: "后", 內: "内", 轉: "转", 義: "义", 寫: "写", 發: "发", 復: "复", 聲: "声", 權: "权", 條: "条", 務: "务", 變: "变", 經: "经", 許: "许", 擾: "扰", 損: "损", 礙: "碍", 營: "营", 運: "运", 責: "责", 會: "会", 盡: "尽", 維: "维", 誤: "误", 產: "产", 瀏: "浏", 訊: "讯", 趨: "趋", 勢: "势", 網: "网", 顯: "显", 應: "应", 確: "确", 認: "认", 齡: "龄", 連: "连", 結: "结", 臉: "脸", 藥: "药", 拋: "抛", 懸: "悬", 圓: "圆", 鎖: "锁", 腳: "脚", 較: "较", 庫: "库", 選: "选", 擇: "择", 繼: "继", 續: "续", 歸: "归", 類: "类", 進: "进", 階: "阶", 級: "级", 學: "学", 從: "从", 開: "开", 啟: "启", 統: "统", 總: "总", 簡: "简", 雙: "双", 單: "单", 區: "区", 塊: "块", 裡: "里", 這: "这", 舉: "举", 臥: "卧", 鈴: "铃", 槓: "杠", 繩: "绳", 纜: "缆", 機: "机", 彎: "弯", 鍵: "键", 頸: "颈", 歐: "欧", 過: "过", 頭: "头", 側: "侧", 滾: "滚", 輪: "轮", 嚴: "严", 澤: "泽", 茲: "兹", 醫: "医", 麼: "么", 紀: "纪", 說: "说", 並: "并", 針: "针", 對: "对", 專: "专", 該: "该", 亞: "亚", 撲: "扑", 鳥: "鸟", 暫: "暂", 傑: "杰", 錘: "锤", 師: "师", 諾: "诺", 軍: "军", 鑽: "钻", 寬: "宽", 墊: "垫", 橋: "桥", 驢: "驴", 環: "环", 撐: "撑", 捲: "卷", 羅: "罗", 馬: "马", 聳: "耸", 夾: "夹", 壓: "压", 視: "视", 參: "参", 註: "注", 別: "别", 規: "规", 飛: "飞", 點: "点" }[char] || char))
        .replace(/[詢換載設無覆]/g, (char) => ({ 詢: "询", 換: "换", 載: "载", 設: "设", 無: "无", 覆: "复" }[char] || char));
}


function capitalizeSpanish(value) {
    const text = String(value || "").trim();
    return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

function capitalizeFrench(value) {
    const text = String(value || "").trim();
    return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

function capitalizeIndonesian(value) {
    const text = String(value || "").trim();
    return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

function toGermanTitle(value) {
    const text = String(value || "").trim();
    return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

function toEnglishTitle(value) {
    return String(value || "")
        .split(" ")
        .map((word) => word.split("-").map(capitalizeEnglishWord).join("-"))
        .join(" ")
        .replace(/\bEz\b/g, "EZ")
        .replace(/\bT-Bar\b/g, "T-Bar")
        .trim();
}

function capitalizeEnglishWord(value) {
    if (!value) {
        return "";
    }

    if (/^(EZ|Y|Z|JM|AB)$/i.test(value)) {
        return value.toUpperCase();
    }

    return `${value.charAt(0).toUpperCase()}${value.slice(1).toLowerCase()}`;
}

function toTitleCase(value) {
    return value
        .split("-")
        .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
        .join(" ");
}

function uniqueList(values) {
    return [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))];
}


function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
