'use strict';
const assert=require('assert/strict');
const {classify}=require('./lib/reviewed-constructions-v2');
const {loadInfinitives}=require('./trial-cercare-patterns');
const targets=new Set(require('./build-reviewed-verbs').read().entries.map(e=>e.headword));targets.add('provare');targets.add('smettere');
const {infinitives, isNoun} = loadInfinitives();
function check(text,lemma,sense,flagged=false){const o=classify(text,targets,infinitives,{isNoun}).find(o=>o.lemma===lemma);assert(o,text);assert.equal(o.provisionalSense,sense,text);assert.equal(o.closerReview,flagged,text);assert.equal(o.uncertainty.eventOutcome,'not-inferred');return o;}
for(const text of ['Cerco di capire.','Cercavo di capire.','Non cerco di capire.','Ho cercato di capire.','Non ho cercato di capire.','Cercavamo di non parlare.'])check(text,'cercare','attempt');
assert(check('Ho cercato di capire.','cercare','attempt').morphology.auxiliaryEvidence);
check('Sono in cerca di capire.','cercare','attempt',true);
check('I cerchi di capire sono strani.','cercare','attempt',true);
check('Ha, cercato di capire.','cercare','attempt',true);
check('Ho sempre cercato di capire.','cercare','attempt',true);
check('Cerco. Di capire non si parla.','cercare','unresolved',true);
check('Cerco di nuovo lavoro.','cercare','unresolved',true);
check('Cerco di farlo.','cercare','unresolved',true);
check('Voglio smettere di fumare.','smettere','stop-action');
check('Voglio cominciare a parlare.','cominciare','begin-action');
check('Vorrei provare ad andare.','provare','attempt');
check('Voglio cominciare ad ascoltare.','cominciare','begin-action');
check('Voglio provare a capire.','provare','attempt');
check('Voglio provare un vestito.','provare','unresolved',true);
check('Voglio smettere a fumare.','smettere','unresolved',true);
check('Voglio cominciare a. Parlare aiuta.','cominciare','unresolved',true);
check('Il provare a capire aiuta.','provare','attempt',true);
assert.equal(classify('Ricercavo di capire.',targets,infinitives).filter(o=>o.lemma==='cercare').length,0);
console.log('PASS v2 form, auxiliary, noun collision, boundary, negation, family and uncertainty regressions.');

// Exercise the shipped classifier against the same core POS data as Teacher.
assert.equal(classify, require('../prototype-0.5-media-shell/data/source-lexicon/reviewed-constructions-v2').classify);
for (const [phrase, sense, method] of [
  ['Cerco le chiavi', 'seek', 'explicit-le-chiavi'],
  ['Cerco casa', 'seek', 'explicit-casa'],
  ['Cerco un lavoro', 'seek', 'dictionary-noun'],
  ['Cercare un lavoro', 'seek', 'dictionary-noun'],
  ["Cerco l'amico", 'seek', 'elided-article-amico'],
  ['Cerco l’amico', 'seek', 'elided-article-amico'],
  ['Cercherò di capire', 'attempt', 'lexicon-headword']
]) {
  const text = 'Oggi ' + phrase + '.';
  const hit = check(text, 'cercare', sense);
  const evidence = hit.evidence[0];
  assert.equal(text.slice(evidence.start, evidence.end), phrase);
  assert.equal(evidence.formMatch, method);
  assert.equal(hit.uncertainty.contextualSense, 'not-fully-disambiguated');
  assert.equal(hit.uncertainty.editorialValidation, 'separate');
}
for (const text of ['Cerco, le chiavi.', 'Cerco le, chiavi.', 'Cerco l amico.',
  'Cerco l’ amico.', 'Cerco di casa.', 'Cerco\ncasa.', 'Cerco le chiavette.']) {
  check(text, 'cercare', 'unresolved', true);
}
for (const text of ['«Cerco le chiavi.»', '«Cerco l’amico.»', 'La cerca casa.', 'Cercato casa.']) {
  check(text, 'cercare', 'seek', true);
}
for (const apostrophe of ["'", '’']) {
  for (const verb of ['Cerco', 'cercare']) {
    const hit = check(verb + ' il pelo nell' + apostrophe + 'uovo.', 'cercare', 'seek', true);
    assert(hit.flags.includes('possible-idiom'));
  }
}
for (const text of ['Cerco casa2.', 'Cerco le chiavi2.', 'Cerco il casa.', 'Cerco la lavoro.']) {
  check(text, 'cercare', 'seek', true);
}
const repeated = classify('Cerco l’amico e cerco l’amico.', targets, infinitives, {isNoun});
assert.deepEqual(repeated.map(hit => [hit.provisionalSense, hit.closerReview]), [['seek', false], ['seek', false]]);
check('Cerco il pelo del gatto.', 'cercare', 'seek');
check('Cerco di\ncapire.', 'cercare', 'attempt', true);
assert.equal(classify('Cerchero di capire.', new Set(['cercare']), infinitives, {isNoun}).length, 0);
console.log('PASS: runtime object evidence, explicit future, spans, idiom and abstention guards.');
