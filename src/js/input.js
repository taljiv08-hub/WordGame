(() => {
  'use strict';

  function matches(expected, actual, strict) {
    if (strict) return expected === actual;
    return expected === actual || (/[a-z]/i.test(expected) && /[a-z]/i.test(actual) &&
      expected.toLowerCase() === actual.toLowerCase());
  }

  function strictFor(mode, deck, word, pos, sourceDeck) {
    if (mode !== 'study') return false;
    if (deck === 'study_cisco') return true;
    if (deck === 'study_linux' || deck === 'study_git' || deck === 'study_py' || deck === 'study_sql') return true;
    if (deck === 'study_mix') {
      if (sourceDeck === 'study_cisco' || sourceDeck === 'study_linux' || sourceDeck === 'study_git' || sourceDeck === 'study_py' || sourceDeck === 'study_sql') return true;
      return pos === 'cmd';
    }
    return pos === 'cmd';
  }

  window.WordwardenInput = { matches, strictFor };
})();
