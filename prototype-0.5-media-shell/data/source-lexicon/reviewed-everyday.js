(function (root) {
  "use strict";

  // These are exact surface treatments. The display form never groups learner history.
  const source = { attribution: "Passato Prossimo learner notes · Treccani references", date: "2026-12-30" };
  const license = { identifier: "LicenseRef-Passato-Original", notice: "Original project wording, all rights reserved." };
  const review = { status: "accepted-editorial-treatment", reviewer: "Project owner", date: source.date,
    scope: "General meaning distinctions only. Sentence interpretation remains open." };
  const register = { value: "unassessed" };
  function entry(headword, dictionaryForm, uses, refs = [dictionaryForm]) {
    const references = refs.map(name => "https://www.treccani.it/vocabolario/" + name + "/");
    const metadata = { source, license, review, register, confidence: "unassessed", references };
    return {
      ...metadata, headword, dictionaryForm, exactOnly: true,
      groups: uses.map(([pos, text]) => ({ ...metadata, pos, definition: { text, language: "en" } })),
      notes: [], annotations: [], senses: [], otherSections: [], supplemental: [], aliases: [], legacy: {}
    };
  }

  const entries = [
    entry("bambino", "bambino", [
      ["Noun", "Child or little boy. Il bambino dorme means “The child is sleeping.”"],
      ["Breed name", "Bambino can also name a breed of cat."]
    ]),
    entry("donna", "donna", [
      ["Noun", "Woman. La donna legge means “The woman is reading.”"],
      ["Chess", "The queen. Muovo la donna means “I move the queen.”"]
    ]),
    entry("grande", "grande", [
      ["Adjective", "Big or large in un grande palazzo. Great in una grande artista."],
      ["Noun", "Grande can refer to greatness, as in il grande e il sublime."]
    ]),
    entry("primo", "primo", [
      ["Ordinal", "First, as in il primo giorno (the first day)."],
      ["Mathematics", "Numero primo means “prime number.”"]
    ]),
    entry("piano", "piano", [
      ["Noun", "A plan in un piano di viaggio, or a floor in al terzo piano. Il piano cambia needs more context."],
      ["Adverb", "Slowly in vai piano, or softly in parla piano."]
    ]),
    entry("stessa", "stesso", [
      ["Adjective", "Same. La stessa cosa means “the same thing.”"],
      ["Emphasis", "Lei stessa lo dice means “She says it herself.”"]
    ]),
    entry("stesso", "stesso", [
      ["Adjective", "Same. Lo stesso libro means “the same book.”"],
      ["Emphasis", "Lui stesso lo dice means “He says it himself.”"],
      ["Expression", "Vado lo stesso means “I’m going anyway.”"]
    ])
  ];
  for (const form of ["chiave", "chiavi"]) {
    entries.push(entry(form, "chiave", [
      ["Noun", "Chiave means “key.” Chiavi is the plural, as in le chiavi di casa (house keys)."],
      ["Music", "A clef, as in chiave di sol or chiave di fa. A piece’s key is its tonalità. Piano keys are tasti del pianoforte."]
    ], ["chiave", "tonalita", "tasto"]));
  }
  const provider = root.PASSATO_REVIEWED_VERBS;
  root.PASSATO_REVIEWED_VERBS = { ...provider, entries: [...provider.entries, ...entries] };
})(window);
