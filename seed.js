// MongoDB seed script
// Usage: mongosh mongodb://localhost:27017/davidfragt seed.js

db = db.getSiblingDB("davidfragt");

// Categories
const categories = [
  { _id: ObjectId(), name: "A oder B", slug: "a-oder-b", description: "Entscheide dich zwischen zwei Optionen", icon: "🔀", sortOrder: 0, createdAt: new Date() },
  { _id: ObjectId(), name: "Würdest du eher", slug: "wuerdest-du-eher", description: "Hypothetische Entscheidungen", icon: "🤔", sortOrder: 1, createdAt: new Date() },
  { _id: ObjectId(), name: "Deep Talk", slug: "deep-talk", description: "Tiefgründige Fragen für echte Gespräche", icon: "💬", sortOrder: 2, createdAt: new Date() },
  { _id: ObjectId(), name: "Kennenlern-Fragen", slug: "kennenlern-fragen", description: "Perfekt fürs erste Date oder neue Bekanntschaften", icon: "👋", sortOrder: 3, createdAt: new Date() },
  { _id: ObjectId(), name: "Party", slug: "party", description: "Lustige Fragen für Spieleabende", icon: "🎉", sortOrder: 4, createdAt: new Date() },
  { _id: ObjectId(), name: "Beziehung", slug: "beziehung", description: "Fragen für Paare und langjährige Freunde", icon: "❤️", sortOrder: 5, createdAt: new Date() },
];

db.categories.drop();
db.categories.insertMany(categories);

const catMap = {};
categories.forEach(c => { catMap[c.slug] = c._id.toHexString(); });

// Questions
const questions = [
  // A oder B
  { text: "Koffer nachm Urlaub direkt ausräumen oder liegen lassen?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Flugzeug. Fenster, Mitte oder Gangplatz?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wenn ich ne Flasche zudrehe und dann aber nicht mehr auf bekomme. Bin ich zu stark oder zu schwach?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wie sehen deine Alarme aufm Handy aus? Einer oder 10.000?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Lieber Gastgeber oder Gast?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },

  // Würdest du eher
  { text: "Was wärst du lieber? ZIP Datei, Mail Anhang, Excel Zelle?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wenn du ein Tier wärst, was für eins?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wenn du ein Gebäck wärst, welches? (Weißbrot, Laugenbrötchen, Apfeltasche)", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Welche Hundeart wärst du? Oder ne Katze?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Welcher Disney character wärst du? (Marvel und Star Wars erlaubt) Prinzessin?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Welcher Musik Künstler:in wärst du?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Welches Autoteil wärst du?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },

  // Deep Talk
  { text: "Was ist für dich Erfolg?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wieso gibt es kein Verb für Effizienz? Das passt überhaupt nicht zum Adjektiv", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wie gehst du mit Stille um? Fängst du Gespräche an?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Bist du ein überdurchschnittlich guter Autofahrer? Was macht einen guten Autofahrer aus?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },

  // Kennenlern-Fragen
  { text: "Was macht ein Date zu einem Date?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Wofür kann man dich bei Wer Wird Millionär anrufen? Bis zu welcher Summe?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Was könntest du gleich gut wie Serena Williams?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Deine Meinung zu Urlaub in Dubai?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Was ist deine Meinung zum rosa Trikot der Männer Nationalmannschaft?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Was ist für dich ein perfekter Urlaubs(Tag)?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Was war das wertvollste das du jemals gewonnen hast (Gewinnspiel)?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },

  // Party
  { text: "Ranking was am einfachsten zu fahren ist: Flugzeug, Hubschrauber, Panzer oder LKW", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Du bekommst Zwillinge. Die Namen sind Salz und Pfeffer. Wer bekommt was?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Darf man mit ner Übergangsjacke durch ne Unterführung laufen?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
  { text: "Bezahlt ein Pfarrer Kirchensteuer?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },

  // Beziehung
  { text: "Würdest du mich auch mögen wenn ich ein Wurm wäre?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faq: null, createdAt: new Date() },
];

db.questions.drop();
db.questions.insertMany(questions);

print(`Seeded ${categories.length} categories and ${questions.length} questions.`);
