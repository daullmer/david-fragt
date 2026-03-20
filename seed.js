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
  { text: "Kaffee oder Tee?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Frühaufsteher oder Nachteule?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Berge oder Meer?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Anrufen oder Schreiben?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Süß oder Herzhaft?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Netflix oder Kino?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Sommer oder Winter?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Stadt oder Land?", categoryId: catMap["a-oder-b"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },

  // Würdest du eher
  { text: "Würdest du eher nie wieder Musik hören oder nie wieder Filme schauen?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher immer sagen müssen, was du denkst, oder nie wieder sprechen können?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher in die Vergangenheit oder in die Zukunft reisen?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher unsichtbar sein oder fliegen können?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher 10 Sprachen sprechen oder jedes Instrument spielen können?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher Gedanken lesen oder in die Zukunft sehen können?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher nie wieder kochen oder nie wieder bestellen?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Würdest du eher 1 Jahr lang nur Pizza oder nur Sushi essen?", categoryId: catMap["wuerdest-du-eher"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },

  // Deep Talk
  { text: "Was ist etwas, das du als Kind geglaubt hast und heute lustig findest?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was würdest du ändern, wenn du deinen Lebensweg nochmal gehen könntest?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wann hast du dich das letzte Mal richtig lebendig gefühlt?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was bedeutet Erfolg für dich persönlich?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welche Frage würdest du dir selbst stellen, wenn du ehrlich wärst?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist eine Sache, die du nie jemandem erzählt hast?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welchen Rat hättest du gerne vor 5 Jahren bekommen?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wovor hast du am meisten Angst — und warum?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was macht dich wirklich glücklich, auch wenn es niemand versteht?", categoryId: catMap["deep-talk"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },

  // Kennenlern-Fragen
  { text: "Was war dein schönstes Reiseerlebnis?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was macht ein erstes Date für dich zu einem guten Date?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welchen Song hörst du gerade in Dauerschleife?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wenn du eine Superkraft hättest, welche wäre es?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist dein guilty pleasure?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welche drei Dinge würdest du auf eine einsame Insel mitnehmen?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist das Spontanste, das du je gemacht hast?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welches Buch oder welcher Film hat dich am meisten beeinflusst?", categoryId: catMap["kennenlern-fragen"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },

  // Party
  { text: "Was war das Peinlichste, das dir je passiert ist?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welcher war der schlimmste Anmachspruch, den du je gehört hast?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist die seltsamste Sache in deinem Kühlschrank gerade?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wenn du ein Tier wärst, welches und warum?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist dein geheimer Partytrick?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welchen Promi würdest du gerne mal treffen?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was war die beste Ausrede, die du je erfunden hast?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Dein peinlichster Song in der Playlist?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was war die verrückteste Wette, die du je eingegangen bist?", categoryId: catMap["party"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },

  // Beziehung
  { text: "Was ist etwas, das du an mir bewunderst, aber noch nie gesagt hast?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wann hast du zum ersten Mal gemerkt, dass du Gefühle für mich hast?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist ein Kompromiss, den du in unserer Beziehung gerne findest?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was ist unser schönster gemeinsamer Moment?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Welches Abenteuer willst du unbedingt noch mit mir erleben?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was gibt dir in unserer Beziehung Sicherheit?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Was wolltest du mich schon immer fragen, hast dich aber nie getraut?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
  { text: "Wo siehst du uns in fünf Jahren?", categoryId: catMap["beziehung"], status: "PUBLISHED", votesUp: 0, votesDown: 0, faqs: [], createdAt: new Date() },
];

db.questions.drop();
db.questions.insertMany(questions);

print(`Seeded ${categories.length} categories and ${questions.length} questions.`);
