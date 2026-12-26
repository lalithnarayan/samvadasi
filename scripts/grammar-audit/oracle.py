"""Independent oracle for the landing-page grammar audit.

  .venv/bin/python scripts/grammar-audit/oracle.py

Every form is derived by Vidyut Prakriya from the Dhātupāṭha upadeśa listed below. Nothing here reads
data/generated/, the CMS or src/, so the application is never its own expected result.
Vidyut 0.4's Python API has no future शतृ or passive शानच्; those two are built by rule from Vidyut's
own finite stems (3.3.14, 7.2.82, 8.4.2) and marked "rule" in the output.
"""
import json, os, re
from vidyut.prakriya import (Vyakarana, Dhatu, Gana, Pada, Prayoga, Lakara, Purusha, Vacana, DhatuPada,
                             Pratipadika, Krt, Linga, Vibhakti, Sanadi)
from vidyut.lipi import transliterate, Scheme

V = Vyakarana()
dev = lambda s: transliterate(s, Scheme.Slp1, Scheme.Devanagari)
slp = lambda s: transliterate(s, Scheme.Devanagari, Scheme.Slp1)
G = {1: Gana.Bhvadi, 2: Gana.Adadi, 3: Gana.Juhotyadi, 5: Gana.Svadi, 6: Gana.Tudadi, 9: Gana.Kryadi}
LAK = {'lat': Lakara.Lat, 'lan': Lakara.Lan, 'lrt': Lakara.Lrt, 'lot': Lakara.Lot, 'vidhi': Lakara.VidhiLin}
PER = {'p': Purusha.Prathama, 'm': Purusha.Madhyama, 'u': Purusha.Uttama}
NUM = [Vacana.Eka, Vacana.Dvi, Vacana.Bahu]
LIN = {'m': Linga.Pum, 'f': Linga.Stri, 'n': Linga.Napumsaka}
VIB = {'nom': Vibhakti.Prathama, 'acc': Vibhakti.Dvitiya, 'ins': Vibhakti.Trtiya, 'dat': Vibhakti.Caturthi, 'gen': Vibhakti.Sasthi, 'loc': Vibhakti.Saptami}

# app key -> upadeśa, gaṇa, upasarga (Dhātupāṭha: खादृ भक्षणे, पत्लृ गतौ, ष्ठा गतिनिवृत्तौ, प्रच्छ ज्ञीप्सायाम् …)
ROOTS = {
    'khad': ('KAdf~', 1, []), 'pat': ('patx~', 1, []), 'stha': ('zWA\\', 1, []), 'pracch': ('pra\\Ca~', 6, []),
    'upavish': ('vi\\Sa~', 6, ['upa']), 'has': ('hase~', 1, []), 'da': ('qudA\\Y', 3, []), 'grah': ('graha~^', 9, []),
    'vad': ('vada~', 1, []), 'drish': ('df\\Si~r', 1, []), 'kship': ('kzi\\pa~^', 6, []),
}
AUX = {'ish': ('izu~', 6, []), 'shak': ('Sa\\kx~', 5, []), 'as': ('asa~', 2, []), 'bhu': ('BU', 1, []),
       'shru': ('Sru\\', 1, []), 'prashams': ('Sansu~', 1, ['pra'])}

def uniq(xs):
    out = []
    for x in xs:
        x = dev(x)
        if x not in out: out.append(x)
    return [x for x in out if not (x.endswith('द्') and x[:-2] + 'त्' in out)]

def mk(u, g, pre, nic=False):
    d = Dhatu.mula(u, G[g])
    if pre: d = d.with_prefixes(pre)
    return d.with_sanadi([Sanadi.Ric]) if nic else d

def tin(d, voice, lak, per, n, pada=None):
    kw = {'dhatu_pada': pada} if pada is not None else {}
    try:
        return uniq(p.text for p in V.derive(Pada.Tinanta(dhatu=d, prayoga=voice, lakara=LAK[lak], purusha=PER[per], vacana=NUM[n], **kw)))
    except Exception:
        return []

def finite(d):
    out = {}
    for lak in LAK:
        out[lak] = {per: [{'P': tin(d, Prayoga.Kartari, lak, per, n, DhatuPada.Parasmaipada),
                           'A': tin(d, Prayoga.Kartari, lak, per, n, DhatuPada.Atmanepada)} for n in range(3)] for per in PER}
    return out

def passive(d, voice):
    return {lak: {per: [tin(d, voice, lak, per, n) for n in range(3)] for per in PER} for lak in LAK}

def sub(p, lin, vib, n):
    try:
        return uniq(x.text for x in V.derive(Pada.Subanta(p, LIN[lin], VIB[vib], NUM[n])))
    except Exception:
        return []

def krt(d, k):
    p = Pratipadika.krdanta(d, k)
    return {g: [sub(p, g, 'nom', n) for n in range(3)] for g in LIN}

def fut_shatr(d):
    """लृटः सद्वा (3.3.14): लृट् stem + शतृ. Feminine and neuter dual take नुम् optionally (7.1.80)."""
    stem = [f[:-len('न्ति')] for f in tin(d, Prayoga.Kartari, 'lrt', 'p', 2, DhatuPada.Parasmaipada)]
    out = {g: [[], [], []] for g in LIN}
    for s in stem:
        for g, cells in {'m': [['न्'], ['न्तौ'], ['न्तः']],
                         'f': [['न्ती', 'ती'], ['न्त्यौ', 'त्यौ'], ['न्त्यः', 'त्यः']],
                         'n': [['त्'], ['न्ती', 'ती'], ['न्ति']]}.items():
            for n in range(3): out[g][n] += [s + e for e in cells[n]]
    return out

def karmani_shanac(d):
    """यक् stem + मुक् + आन (7.2.82), न् → ण् after र्/ष्/ऋ (8.4.2)."""
    out = {g: [[], [], []] for g in LIN}
    for f in tin(d, Prayoga.Karmani, 'lat', 'p', 0):
        s = slp(f)[:-2] + 'mAna'
        # ṇatva: r ṣ ṛ ṝ, then only vowels, gutturals, labials, y v h, anusvāra in between
        s = re.sub(r'([rzfF][aAiIuUfFxeEoOkKgGNpPbBmyvhM]*)n', r'\1R', s)
        for n in range(3):
            for g, e in (('m', ['H', '', 'H']), ('f', ['', '', '']), ('n', ['', '', ''])):
                pass
        p = {'m': [s + 'H', s[:-1] + 'O', s[:-1] + 'AH'], 'f': [s[:-1] + 'A', s[:-1] + 'e', s[:-1] + 'AH'], 'n': [s + 'm', s[:-1] + 'e', None]}
        tail = s[:-1] + 'Ani'
        p['n'][2] = re.sub(r'([rzfF][aAiIuUfFxeEoOkKgGNpPbBmyvhM]*)n(i)$', r'\1R\2', tail)
        for g in p:
            for n in range(3): out[g][n].append(dev(p[g][n]))
    return out

def avyaya(d, k):
    return uniq(x.text for x in V.derive(Pada.Subanta(Pratipadika.krdanta(d, k), Linga.Pum, Vibhakti.Prathama, Vacana.Eka)))

out = {'vidyut': '0.4.0', 'roots': {}, 'aux': {}, 'nominals': {}}
for key, (u, g, pre) in ROOTS.items():
    d, c = mk(u, g, pre), mk(u, g, pre, True)
    kr = {'kta': krt(d, Krt.kta), 'ktavatu': krt(d, Krt.ktavatu), 'shatr': krt(d, Krt.Satf), 'tavya': krt(d, Krt.tavya), 'aniya': krt(d, Krt.anIyar),
          'yat': krt(d, Krt.yat), 'nyat': krt(d, Krt.Ryat), 'kyap': krt(d, Krt.kyap), 'trc': krt(d, Krt.tfc), 'lyut': krt(d, Krt.lyuw),
          'fut_shatr(rule)': fut_shatr(d), 'karmani_shanac(rule)': karmani_shanac(d)}
    out['roots'][key] = {'upadesha': u, 'gana': g, 'prefix': pre, 'kartari': finite(d), 'karmani': passive(d, Prayoga.Karmani), 'bhave': passive(d, Prayoga.Bhave),
                         'nic': {'kartari': finite(c), 'karmani': passive(c, Prayoga.Karmani)}, 'krt': kr,
                         'ktva': avyaya(d, Krt.ktvA), 'tumun': avyaya(d, Krt.tumun)}
for key, (u, g, pre) in AUX.items():
    out['aux'][key] = finite(mk(u, g, pre))
# KSEEB Class 8 Sanskrit, p. 101: साधुः किम् उत्तरं ददाति ?
out['reply'] = {'object': 'उत्तरम्', 'root': 'da', 'pada': 'P'}
B = Pratipadika.basic
nom = {'prashna': B('praSna'), 'tad': B('tad'), 'asmad': B('asmad'), 'yushmad': B('yuzmad'), 'amra': B('Amra'), 'bija': B('bIja'),
       'prasanna': B('prasanna'), 'shanta': B('SAnta'), 'mudita': B('mudita'), 'pakva': B('pakva'), 'madhura': B('maDura'), 'trpta': B('tfpta')}
FEM = {'prasanna': 'prasannA', 'shanta': 'SAntA', 'mudita': 'muditA', 'pakva': 'pakvA', 'madhura': 'maDurA', 'trpta': 'tfptA'}
for k, p in nom.items():
    out['nominals'][k] = {g: {v: [sub(Pratipadika.nyap(FEM[k]) if g == 'f' and k in FEM else p, g, v, n) for n in range(3)] for v in VIB} for g in LIN}
dst = os.path.join(os.path.dirname(__file__), 'oracle.json')
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print(dst, os.path.getsize(dst))
