#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
al pass! — controllo di ortografia italiana di una pagina del sito
Cassetta degli attrezzi, 6/11/2026. Lo tiene Luca (parole), controlla Elisa.

A cosa serve: è la parte misurabile della "definizione di finito" di un testo.
Non giudica lo stile: dice solo quali parole non esistono nel dizionario
italiano, e quali regole di scrittura nostre sono violate.

Come si usa (dalla cartella del sito, con il server acceso):
    python3 strumenti/ortografia.py index.html tech.html privacy.html cookie.html
    python3 strumenti/ortografia.py --testo "una frase da controllare"
Senza argomenti controlla tutte le .html della cartella.

Dizionario: strumenti/dizionario/it_IT.{aff,dic} (LibreOffice, licenza GPL/LGPL).
Parole nostre: strumenti/dizionario/nostre.txt, una per riga.
Esce con codice 1 se trova qualcosa.
"""
import os
import re
import subprocess
import sys

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
DIZ = os.path.join(QUI, "dizionario", "it_IT")
NOSTRE = os.path.join(QUI, "dizionario", "nostre.txt")

# Regole di scrittura di al pass! (sistema di design, "Come si scrive").
# Ognuna: (come si riconosce, cosa dire).
REGOLE = [
    (r"\bmenu\b", "«menù» va con l'accento"),
    (r"(?<!e-)(?<!E-)\bmail\b", "si scrive «e-mail», con il trattino"),
    (r"\bAl Pass\b|\bal Pass\b|\bAL PASS\b(?!!)", "il marchio è «al pass!», minuscolo e con il punto esclamativo"),
    (r"\bil pass\b(?! del)", "mai «il pass» da solo come marchio: è «al pass!»"),
    (r"\bdi al pass\b", "mai «di al pass!»: si usa «da», «per», «con», «in»"),
    (r"\bse vuoi\b", "nei moduli si scrive «Telefono (facoltativo)», non «se vuoi»"),
    # il telefono si controlla a parte: serve guardare se il +39 c'è poco prima
]

VIETATE = ["pilota", "caso studio", "appena nati", "funnel", "lead", "KPI",
           "engagement", "audit", "garantiamo", "garantito", "posti riservati"]


def testo_della_pagina(percorso):
    """Il testo come lo legge una persona, non il codice sorgente."""
    script = """
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto(process.argv[1],{waitUntil:'load'});await p.waitForTimeout(600);
console.log(await p.evaluate(()=>document.body.innerText));await b.close();})()
"""
    base = os.environ.get("BASE", "http://localhost:8099")
    r = subprocess.run(["node", "-e", script, f"{base}/{percorso}"],
                       capture_output=True, text=True, cwd=RADICE)
    if r.returncode:
        sys.exit(f"non riesco a leggere {percorso}: {r.stderr.strip()[:200]}\n"
                 f"(serve il server acceso: python3 -m http.server 8099)")
    return r.stdout


def carica_dizionario():
    from spylls.hunspell import Dictionary
    d = Dictionary.from_files(DIZ)
    nostre = set()
    if os.path.exists(NOSTRE):
        with open(NOSTRE, encoding="utf-8") as f:
            nostre = {r.strip().lower() for r in f if r.strip() and not r.startswith("#")}
    return d, nostre


def ripulisci(testo):
    """Via gli indirizzi e i domini: non sono parole italiane e non si controllano."""
    testo = re.sub(r"\S+@\S+", " ", testo)
    testo = re.sub(r"\b[\w-]+\.(?:it|com|org|net|eu)\b", " ", testo)
    return testo


# le elisioni italiane: «quest'anno» è «anno», non «quest» più «anno»
ELISIONI = r"\b(?:l|un|dell|all|nell|sull|dall|coll|quest|quell|bell|grand|sant|c|n|s|d|gl|anch|dov|com|cos|po|tutt|mezz|or)['’]"


def parole(testo):
    testo = re.sub(ELISIONI, " ", testo, flags=re.I)
    for m in re.finditer(r"[A-Za-zÀ-ÿ]{2,}", re.sub(r"['’]", " ", testo)):
        yield m.group(0)


def controlla_euro(percorso):
    """Lo spazio prima dell'euro: sulla pagina lo fa il CSS (class="eur"),
    quindi nel testo non si vede e va cercato nel codice."""
    f = os.path.join(RADICE, percorso)
    if not os.path.exists(f):
        return []
    sorgente = open(f, encoding="utf-8").read()
    fuori = []
    for m in re.finditer(r"€", sorgente):
        prima = sorgente[max(0, m.start() - 40):m.start()]
        if prima.rstrip().endswith('class="eur">'):
            continue
        if re.search(r"\d\s*$", prima):
            fuori.append(f"ci va uno spazio prima dell'euro — «{sorgente[max(0,m.start()-18):m.end()+1]}»")
    return [("regola", x) for x in fuori]


def controlla(nome, testo, d, nostre):
    problemi = []

    pulito = ripulisci(testo)
    sconosciute = {}
    for p in parole(pulito):
        if p.lower() in nostre:
            continue
        if d.lookup(p) or d.lookup(p.lower()) or d.lookup(p.capitalize()):
            continue
        sconosciute[p] = sconosciute.get(p, 0) + 1
    for p, n in sorted(sconosciute.items()):
        problemi.append(("parola", f"«{p}»" + (f" ({n} volte)" if n > 1 else "")))

    for schema, messaggio in REGOLE:
        if messaggio is None:
            continue
        for m in re.finditer(schema, testo):
            inizio = max(0, m.start() - 35)
            problemi.append(("regola", f"{messaggio} — «…{testo[inizio:m.end()+25].strip()}…»"))

    # il telefono: deve avere il +39 poco prima
    for m in re.finditer(r"\b3\d{2}\s?\d{3}\s?\d{4}\b", testo):
        if "+39" not in testo[max(0, m.start() - 6):m.start()]:
            problemi.append(("regola", f"il telefono va sempre con il +39 — «{testo[max(0,m.start()-20):m.end()+5].strip()}»"))

    for v in VIETATE:
        if re.search(r"\b" + re.escape(v) + r"\b", testo, re.I):
            problemi.append(("vietata", f"la parola «{v}» non va mai verso il pubblico"))

    return problemi


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    d, nostre = carica_dizionario()

    if "--testo" in sys.argv:
        blocchi = [("testo", " ".join(args))]
    else:
        pagine = args or sorted(f for f in os.listdir(RADICE)
                                if f.endswith(".html") and not f.startswith("google"))
        blocchi = [(p, testo_della_pagina(p)) for p in pagine]

    totale = 0
    for nome, testo in blocchi:
        problemi = controlla(nome, testo, d, nostre)
        if nome.endswith(".html"):
            problemi += controlla_euro(nome)
        print(f"\n── {nome} — {len(testo.split())} parole")
        if not problemi:
            print("   PASS  nessuna parola sconosciuta, nessuna regola violata")
        for tipo, msg in problemi:
            totale += 1
            print(f"   FAIL  [{tipo}] {msg}")

    print(f"\n{'Tutti i controlli passati.' if totale == 0 else str(totale) + ' cose da guardare.'}")
    print("Le parole giuste che il dizionario non conosce si aggiungono a "
          "strumenti/dizionario/nostre.txt, una per riga.")
    sys.exit(1 if totale else 0)


if __name__ == "__main__":
    main()
