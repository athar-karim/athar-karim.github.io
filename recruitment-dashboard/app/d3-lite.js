(function () {
  var MINUS = String.fromCharCode(0x2212);
  function trimZeros(s) {
    out: for (var n = s.length, i = 1, i0 = -1, i1; i < n; ++i) {
      switch (s[i]) {
        case '.': i0 = i1 = i; break;
        case '0': if (i0 === 0) i0 = i; i1 = i; break;
        default: if (!+s[i]) break out; if (i0 > 0) i0 = 0; break;
      }
    }
    return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
  }
  function group(value) {
    var i = value.length, t = [];
    while (i > 0) { t.push(value.substring(Math.max(0, i - 3), i)); i -= 3; }
    return t.reverse().join(',');
  }
  var RE = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
  function format(spec) {
    var m = RE.exec(spec);
    if (!m || m[1] || m[2] || m[4] || m[5] || m[6]) throw new Error('d3-lite: this number format is not supported: ' + spec);
    var sign = m[3] || '-', comma = !!m[7], precision = m[8] === undefined ? undefined : +m[8].slice(1), trim = !!m[9], type = m[10] || '';
    if (type === 'n') { comma = true; type = 'g'; }
    else if (type === '') { if (precision === undefined) precision = 12; trim = true; type = 'g'; }
    else if (!/^[fg%]$/.test(type)) throw new Error('d3-lite: this number format is not supported: ' + spec);
    precision = precision === undefined ? 6 : type === 'g' ? Math.max(1, Math.min(21, precision)) : Math.max(0, Math.min(20, precision));
    var pct = type === '%';
    return function (value) {
      var prefix, suffix = pct ? '%' : '', i, n, c;
      value = +value;
      var neg = value < 0 || 1 / value < 0;
      value = isNaN(value) ? 'NaN' : type === 'f' ? Math.abs(value).toFixed(precision) : pct ? (Math.abs(value) * 100).toFixed(precision) : Math.abs(value).toPrecision(precision);
      if (trim) value = trimZeros(value);
      if (neg && +value === 0 && sign !== '+') neg = false;
      prefix = neg ? (sign === '(' ? sign : MINUS) : (sign === '-' || sign === '(' ? '' : sign);
      if (neg && sign === '(') suffix += ')';
      i = -1; n = value.length;
      while (++i < n) {
        c = value.charCodeAt(i);
        if (48 > c || c > 57) { suffix = (c === 46 ? '.' + value.slice(i + 1) : value.slice(i)) + suffix; value = value.slice(0, i); break; }
      }
      if (comma) value = group(value);
      return prefix + value + suffix;
    };
  }
  function max(values, valueof) {
    var mx, index = -1, value;
    for (var k = 0; k < values.length; k++) {
      value = valueof === undefined ? values[k] : valueof(values[k], ++index, values);
      if (value != null && (mx < value || (mx === undefined && value >= value))) mx = value;
    }
    return mx;
  }
  function sum(values, valueof) {
    var s = 0, index = -1, value;
    for (var k = 0; k < values.length; k++) {
      value = +(valueof === undefined ? values[k] : valueof(values[k], ++index, values));
      if (value) s += value;
    }
    return s;
  }
  function utcDays(start, stop) {
    var out = [], DAY = 86400000, t = Math.ceil(+start / DAY) * DAY;
    if (!(t < +stop)) return out;
    for (; t < +stop; t += DAY) out.push(new Date(t));
    return out;
  }
  window.d3 = { format: format, max: max, sum: sum, utcDays: utcDays, version: '7.9.0-lite' };
})();
