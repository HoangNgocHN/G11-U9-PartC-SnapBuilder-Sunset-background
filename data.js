/**
 * DATA.JS - Snap Builder
 * ========================
 * 14 câu Sentence Builder từ Slide 34-36.
 * Click thẻ theo đúng thứ tự nhanh → combo.
 */

const QUESTIONS = [
  { pieces: ["on", "social media", "I", "photos", "share"], answer: ["I", "share", "photos", "on", "social media"], sentence: "I share photos on social media.", vocabWord: "social media", vocabDef: "websites/apps where people share their photos" },
  { pieces: ["many images", "on", "her phone", "she", "sees"], answer: ["she", "sees", "many images", "on", "her phone"], sentence: "She sees many images on her phone.", vocabWord: "images", vocabDef: "pictures you see online or in real life" },
  { pieces: ["in my class", "normal people", "are", "there"], answer: ["there", "are", "normal people", "in my class"], sentence: "There are normal people in my class.", vocabWord: "normal people", vocabDef: "people like you and me, not famous" },
  { pieces: ["his friend", "he", "helps", "behaviour", "shows good"], answer: ["he", "shows good", "behaviour", "helps", "his friend"], sentence: "He shows good behaviour and helps his friend.", vocabWord: "behaviour", vocabDef: "how someone acts" },
  { pieces: ["student", "another", "hits", "he", "violence", "physical", "is", "This"], answer: ["he", "hits", "another", "student", "This", "is", "physical", "violence"], sentence: "He hits another student. This is physical violence.", vocabWord: "physical violence", vocabDef: "hurting someone's body (e.g. hitting, kicking)" },
  { pieces: ["in class", "silence", "in", "sits", "he"], answer: ["he", "sits", "in", "silence", "in class"], sentence: "He sits in silence in class.", vocabWord: "in silence", vocabDef: "without speaking or making noise" },
  { pieces: ["big", "difference", "I", "see", "a"], answer: ["I", "see", "a", "big", "difference"], sentence: "I see a big difference.", vocabWord: "difference", vocabDef: "the way something is not the same as something else" },
  { pieces: ["before exams", "feels", "he", "pressure", "academic"], answer: ["he", "feels", "academic", "pressure", "before exams"], sentence: "He feels academic pressure before exams.", vocabWord: "academic pressure", vocabDef: "stress from school work and studying" },
  { pieces: ["parents", "expectations", "high", "have", "his"], answer: ["his", "parents", "have", "high", "expectations"], sentence: "His parents have high expectations.", vocabWord: "family expectations", vocabDef: "what your family wants you to do or achieve" },
  { pieces: ["these", "reasons", "main", "are", "the"], answer: ["these", "are", "the", "main", "reasons"], sentence: "These are the main reasons.", vocabWord: "main reasons", vocabDef: "the most important reasons" },
  { pieces: ["students", "issue", "for", "a", "is", "this", "common"], answer: ["this", "is", "a", "common", "issue", "for", "students"], sentence: "This is a common issue for students.", vocabWord: "common issue", vocabDef: "a problem that many people have" },
  { pieces: ["after school", "centre", "studies", "she", "at", "an", "educational"], answer: ["she", "studies", "at", "an", "educational", "centre", "after school"], sentence: "She studies at an educational centre after school.", vocabWord: "educational centre", vocabDef: "a place where people go to study or learn" },
  { pieces: ["students", "survey", "gives", "the", "teacher", "a"], answer: ["the", "teacher", "gives", "a", "survey", "students"], sentence: "The teacher gives a survey to students.", vocabWord: "survey", vocabDef: "a set of questions used to collect information" },
  { pieces: ["secondary school", "studies", "at", "he", "a"], answer: ["he", "studies", "at", "a", "secondary school"], sentence: "He studies at a secondary school.", vocabWord: "secondary school", vocabDef: "a school for teenagers" }
];

/** Timer per round (ms) — tăng dần */
function getTimer(completed) {
  if (completed < 5)  return 15000;
  if (completed < 10) return 12000;
  return 10000;
}
