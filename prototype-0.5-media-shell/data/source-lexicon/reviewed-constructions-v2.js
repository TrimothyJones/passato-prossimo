(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./reviewed-constructions'));
  else root.PassatoReviewedConstructionsV2 = factory(root.PassatoReviewedConstructions);
})(globalThis, function (dependency) {
  'use strict';
  const baseline=dependency;
  const VERSION='reviewed-constructions-v2.1';
  const RULES={...baseline.RULES,
   smettere:{link:'di',sense:'stop-action',source:'https://www.treccani.it/vocabolario/smettere_%28Sinonimi-e-Contrari%29/'},
   cominciare:{link:'a',sense:'begin-action',source:'https://www.treccani.it/vocabolario/cominciare_%28Sinonimi-e-Contrari%29/'},
   provare:{link:'a',sense:'attempt',source:'https://www.treccani.it/vocabolario/provare/'}
  };
  const CERCAR_FORMS=new Set('cerco cercherò cerchi cerca cerchiamo cercate cercano cercavo cercavi cercava cercavamo cercavate cercavano cercato'.split(' '));
  const AUXILIARIES=new Set('ho hai ha abbiamo avete hanno avevo avevi aveva avevamo avevate avevano avrò avrai avrà avremo avrete avranno abbia abbiano avessi avesse avessimo aveste avessero avrei avresti avrebbe avremmo avreste avrebbero avere'.split(' '));
  const OBJECT_ARTICLES = new Set(['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una']);
  // Only these complete phrases extend the noun evidence. Preserve original offsets.
  function objectClue(text, token, article, noun, isNoun) {
    const gap = (a, b) => b && /^[\p{Zs}\t]+$/u.test(text.slice(a.end, b.start));
    if (!gap(token, article)) return null;
    if (article.word === 'casa') {
      return { start: token.start, end: article.end, object: 'casa', formMatch: 'explicit-casa' };
    }
    if (!noun) return null;
    if (article.word === 'l' && noun.word === 'amico' && isNoun?.('amico') &&
        /^['’]$/u.test(text.slice(article.end, noun.start))) {
      return { start: token.start, end: noun.end, object: 'amico', formMatch: 'elided-article-amico' };
    }
    if (!gap(article, noun)) return null;
    const keys = article.word === 'le' && noun.word === 'chiavi';
    if (!keys && !(OBJECT_ARTICLES.has(article.word) && isNoun?.(noun.word))) return null;
    return { start: token.start, end: noun.end, object: noun.word,
      formMatch: keys ? 'explicit-le-chiavi' : 'dictionary-noun' };
  }

  function classify(text,targets,infinitives,{ isNoun } = {}){
   const result=baseline.classify(text,targets,infinitives);
   const tokens=[...text.matchAll(/\p{L}+/gu)].map(m=>({word:m[0].toLowerCase().normalize('NFC'),start:m.index,end:m.index+m[0].length}));
   const adjacent=(a,b)=>a&&b&&/^\s+$/u.test(text.slice(a.end,b.start));
   for(let i=0;i<tokens.length;i++){
    const t=tokens[i],morph=CERCAR_FORMS.has(t.word)&&targets.has('cercare');
    const fresh=['smettere','cominciare','provare'].includes(t.word)&&targets.has(t.word);
    const exactObjectCandidate = t.word === 'cercare' && targets.has(t.word);
    const nounClue = (morph || exactObjectCandidate) &&
      objectClue(text, t, tokens[i + 1], tokens[i + 2], isNoun);
    if (exactObjectCandidate && nounClue) {
      const existing = result.find(flag => flag.span.start === t.start);
      if (existing?.construction === 'unresolved') {
        existing.construction = 'cercare-object';
        existing.provisionalSense = 'seek';
        existing.evidence = [nounClue];
        existing.flags = existing.flags.filter(flag => flag !== 'unsupported-object-or-structure');
        existing.closerReview = existing.flags.length > 0;
        existing.confidence = 'rule-supported-hypothesis';
      }
    }
    if(!morph&&!fresh)continue;
    const lemma=morph?'cercare':t.word,link=morph?'di':RULES[lemma].link;
    let o=result.find(o=>o.span.start===t.start);
    if(!o){o={lemma,span:{start:t.start,end:t.end},match:'explicit-form-candidate',construction:'unresolved',provisionalSense:'unresolved',labelStatus:'provisional',confidence:'unassessed',flags:[],evidence:[],closerReview:true};result.push(o);}
    o.flags=[];
    let j=i+1;
    if((tokens[j]?.word===link||(link==='a'&&tokens[j]?.word==='ad'))){j++;if(tokens[j]?.word==='non')j++;}
    else j=-1;
    const v=tokens[j];
    if(j>i&&v&&infinitives.has(v.word)&&tokens.slice(i,j).every((x,k)=>adjacent(x,tokens[i+k+1]))){
     o.construction=lemma+'-'+link+'-infinitive';o.provisionalSense=morph?'attempt':RULES[lemma].sense;
     o.evidence=[{start:t.start,end:v.end,complementLemma:v.word,formMatch:'lexicon-headword',embeddedNegation:tokens[j-1]?.word==='non'}];
     o.source=morph?'https://www.treccani.it/vocabolario/cercare/':RULES[lemma].source;
     o.confidence='rule-supported-hypothesis';
    }else if (nounClue) {
      o.construction = 'cercare-object';
      o.provisionalSense = 'seek';
      o.evidence = [nounClue];
      o.source = 'https://www.treccani.it/vocabolario/cercare/';
      o.confidence = 'rule-supported-hypothesis';
    }else o.flags.push('unsupported-complement');
    if(morph){
     o.morphology={lemmaCandidate:'cercare',surface:t.word,method:'explicit-form-table',tenseAndMood:'not-disambiguated',source:'https://it.wiktionary.org/wiki/Appendice:Coniugazioni/Italiano/cercare'};
     const prev=tokens[i-1];
     if(t.word==='cercato'){
      if(adjacent(prev,t)&&AUXILIARIES.has(prev.word))o.morphology.auxiliaryEvidence={surface:prev.word,start:prev.start,end:prev.end};
      else o.flags.push('participle-without-adjacent-supported-auxiliary');
     }
     if(adjacent(prev,t)&&['in','alla','la','una','della','di','il','un','i','dei','gli'].includes(prev.word))o.flags.push('possible-noun-or-mentioned-form');
    }
    if(/["“”«»‘’]|(^|[^\p{L}])'|'($|[^\p{L}])/u.test(text))o.flags.push('quotation-or-unresolved-punctuation');
    if(adjacent(tokens[i-1],t)&&['il','lo','la','i','gli','le','un','uno','una'].includes(tokens[i-1].word))o.flags.push('possible-nominalized-or-mentioned-form');
    o.flags=[...new Set(o.flags)];o.closerReview=o.flags.length>0;
   }
   for (const occurrence of result) {
     if (occurrence.lemma !== 'cercare') continue;
     const evidence = occurrence.evidence[0];
     if (!evidence) continue;
     const phrase = text.slice(evidence.start, evidence.end);
     if (/[\p{N}\p{M}_]$/u.test(text.slice(0, evidence.start)) ||
         /^[\p{N}\p{M}_]/u.test(text.slice(evidence.end))) {
       occurrence.flags.push('partial-token');
     }
     if (/^[\p{L}]+\s+(?:il casa|la lavoro)$/iu.test(phrase)) {
       occurrence.flags.push('article-noun-mismatch');
     }
     if (evidence.formMatch === 'elided-article-amico' &&
         !/["“”«»‘’]|(^|[^\p{L}])'|'($|[^\p{L}])/u.test(text.replace(/(?<![\p{L}\p{M}\p{N}_])l’amico(?![\p{L}\p{M}\p{N}_])/giu, "l'amico"))) {
       occurrence.flags = occurrence.flags.filter(flag => flag !== 'quotation-or-unresolved-punctuation');
     }
     if (/[\r\n\u2028\u2029]/u.test(phrase)) occurrence.flags.push('line-break');
     if (evidence.object === 'pelo' && /^\s+nell['’]uovo(?!\p{L})/iu.test(text.slice(evidence.end))) {
       occurrence.flags.push('possible-idiom');
     }
     occurrence.closerReview = occurrence.flags.length > 0;
   }
   for(const o of result){o.uncertainty={construction:o.construction==='unresolved'?'unresolved':'provisional',contextualSense:'not-fully-disambiguated',negationScope:'not-assessed',eventOutcome:'not-inferred',editorialValidation:'separate'};}
   return result.sort((a,b)=>a.span.start-b.span.start);
  }
  return {VERSION,RULES,CERCAR_FORMS,classify};
});
