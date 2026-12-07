(function (root) {
  "use strict";

  // Original learner wording. Treccani references support the grammatical distinctions.
  const source = { attribution: "Passato Prossimo learner wording · Treccani grammar references", date: "2026-12-07" };
  const license = { identifier: "LicenseRef-Passato-Original", notice: "Original project wording, all rights reserved." };
  const review = { status: "accepted-editorial-treatment", reviewer: "Project user", date: "2026-12-07" };
  const register = { value: "unassessed" };
  const entries = [
    {
      headword: "a",
      references: ["https://www.treccani.it/enciclopedia/a-preposizione_(La-grammatica-italiana)/"],
      uses: [
        ["Preposition", "To for destinations and recipients. At or in for places and times."],
        ["Verb pattern", "In cominciare a leggere, the whole pattern means “to start reading.”"]
      ]
    },
    {
      headword: "una",
      references: ["https://www.treccani.it/vocabolario/uno/"],
      uses: [
        ["Indefinite article", "A or an before a feminine singular noun, as in una mela (an apple)."],
        ["Cardinal numeral", "One when counting, as in una mela, non due (one apple, not two)."],
        ["Indefinite pronoun", "One, as in una di queste sere (one of these evenings)."]
      ]
    },
    {
      headword: "nel",
      references: ["https://www.treccani.it/vocabolario/in1/"],
      uses: [
        ["Preposition + definite article", "In + il. Often in the or into the, as in nel parco. With a year, nel 1900 means “in 1900.”"]
      ]
    },
    {
      headword: "della",
      references: ["https://www.treccani.it/enciclopedia/di-preposizione_(La-grammatica-italiana)/","https://www.treccani.it/enciclopedia/articolo-partitivo_(La-grammatica-italiana)/"],
      uses: [
        ["Preposition + definite article", "Di + la. Often of the. La porta della stanza means “the door of the room.”"],
        ["Partitive article", "Some, for an unspecified amount. Ho comprato della farina means “I bought some flour.” English can also leave out “some.”"]
      ]
    },
  ].map(({ headword, references, uses }) => ({
    headword,
    exactOnly: true,
    source,
    license,
    review,
    register,
    confidence: "unassessed",
    references,
    groups: uses.map(([pos, text]) => ({
      pos,
      definition: { text, language: "en" },
      source,
      license,
      review,
      register,
      confidence: "unassessed",
      references: headword === "della"
        ? [references[pos === "Partitive article" ? 1 : 0]]
        : references
    })),
    notes: [],
    annotations: [],
    senses: [],
    otherSections: [],
    supplemental: [],
    aliases: [],
    legacy: {}
  }));

  const provider = root.PASSATO_REVIEWED_VERBS;
  root.PASSATO_REVIEWED_VERBS = { ...provider, entries: [...provider.entries, ...entries] };
})(window);
