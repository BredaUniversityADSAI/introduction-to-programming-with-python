# Flowcharts (Conditionals notebook) and a state diagram (Lists notebook), drawn for this course.
# Run: python tools/make_notebook_figures.py  -> images/notebooks/*.svg
import html, pathlib
OUT = pathlib.Path(__file__).resolve().parents[1] / "images" / "notebooks"
MONO = "Menlo, Consolas, 'DejaVu Sans Mono', monospace"
SANS = "'Source Sans Pro', 'Helvetica Neue', Arial, sans-serif"
INK, LINE, ORANGE = "#1f2937", "#4b5563", "#f47a20"

class Fig:
    def __init__(s, w, h, title):
        s.w, s.h, s.title, s.parts = w, h, title, []
    def box(s, cx, cy, text, w=None, mono=True, fill="#f3f4f6", stroke="#9ca3af"):
        w = w or (len(text) * 8.6 + 28)
        s.parts.append(f'<rect x="{cx-w/2:.1f}" y="{cy-19}" width="{w:.1f}" height="38" rx="8" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>')
        s.text(cx, cy, text, mono)
        return w
    def diamond(s, cx, cy, text, hw, hh=34):
        s.parts.append(f'<polygon points="{cx},{cy-hh} {cx+hw},{cy} {cx},{cy+hh} {cx-hw},{cy}" fill="#fff4ec" stroke="{ORANGE}" stroke-width="2"/>')
        s.text(cx, cy, text, True)
    def text(s, x, y, t, mono=True, size=14, anchor="middle", color=INK, weight="400"):
        fam = MONO if mono else SANS
        s.parts.append(f'<text x="{x}" y="{y+5}" text-anchor="{anchor}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{color}">{html.escape(t)}</text>')
    def arrow(s, pts, label=None, lx=None, ly=None, anchor="start"):
        d = " ".join(f"{x},{y}" for x, y in pts)
        s.parts.append(f'<polyline points="{d}" fill="none" stroke="{LINE}" stroke-width="2" marker-end="url(#ah)"/>')
        if label:
            s.text(lx, ly, label, False, 13, anchor, ORANGE, "700")
    def line(s, pts):
        d = " ".join(f"{x},{y}" for x, y in pts)
        s.parts.append(f'<polyline points="{d}" fill="none" stroke="{LINE}" stroke-width="2"/>')
    def save(s, name, desc):
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}" width="{s.w}" height="{s.h}" role="img">\n'
               f'<title>{html.escape(s.title)}</title>\n<desc>{html.escape(desc)}</desc>\n'
               f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{LINE}"/></marker></defs>\n'
               f'<rect x="1" y="1" width="{s.w-2}" height="{s.h-2}" rx="12" fill="#ffffff" stroke="#e5e7eb"/>\n'
               + "\n".join(s.parts) + "\n</svg>\n")
        (OUT / name).write_text(svg)

# 1. if
f = Fig(420, 330, "Flow of an if statement")
f.arrow([(200, 18), (200, 46)])
f.diamond(200, 80, "temperature > 25", 125)
f.arrow([(200, 114), (200, 156)], "True", 208, 136)
f.box(200, 175, "print('Take a water bottle')")
f.arrow([(325, 80), (385, 80), (385, 230), (204, 230)], "False", 335, 68)
f.line([(200, 194), (200, 230)])
f.arrow([(200, 230), (200, 266)])
f.box(200, 285, "print('Have a nice day')", fill="#ffffff")
f.save("if.svg", "If temperature > 25 is True, Python runs print('Take a water bottle'). If it is False, Python skips that line. In both cases it goes on with print('Have a nice day').")

# 2. if-else
f = Fig(560, 300, "Flow of an if-else statement")
f.arrow([(280, 18), (280, 46)])
f.diamond(280, 80, "age >= 18", 90)
f.line([(190, 80), (130, 80)]); f.arrow([(130, 80), (130, 156)], "True", 140, 66)
f.line([(370, 80), (430, 80)]); f.arrow([(430, 80), (430, 156)], "False", 380, 66)
f.box(130, 175, "print('Adult ticket')")
f.box(430, 175, "print('Child ticket')")
f.line([(130, 194), (130, 230), (280, 230)]); f.line([(430, 194), (430, 230), (280, 230)])
f.arrow([(280, 230), (280, 248)])
f.box(280, 267, "print('Enjoy the film')", fill="#ffffff")
f.save("if-else.svg", "If age >= 18 is True, Python runs print('Adult ticket'); if it is False, it runs print('Child ticket'). Exactly one of the two branches runs, and then the program goes on with print('Enjoy the film').")

# 3. elif
f = Fig(780, 330, "Flow of an if-elif-else statement")
f.arrow([(140, 18), (140, 46)])
f.diamond(140, 80, "temperature < 10", 122)
f.arrow([(140, 114), (140, 196)], "True", 148, 150)
f.box(140, 215, "print('Wear a coat')")
f.arrow([(262, 80), (326, 80)], "False", 270, 68)
f.diamond(450, 80, "temperature < 20", 122)
f.arrow([(450, 114), (450, 140), (400, 140), (400, 196)], "True", 408, 165)
f.box(400, 215, "print('Wear a sweater')")
f.arrow([(572, 80), (650, 80), (650, 196)], "False", 582, 68)
f.box(650, 215, "print('A T-shirt')")
f.line([(140, 234), (140, 262), (400, 262)]); f.line([(400, 234), (400, 262)]); f.line([(650, 234), (650, 262), (400, 262)])
f.arrow([(400, 262), (400, 280)])
f.box(400, 299, "the next statement", mono=False, w=170, fill="#ffffff")
f.save("elif.svg", "Python checks temperature < 10 first. If it is True, it prints Wear a coat. If it is False, it checks temperature < 20: True prints Wear a sweater, False prints A T-shirt. Exactly one branch runs, then the program goes on with the next statement.")

# 4. nested
f = Fig(700, 400, "Flow of a nested if statement")
f.arrow([(350, 18), (350, 46)])
f.diamond(350, 80, "age >= 18", 90)
f.line([(260, 80), (200, 80)]); f.arrow([(200, 80), (200, 146)], "True", 212, 66)
f.line([(440, 80), (560, 80)]); f.arrow([(560, 80), (560, 266)], "False", 452, 66)
f.diamond(200, 180, "has_ticket", 90)
f.line([(110, 180), (100, 180)]); f.arrow([(100, 180), (100, 266)], "True", 60, 165, "start")
f.line([(290, 180), (320, 180)]); f.arrow([(320, 180), (320, 266)], "False", 300, 165)
f.box(100, 285, "print('Welcome')", w=165)
f.box(320, 285, "print('Buy a ticket')", w=205)
f.box(560, 285, "print('Adults only')")
f.line([(100, 304), (100, 340), (346, 340)]); f.line([(320, 304), (320, 340)]); f.line([(560, 304), (560, 340), (354, 340)])
f.arrow([(350, 340), (350, 352)])
f.box(350, 371, "the next statement", mono=False, w=170, fill="#ffffff")
f.parts.insert(0, '<rect x="30" y="136" width="400" height="190" rx="14" fill="none" stroke="#f47a20" stroke-dasharray="6 5" stroke-width="1.5"/>')
f.text(36, 126, "the inner if statement", False, 13, "start", "#6b7280")
f.save("nested.svg", "The outer condition age >= 18 decides between two branches. If it is False, Python prints Adults only. If it is True, the inner if statement checks has_ticket: True prints Welcome, False prints Buy a ticket. Then the program goes on with the next statement.")

# 5. two names, one or two objects
f = Fig(640, 210, "Two names and equal values: two objects or one object")
def name(x, y, t): f.text(x, y, t, True, 16, "end")
f.text(160, 30, "Two objects", False, 15, "middle", INK, "700")
f.text(480, 30, "One object", False, 15, "middle", INK, "700")
name(70, 85, "a"); name(70, 155, "b")
f.box(200, 85, "'Breda'", w=110, fill="#fff4ec", stroke="#f47a20")
f.box(200, 155, "'Breda'", w=110, fill="#fff4ec", stroke="#f47a20")
f.arrow([(80, 85), (141, 85)]); f.arrow([(80, 155), (141, 155)])
name(390, 85, "a"); name(390, 155, "b")
f.box(530, 120, "'Breda'", w=110, fill="#fff4ec", stroke="#f47a20")
f.arrow([(400, 85), (471, 112)]); f.arrow([(400, 155), (471, 128)])
f.line([(320, 50), (320, 190)])
f.parts[-1] = f.parts[-1].replace('stroke="#4b5563"', 'stroke="#e5e7eb"')
f.save("two-names.svg", "Left: the names a and b each refer to their own object with the value 'Breda'. Right: a and b both refer to the same object with the value 'Breda'.")
