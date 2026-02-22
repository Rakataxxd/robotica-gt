import React, { useEffect, useRef } from "react";

function syntaxHighlight(code) {
  const keywords = new Set([
    "void","int","long","float","double","char","bool","boolean",
    "String","byte","unsigned","return","if","else","for","while",
    "do","switch","case","break","continue","true","false",
    "HIGH","LOW","INPUT","OUTPUT","INPUT_PULLUP","NULL","setup","loop"
  ]);
  const builtins = new Set([
    "digitalWrite","digitalRead","analogWrite","analogRead",
    "pinMode","delay","millis","micros","delayMicroseconds",
    "Serial","begin","print","println","available","read",
    "map","constrain","min","max","abs","random","randomSeed"
  ]);

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const WORD = /([A-Za-z_]\w*|\d+(?:\.\d+)?)/g;

  return code.split("\n").map((line) => {
    const ci = line.indexOf("//");
    const codePart = ci === -1 ? line : line.slice(0, ci);
    const comment  = ci === -1 ? ""   : line.slice(ci);

    let result = "";
    let last = 0;
    let m;
    WORD.lastIndex = 0;
    while ((m = WORD.exec(codePart)) !== null) {
      result += esc(codePart.slice(last, m.index));
      const tok = m[0];
      if (/^[A-Za-z_]/.test(tok)) {
        if (keywords.has(tok)) result += "<span style='color:#c792ea;font-weight:bold'>" + tok + "</span>";
        else if (builtins.has(tok)) result += "<span style='color:#82aaff'>" + tok + "</span>";
        else result += tok;
      } else {
        result += "<span style='color:#f78c6c'>" + tok + "</span>";
      }
      last = m.index + tok.length;
    }
    result += esc(codePart.slice(last));
    if (comment) result += "<span style='color:#546e7a;font-style:italic'>" + esc(comment) + "</span>";
    return result;
  }).join("\n");
}

export default function CodePanel({ code }) {
  const preRef = useRef(null);
  useEffect(() => {
    if (preRef.current) preRef.current.innerHTML = syntaxHighlight(code);
  }, [code]);
  return (
    <div className="code-panel">
      <div className="code-panel-header">
        <span className="dot" />
        Codigo Arduino generado
      </div>
      <div className="code-content">
        <pre ref={preRef} />
      </div>
    </div>
  );
}
