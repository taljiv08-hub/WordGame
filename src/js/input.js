(() => {
  'use strict';

  function matches(expected, actual, strict) {
    if (strict) return expected === actual;
    return expected === actual || (/[a-z]/i.test(expected) && /[a-z]/i.test(actual) &&
      expected.toLowerCase() === actual.toLowerCase());
  }

  window.WordwardenInput = { matches };
})();
