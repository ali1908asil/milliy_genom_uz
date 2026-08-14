// Seed script — populates KnowledgeBase + demo accounts + sample results
// Run: bun run db:seed
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";
import { KB_MARKERS_EXTRA } from "./kb-markers-extra";
import { KB_DISEASES } from "./kb-diseases";

const db = new PrismaClient();

// Simple password hash for demo accounts (NOT for production — MOCK only)
function hashPwd(pwd: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pwd, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

// 12+ KnowledgeBase markers per spec (TSH, D vitamin, temir/ferritin, gemoglobin, glyukoza, xolesterin, ...)
const KB_SEED = [
  {
    key: "HGB",
    nameUz: "Gemoglobin",
    nameRu: "Гемоглобин",
    category: "A",
    refLow: 120,
    refHigh: 160,
    unit: "g/L",
    explainUz:
      "Gemoglobin qondagi kislorodni tashuvchi oqsil. U organizmga yetarli kislorod bor-yo'qligini ko'rsatadi.",
    explainRu:
      "Гемоглобин — белок, переносящий кислород в крови. Показывает, достаточно ли кислорода получает организм.",
    lowMeansUz:
      "Past gemoglobin (anemiya ehtimoli) — charchoq, rangparlik. Sababini aniqlash uchun shifokorga murojaat qiling.",
    highMeansUz:
      "Yuqori gemoglobin — suvsizlanish yoki boshqa sabab bo'lishi mumkin. Shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki gematologga murojaat qiling.",
  },
  {
    key: "TSH",
    nameUz: "TSH (qalqonsimon bez)",
    nameRu: "ТТГ (щитовидная железа)",
    category: "A",
    refLow: 0.4,
    refHigh: 4.0,
    unit: "mIU/L",
    explainUz:
      "TSH — qalqonsimon bez gormoni faoliyatini boshqaruvchi ko'rsatkich. Metabolizm va energiya balansiga ta'sir qiladi.",
    explainRu:
      "ТТГ — показатель, регулирующий работу щитовидной железы. Влияет на обмен веществ и энергетический баланс.",
    lowMeansUz:
      "Past TSH — qalqonsimon bez haddan tashqari faol bo'lishi mumkin. Endokrinologga murojaat qiling.",
    highMeansUz:
      "Yuqori TSH — qalqonsimon bez sustligi ehtimoli. Endokrinologga murojaat qiling.",
    nextStepUz: "Endokrinologga murojaat qiling.",
  },
  {
    key: "VITD",
    nameUz: "D vitamini (25-OH)",
    nameRu: "Витамин D (25-OH)",
    category: "A",
    refLow: 30,
    refHigh: 100,
    unit: "ng/mL",
    explainUz:
      "D vitamini suyak salomatligi, immunitet va umumiy farovonlik uchun muhim. Quyoshda kam bo'lish va oziq-ovqat yetishmasligi kamomadga olib keladi.",
    explainRu:
      "Витамин D важен для здоровья костей, иммунитета и общего самочувствия.",
    lowMeansUz:
      "Past D vitamini — suyaklar zaiflashishi, charchoq ko'payishi mumkin. Shifokor bilan maslahatlashing.",
    highMeansUz:
      "Juda yuqori D vitamini — zararli bo'lishi mumkin. Shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki endokrinologga murojaat qiling.",
  },
  {
    key: "FE",
    nameUz: "Temir (serum)",
    nameRu: "Железо (сыворотка)",
    category: "A",
    refLow: 9,
    refHigh: 30,
    unit: "µmol/L",
    explainUz:
      "Temir organizmdagi kislorod tashish va energiya ishlab chiqarishda muhim rol o'ynaydi.",
    explainRu: "Железо важно для транспорта кислорода и выработки энергии.",
    lowMeansUz:
      "Past temir — charchoq, rangparlik. Sababini terapevt aniqlaydi.",
    highMeansUz:
      "Yuqori temir — organizmda to'planishi mumkin. Shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki gematologga murojaat qiling.",
  },
  {
    key: "FERR",
    nameUz: "Ferritin",
    nameRu: "Ферритин",
    category: "A",
    refLow: 15,
    refHigh: 200,
    unit: "ng/mL",
    explainUz:
      "Ferritin — organizmdagi temir zaxirasini ko'rsatuvchi ko'rsatkich. Anemiya sababini aniqlashda muhim.",
    explainRu: "Ферритин показывает запасы железа в организме.",
    lowMeansUz:
      "Past ferritin — temir zaxirasi yetishmayapti. Shifokor bilan maslahatlashing.",
    highMeansUz:
      "Yuqori ferritin — yallig'lanish yoki boshqa sabab bo'lishi mumkin. Shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki gematologga murojaat qiling.",
  },
  {
    key: "GLU",
    nameUz: "Glyukoza (qon)",
    nameRu: "Глюкоза (кровь)",
    category: "B",
    refLow: 3.9,
    refHigh: 6.1,
    unit: "mmol/L",
    explainUz:
      "Glyukoza — qondagi qand miqdori. Diabet xavfini erta ko'rsatuvchi muhim ko'rsatkich.",
    explainRu: "Глюкоза — уровень сахара в крови.",
    lowMeansUz:
      "Past glyukoza — charchoq, bosh aylanishi. Shifokor bilan maslahatlashing.",
    highMeansUz:
      "Yuqori glyukoza — diabet xavfi indikatori. Endokrinologga murojaat qiling.",
    nextStepUz: "Endokrinologga murojaat qiling.",
  },
  {
    key: "CHOL",
    nameUz: "Umumiy xolesterin",
    nameRu: "Общий холестерин",
    category: "B",
    refLow: 0,
    refHigh: 5.2,
    unit: "mmol/L",
    explainUz:
      "Xolesterin — yurak-qon tomir salomatligi ko'rsatkichi. Yuqori daraja yurak xavfini bildiradi.",
    explainRu: "Холестерин — показатель сердечно-сосудистого здоровья.",
    lowMeansUz: "Past xolesterin — kam uchraydi, shifokor bilan maslahatlashing.",
    highMeansUz:
      "Yuqori xolesterin — yurak-qon tomir xavfi. Kardiologga murojaat qiling.",
    nextStepUz: "Kardiologga murojaat qiling.",
  },
  {
    key: "HDL",
    nameUz: "HDL (yaxshi xolesterin)",
    nameRu: "Холестерин ЛПВП",
    category: "B",
    refLow: 1.0,
    refHigh: 999,
    unit: "mmol/L",
    explainUz:
      "HDL — 'yaxshi' xolesterin, organizmni yurak xavfidan himoya qiladi. Yuqori bo'lishi yaxshi.",
    explainRu: "ЛПВП — «хороший» холестерин.",
    lowMeansUz:
      "Past HDL — yurak xavfi oshadi. Kardiologga murojaat qiling.",
    highMeansUz: "Yuqori HDL — yaxshi ko'rsatkich.",
    nextStepUz: "Kardiologga murojaat qiling.",
  },
  {
    key: "LDL",
    nameUz: "LDL (yomon xolesterin)",
    nameRu: "Холестерин ЛПНП",
    category: "B",
    refLow: 0,
    refHigh: 3.0,
    unit: "mmol/L",
    explainUz:
      "LDL — 'yomon' xolesterin. Yuqori darajasi qon tomirlariga to'planib, yurak xavfini oshiradi.",
    explainRu: "ЛПНП — «плохой» холестерин.",
    lowMeansUz: "Past LDL — yaxshi ko'rsatkich.",
    highMeansUz: "Yuqori LDL — yurak xavfi. Kardiologga murojaat qiling.",
    nextStepUz: "Kardiologga murojaat qiling.",
  },
  {
    key: "WBC",
    nameUz: "Leykotsitlar (WBC)",
    nameRu: "Лейкоциты",
    category: "A",
    refLow: 4,
    refHigh: 9,
    unit: "10⁹/L",
    explainUz:
      "Leykotsitlar — immunitet hujayralari. Yallig'lanish yoki infeksiya bor-yo'qligini ko'rsatadi.",
    explainRu: "Лейкоциты — клетки иммунитета.",
    lowMeansUz: "Past leykotsitlar — immunitet zaifligi. Shifokor bilan maslahatlashing.",
    highMeansUz:
      "Yuqori leykotsitlar — infeksiya yoki yallig'lanish ehtimoli. Shifokorga murojaat qiling.",
    nextStepUz: "Terapevt yoki gematologga murojaat qiling.",
  },
  {
    key: "PLT",
    nameUz: "Trombotsitlar (PLT)",
    nameRu: "Тромбоциты",
    category: "A",
    refLow: 150,
    refHigh: 400,
    unit: "10⁹/L",
    explainUz:
      "Trombotsitlar — qon ivishini ta'minlovchi hujayralar. Yara bitishida muhim.",
    explainRu: "Тромбоциты обеспечивают свёртывание крови.",
    lowMeansUz: "Past trombotsitlar — qon ketish xavfi. Shifokor bilan maslahatlashing.",
    highMeansUz: "Yuqori trombotsitlar — tromb xavfi. Shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki gematologga murojaat qiling.",
  },
  {
    key: "CREA",
    nameUz: "Kreatinin",
    nameRu: "Креатинин",
    category: "A",
    refLow: 44,
    refHigh: 110,
    unit: "µmol/L",
    explainUz:
      "Kreatinin — buyrak faoliyatini ko'rsatuvchi muhim ko'rsatkich. Buyraklar tomonidan filtrlanadi.",
    explainRu: "Креатинин — показатель функции почек.",
    lowMeansUz: "Past kreatinin — odatda muammo emas.",
    highMeansUz: "Yuqori kreatinin — buyrak faoliyati buzilishi ehtimoli. Nefrologga murojaat qiling.",
    nextStepUz: "Nefrolog yoki terapevtga murojaat qiling.",
  },
  {
    key: "ALT",
    nameUz: "ALT (jigar fermenti)",
    nameRu: "АЛТ",
    category: "A",
    refLow: 0,
    refHigh: 40,
    unit: "U/L",
    explainUz:
      "ALT — jigar hujayralari faoliyatini ko'rsatuvchi ferment. Jigar salomatligini baholashda muhim.",
    explainRu: "АЛТ — фермент печени.",
    lowMeansUz: "Past ALT — muammo emas.",
    highMeansUz: "Yuqori ALT — jigar faoliyati buzilishi ehtimoli. Gastroenterologga murojaat qiling.",
    nextStepUz: "Gastroenterolog yoki terapevtga murojaat qiling.",
  },
  {
    key: "B12",
    nameUz: "B12 vitamini",
    nameRu: "Витамин B12",
    category: "A",
    refLow: 200,
    refHigh: 900,
    unit: "pg/mL",
    explainUz:
      "B12 vitamini — asab tizimi va qon yaratilishi uchun muhim. Vegetarianlarda va ayollarda kam uchraydi.",
    explainRu: "Витамин B12 важен для нервной системы.",
    lowMeansUz: "Past B12 — charchoq, asab muammolari ehtimoli. Shifokor bilan maslahatlashing.",
    highMeansUz: "Yuqori B12 — odatda muammo emas, shifokor bilan maslahatlashing.",
    nextStepUz: "Terapevt yoki nevrologga murojaat qiling.",
  },
];

async function main() {
  console.log("🌱 Seeding Milliy Genom database...");

  // 1. KnowledgeBase
  for (const entry of KB_SEED) {
    await db.knowledgeEntry.upsert({
      where: { key: entry.key },
      update: { ...entry, approvedAt: new Date() },
      create: { ...entry, approvedAt: new Date() },
    });
  }
  console.log(`✅ KnowledgeBase: ${KB_SEED.length} entries`);

  // 3b. Qo'shimcha markerlar (KB kengaytmasi: 17 ta)
  for (const entry of KB_MARKERS_EXTRA) {
    await db.knowledgeEntry.upsert({
      where: { key: entry.key },
      update: { ...entry, approvedAt: new Date() },
      create: { ...entry, approvedAt: new Date() },
    });
  }
  console.log(`✅ KnowledgeBase extra markers: ${KB_MARKERS_EXTRA.length} entries`);

  // 3c. Kasalliklar bilim bazasi (42 ta yozuv)
  for (const d of KB_DISEASES) {
    const { relatedMarkers, ...rest } = d;
    const data = {
      ...rest,
      relatedMarkers: JSON.stringify(relatedMarkers),
      approvedAt: new Date(),
    };
    await db.diseaseEntry.upsert({
      where: { key: d.key },
      update: data,
      create: data,
    });
  }
  console.log(`✅ Disease KB: ${KB_DISEASES.length} entries`);

  // 2. Lab
  const lab = await db.lab.upsert({
    where: { id: "lab-demo-1" },
    update: {},
    create: {
      id: "lab-demo-1",
      name: "BioLab Diagnostika",
      brandLogo: null,
      plan: "per_patient",
    },
  });

  // 3. Corp
  const corp = await db.corp.upsert({
    where: { id: "corp-demo-1" },
    update: {},
    create: { id: "corp-demo-1", name: "Alfa M Chorvachilik", seats: 30 },
  });

  // 4. Users — admin, doctor, lab, corp, 2 users
  const pwd = hashPwd("demo1234");
  const users = [
    { id: "user-admin", role: "ADMIN", name: "Administrator", phone: "+998901234567", pwd },
    { id: "user-doctor", role: "DOCTOR", name: "Dr. Akmal Karimov", phone: "+998902345678", pwd },
    { id: "user-lab", role: "LAB", name: "BioLab Menejer", phone: "+998903456789", pwd, labId: lab.id },
    { id: "user-corp", role: "CORP", name: "Alfa M HR", phone: "+998906789012", pwd, corpId: corp.id },
    { id: "user-1", role: "USER", name: "Sevara Xoliyarova", phone: "+998904567890", pwd },
    { id: "user-2", role: "USER", name: "Asilbek Maxmudov", phone: "+998905678901", pwd },
  ];

  for (const u of users) {
    await db.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id,
        role: u.role,
        name: u.name,
        phone: u.phone,
        passwordHash: u.pwd,
        locale: "uz",
        plan: "FREE",
        labId: u.labId,
        corpId: u.corpId,
      },
    });
  }
  console.log(`✅ Users: ${users.length} (admin, doctor, lab, corp, 2 users)`);

  // 5. Consent for the 2 demo users (so they can use the app immediately)
  for (const uid of ["user-1", "user-2"]) {
    await db.consent.upsert({
      where: { userId: uid },
      update: {},
      create: {
        userId: uid,
        version: "v1.0",
        acceptedAt: new Date(),
        ipAddress: "127.0.0.1",
        isActive: true,
      },
    });
  }
  console.log("✅ Consent: 2 demo users have active consent");

  // 6. Sample results for user-1 (Sevara) — including a B-category (GLU high) to trigger doctor review
  const r1 = await db.healthResult.create({
    data: {
      userId: "user-1",
      source: "MANUAL",
      status: "INTERPRETED",
      takenAt: new Date("2026-06-15"),
      markers: {
        create: [
          { code: "HGB", nameUz: "Gemoglobin", value: 128, unit: "g/L", refLow: 120, refHigh: 160, category: "A", flag: "GREEN", kbEntryKey: "HGB" },
          { code: "TSH", nameUz: "TSH", value: 2.1, unit: "mIU/L", refLow: 0.4, refHigh: 4.0, category: "A", flag: "GREEN", kbEntryKey: "TSH" },
          { code: "VITD", nameUz: "D vitamini", value: 22, unit: "ng/mL", refLow: 30, refHigh: 100, category: "A", flag: "YELLOW", kbEntryKey: "VITD" },
          { code: "GLU", nameUz: "Glyukoza", value: 7.2, unit: "mmol/L", refLow: 3.9, refHigh: 6.1, category: "B", flag: "RED", kbEntryKey: "GLU" },
          { code: "CHOL", nameUz: "Xolesterin", value: 4.8, unit: "mmol/L", refLow: 0, refHigh: 5.2, category: "B", flag: "GREEN", kbEntryKey: "CHOL" },
        ],
      },
    },
  });
  await db.interpretation.create({
    data: {
      resultId: r1.id,
      summaryUz:
        "Gemoglobin (128 g/L) — norma chegarasida. TSH (2.1 mIU/L) — norma chegarasida. D vitamini (22 ng/mL) — norma chegarasiga yaqin, e'tibor talab qiladi. Past D vitamini — suyaklar zaiflashishi, charchoq ko'payishi mumkin. Glyukoza (7.2 mmol/L) — normadan chetda, shifokor bilan maslahatlashing. Yuqori glyukoza — diabet xavfi indikatori.\n\nBu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.",
      nextStepUz: "Endokrinologga murojaat qiling.",
      aiModel: "MOCK-retrieval-v1",
      guardrailPassed: true,
      needsDoctorReview: true,
    },
  });
  await db.auditLog.create({
    data: { interpretId: (await db.interpretation.findUnique({ where: { resultId: r1.id } }))!.id, verdict: "PENDING" },
  });

  // Second result for trend (older)
  const r2 = await db.healthResult.create({
    data: {
      userId: "user-1",
      source: "MANUAL",
      status: "INTERPRETED",
      takenAt: new Date("2026-03-10"),
      markers: {
        create: [
          { code: "HGB", nameUz: "Gemoglobin", value: 118, unit: "g/L", refLow: 120, refHigh: 160, category: "A", flag: "YELLOW", kbEntryKey: "HGB" },
          { code: "TSH", nameUz: "TSH", value: 3.5, unit: "mIU/L", refLow: 0.4, refHigh: 4.0, category: "A", flag: "GREEN", kbEntryKey: "TSH" },
          { code: "VITD", nameUz: "D vitamini", value: 18, unit: "ng/mL", refLow: 30, refHigh: 100, category: "A", flag: "YELLOW", kbEntryKey: "VITD" },
          { code: "GLU", nameUz: "Glyukoza", value: 5.4, unit: "mmol/L", refLow: 3.9, refHigh: 6.1, category: "B", flag: "GREEN", kbEntryKey: "GLU" },
        ],
      },
    },
  });
  await db.interpretation.create({
    data: {
      resultId: r2.id,
      summaryUz:
        "Gemoglobin (118 g/L) — norma chegarasiga yaqin. D vitamini (18 ng/mL) — norma chegarasiga yaqin. Glyukoza (5.4 mmol/L) — norma chegarasida.\n\nBu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.",
      nextStepUz: "Terapevtga murojaat qiling.",
      aiModel: "MOCK-retrieval-v1",
      guardrailPassed: true,
      needsDoctorReview: false,
    },
  });

  // One result for user-2
  const r3 = await db.healthResult.create({
    data: {
      userId: "user-2",
      source: "MANUAL",
      status: "INTERPRETED",
      takenAt: new Date("2026-06-20"),
      markers: {
        create: [
          { code: "HGB", nameUz: "Gemoglobin", value: 155, unit: "g/L", refLow: 120, refHigh: 160, category: "A", flag: "GREEN", kbEntryKey: "HGB" },
          { code: "CHOL", nameUz: "Xolesterin", value: 6.1, unit: "mmol/L", refLow: 0, refHigh: 5.2, category: "B", flag: "RED", kbEntryKey: "CHOL" },
          { code: "LDL", nameUz: "LDL", value: 3.8, unit: "mmol/L", refLow: 0, refHigh: 3.0, category: "B", flag: "RED", kbEntryKey: "LDL" },
        ],
      },
    },
  });
  await db.interpretation.create({
    data: {
      resultId: r3.id,
      summaryUz:
        "Gemoglobin (155 g/L) — norma chegarasida. Xolesterin (6.1 mmol/L) — normadan chetda. LDL (3.8 mmol/L) — normadan chetda. Yuqori xolesterin — yurak-qon tomir xavfi.\n\nBu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.",
      nextStepUz: "Kardiologga murojaat qiling.",
      aiModel: "MOCK-retrieval-v1",
      guardrailPassed: true,
      needsDoctorReview: true,
    },
  });
  await db.auditLog.create({
    data: { interpretId: (await db.interpretation.findUnique({ where: { resultId: r3.id } }))!.id, verdict: "PENDING" },
  });

  // LAB result (white-label demo)
  const r4 = await db.healthResult.create({
    data: {
      userId: "user-2",
      source: "LAB_API",
      status: "INTERPRETED",
      labId: lab.id,
      takenAt: new Date("2026-06-25"),
      markers: {
        create: [
          { code: "HGB", nameUz: "Gemoglobin", value: 142, unit: "g/L", refLow: 120, refHigh: 160, category: "A", flag: "GREEN", kbEntryKey: "HGB" },
          { code: "WBC", nameUz: "Leykotsitlar", value: 6.2, unit: "10⁹/L", refLow: 4, refHigh: 9, category: "A", flag: "GREEN", kbEntryKey: "WBC" },
          { code: "PLT", nameUz: "Trombotsitlar", value: 230, unit: "10⁹/L", refLow: 150, refHigh: 400, category: "A", flag: "GREEN", kbEntryKey: "PLT" },
        ],
      },
    },
  });
  await db.interpretation.create({
    data: {
      resultId: r4.id,
      summaryUz: "Barcha ko'rsatkichlar norma chegarasida.\n\nBu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.",
      nextStepUz: "Shifokoringiz bilan maslahatlashing.",
      aiModel: "MOCK-retrieval-v1",
      guardrailPassed: true,
      needsDoctorReview: false,
    },
  });

  console.log("✅ Sample results: 4 (3 user + 1 lab) with interpretations");

  // 7. Settings (mock flags + pricing)
  await db.appSetting.upsert({
    where: { key: "premium_monthly_uzs" },
    update: {},
    create: { key: "premium_monthly_uzs", value: "49000" },
  });
  await db.appSetting.upsert({
    where: { key: "premium_yearly_uzs" },
    update: {},
    create: { key: "premium_yearly_uzs", value: "490000" },
  });

  console.log("\n🎉 Seed complete!");
  console.log("Demo loginlar (OTP mock — kod konsolda ko'rinadi):");
  console.log("  ADMIN : +998901234567");
  console.log("  DOCTOR: +998902345678");
  console.log("  LAB   : +998903456789");
  console.log("  CORP  : +998906789012");
  console.log("  USER 1: +998904567890");
  console.log("  USER 2: +998905678901");
  console.log("(Parol demo1234 — tezkor kirish uchun)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
