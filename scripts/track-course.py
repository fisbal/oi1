#!/usr/bin/env python3
"""The course of In 1 Track for In 1 Letter (Martin, 2026-12-14: "a field or a folder that we can open with In 1
Letter that tests the performance of the tools, like the track used to test a new car").

Makes the three Word files every lap is driven on, and course.json, which says exactly what was put in each file
(words, headings, tables, pictures, lists, links...). The files are written by python-docx, an independent writer
that follows the Word file rules with none of Office In 1's code, so what In 1 Letter reads can be compared with
what is really in the file. The same seed gives the same files: a lap today and a lap in a year run the same course.

  everyday  a one-page business letter
  heavy     a report of about 50 pages: chapters, lists, tables, pictures, links, header and footer
  extreme   the same report at about 300 pages

Run (needs: pip install python-docx), then commit what it writes:
  python3 scripts/track-course.py
"""
import json
import os
import random
import struct
import sys
import zlib
from io import BytesIO

from docx import Document
from docx.enum.text import WD_BREAK
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'track', 'letter')

SENTENCES = [
    'The team met on Monday to review the plan for the next quarter.',
    'Every order is checked twice before it leaves the warehouse.',
    'Our customers asked for a shorter delivery time and a clearer invoice.',
    'The new schedule gives each department one more day to prepare its report.',
    'Sales grew in the north region while the south region stayed at the same level.',
    'Please read the safety notes before you start the machine.',
    'The budget covers training, travel and the repair of the old equipment.',
    'A short meeting in the morning saves a long discussion in the afternoon.',
    'The manager thanked the staff for the work done during the busy season.',
    'We compare the results of this year with the results of the last three years.',
    'The supplier confirmed the price and the date of the next shipment.',
    'Each page of the manual explains one task with a picture and three steps.',
    'The office will close early on Friday so that the floor can be cleaned.',
    'Good notes make it easy for a new employee to learn the job.',
    'The report shows where time was lost and how it can be saved.',
    'Two engineers tested the system for a week and wrote down every fault.',
    'The committee will choose the best proposal at the end of the month.',
    'Water, power and network lines were checked after the storm.',
    'The students finished the project on time and presented it to the class.',
    'A clear title tells the reader what the document is about.',
    'The contract can be renewed for one year if both sides agree.',
    'Most questions are answered in the first part of the guide.',
    'The store keeps a list of the parts that are sold most often.',
    'Travel costs were lower because the meetings were held by video.',
    'The table below gives the numbers for each month of the year.',
    'An early start gives the crew more time to load the trucks.',
    'The letter must be signed by the director before it is sent.',
    'Small changes in the process gave a large gain in quality.',
    'The visitors were shown the workshop, the lab and the training room.',
    'Keep a copy of every form in the file of the project.',
]
BULLETS = [
    'Check the list of materials', 'Call the supplier', 'Book the meeting room', 'Send the invoice',
    'Update the schedule', 'Train the new staff', 'Test the equipment', 'Write the summary',
    'Count the stock', 'Confirm the delivery date', 'Clean the work area', 'File the signed forms',
]
TOPICS = [
    'Planning', 'Orders', 'Quality', 'Training', 'Safety', 'Budget', 'Delivery', 'Customers', 'Equipment', 'Results',
    'Suppliers', 'Schedule', 'Maintenance', 'Reports', 'Projects', 'Staff', 'Stock', 'Meetings', 'Contracts', 'Service',
]
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def png(width, height, seed):
    """A small bar chart as PNG bytes, drawn here so the course needs no picture file."""
    r = random.Random(seed)
    bars = [r.randint(height // 5, height - 12) for _ in range(8)]
    color = (43 + seed * 37 % 120, 108, 212 - seed * 29 % 120)
    rows = bytearray()
    for y in range(height):
        rows.append(0)
        for x in range(width):
            b = x * 8 // width
            in_bar = (x * 8 % width) > width // 10 and height - y <= bars[b]
            px = color if in_bar else ((228, 228, 228) if y == height - 1 or x == 0 else (250, 250, 248))
            rows.extend(px)

    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xFFFFFFFF)

    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)) \
        + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b'')


class Course:
    """One Word file and the count of everything written into it."""

    def __init__(self, seed):
        self.doc = Document()
        self.r = random.Random(seed)
        self.n = dict(words=0, headings=0, paragraphs=0, tables=0, tableRows=0, tableCells=0, pictures=0,
                      listItems=0, links=0, boldWords=0, italicWords=0, pageBreaks=0, header=0, footer=0)
        self.bullet_id, self.number_ids = None, []

    def count(self, text, key=None):
        words = len(text.split())
        self.n['words'] += words
        if key:
            self.n[key] += words

    def sentence(self):
        return self.r.choice(SENTENCES)

    def heading(self, text, level):
        self.doc.add_heading(text, level)
        self.n['headings'] += 1
        self.count(text)

    def paragraph(self, sentences=None, style=None, rich=True):
        """A paragraph of plain sentences; with `rich`, one sentence in three is bold or italic."""
        p = self.doc.add_paragraph(style=style)
        parts = sentences or [self.sentence() for _ in range(self.r.randint(3, 6))]
        for i, s in enumerate(parts):
            run = p.add_run(s + (' ' if i < len(parts) - 1 else ''))
            look = self.r.randint(0, 5) if rich else 5
            if look == 0:
                run.bold = True
                self.count(s, 'boldWords')
            elif look == 1:
                run.italic = True
                self.count(s, 'italicWords')
            else:
                self.count(s)
        self.n['paragraphs'] += 1
        return p

    def line(self, text, bold=False):
        p = self.doc.add_paragraph()
        run = p.add_run(text)
        run.bold = bold
        self.count(text, 'boldWords' if bold else None)
        self.n['paragraphs'] += 1
        return p

    def _numbering(self, ordered):
        """A list as Word writes it when the Bullets or Numbering button is pressed: its own entry in numbering.xml."""
        numbering = self.doc.part.numbering_part.element
        abstract_id = 90 + len(numbering.findall(qn('w:abstractNum')))
        abstract = OxmlElement('w:abstractNum')
        abstract.set(qn('w:abstractNumId'), str(abstract_id))
        lvl = OxmlElement('w:lvl')
        lvl.set(qn('w:ilvl'), '0')
        for tag, val in (('w:start', '1'), ('w:numFmt', 'decimal' if ordered else 'bullet'), ('w:lvlText', '%1.' if ordered else '•'), ('w:lvlJc', 'left')):
            el = OxmlElement(tag)
            el.set(qn('w:val'), val)
            lvl.append(el)
        ppr = OxmlElement('w:pPr')
        ind = OxmlElement('w:ind')
        ind.set(qn('w:left'), '720')
        ind.set(qn('w:hanging'), '360')
        ppr.append(ind)
        lvl.append(ppr)
        abstract.append(lvl)
        first_num = numbering.find(qn('w:num'))
        if first_num is not None:
            first_num.addprevious(abstract)  # Word wants every abstractNum before the first num
        else:
            numbering.append(abstract)
        num_id = 90 + len(numbering.findall(qn('w:num')))
        num = OxmlElement('w:num')
        num.set(qn('w:numId'), str(num_id))
        ref = OxmlElement('w:abstractNumId')
        ref.set(qn('w:val'), str(abstract_id))
        num.append(ref)
        numbering.append(num)
        return num_id

    def list(self, items, ordered=False):
        if ordered:
            num_id = self._numbering(True)  # each numbered list starts again at 1
        else:
            self.bullet_id = self.bullet_id or self._numbering(False)
            num_id = self.bullet_id
        for text in items:
            p = self.doc.add_paragraph(text, style='List Paragraph')
            num_pr = OxmlElement('w:numPr')
            for tag, val in (('w:ilvl', '0'), ('w:numId', str(num_id))):
                el = OxmlElement(tag)
                el.set(qn('w:val'), val)
                num_pr.append(el)
            p._p.get_or_add_pPr().append(num_pr)
            self.n['listItems'] += 1
            self.count(text)

    def table(self, rows, cols):
        t = self.doc.add_table(rows=rows, cols=cols)
        t.style = 'Table Grid'
        for c in range(cols):
            text = 'Month' if c == 0 else f'Team {c}'
            cell = t.cell(0, c)
            cell.text = ''
            cell.paragraphs[0].add_run(text).bold = True
            self.count(text, 'boldWords')
        for r in range(1, rows):
            for c in range(cols):
                text = MONTHS[(r - 1) % 12] if c == 0 else str(self.r.randint(100, 9999))
                t.cell(r, c).text = text
                self.count(text)
        self.n['tables'] += 1
        self.n['tableRows'] += rows
        self.n['tableCells'] += rows * cols
        self.doc.add_paragraph()  # Word needs a paragraph between two tables; it has no word

    def picture(self, seed):
        self.doc.add_picture(BytesIO(png(320, 150, seed)), width=Inches(4))
        self.n['pictures'] += 1

    def link(self, before, text, url, after):
        p = self.doc.add_paragraph()
        p.add_run(before + ' ')
        rel = self.doc.part.relate_to(url, RT.HYPERLINK, is_external=True)
        h = OxmlElement('w:hyperlink')
        h.set(qn('r:id'), rel)
        run = OxmlElement('w:r')
        rpr = OxmlElement('w:rPr')
        style = OxmlElement('w:rStyle')
        style.set(qn('w:val'), 'Hyperlink')
        rpr.append(style)
        run.append(rpr)
        t = OxmlElement('w:t')
        t.text = text
        run.append(t)
        h.append(run)
        p._p.append(h)
        p.add_run(' ' + after)
        self.n['links'] += 1
        self.n['paragraphs'] += 1
        self.count(f'{before} {text} {after}')

    def page_break(self):
        self.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
        self.n['pageBreaks'] += 1

    def header_footer(self, header, footer):
        section = self.doc.sections[0]
        section.header.paragraphs[0].text = header
        section.footer.paragraphs[0].text = footer
        self.n['header'] = self.n['footer'] = 1

    def save(self, name):
        path = os.path.join(OUT, f'{name}.docx')
        self.doc.core_properties.title = f'In 1 Track: {name}'
        self.doc.core_properties.author = 'Office In 1'
        self.doc.save(path)
        return dict(self.n, bytes=os.path.getsize(path))


def everyday():
    c = Course(1)
    c.doc.styles['Normal'].font.size = Pt(11)
    for text in ('Northside Supplies Ltd.', '128 Harbour Road', 'Halifax, NS  B3J 1A1'):
        c.line(text)
    c.line('December 14, 2026')
    for text in ('Ms. Claire Bennett', 'Purchasing Manager', 'Lakeview School Board'):
        c.line(text)
    c.line('Subject: Delivery of classroom furniture', bold=True)
    c.line('Dear Ms. Bennett,')
    c.paragraph(rich=False)
    c.paragraph()
    c.list(BULLETS[:3])
    c.link('The full price list is on', 'our website', 'https://example.com/prices', 'and it is updated every month.')
    c.paragraph(rich=False)
    c.line('Yours sincerely,')
    c.line('Daniel Roy')
    c.line('Sales Director')
    return c.save('everyday')


def report(name, seed, chapters):
    c = Course(seed)
    c.header_footer('In 1 Track: test report', 'Office In 1')
    c.doc.add_paragraph('Annual report of activities', style='Title')
    c.count('Annual report of activities')
    c.n['paragraphs'] += 1
    c.paragraph(rich=False)
    for ch in range(1, chapters + 1):
        c.page_break()
        topic = TOPICS[(ch - 1) % len(TOPICS)]
        c.heading(f'Chapter {ch}: {topic}', 1)
        for _ in range(3):
            c.paragraph()
        c.heading(f'{ch}.1 What was done', 2)
        for _ in range(4):
            c.paragraph()
        c.list(c.r.sample(BULLETS, 5))
        for _ in range(3):
            c.paragraph()
        c.heading(f'{ch}.2 Numbers', 2)
        c.paragraph(rich=False)
        c.table(8, 5)
        c.picture(ch)
        for _ in range(3):
            c.paragraph()
        c.heading(f'{ch}.3 Next steps', 2)
        c.list(c.r.sample(BULLETS, 4), ordered=True)
        c.link('More details are given in', f'the guide for {topic.lower()}', f'https://example.com/guide/{ch}', 'for those who want them.')
        for _ in range(4):
            c.paragraph()
    return c.save(name)


def main():
    os.makedirs(OUT, exist_ok=True)
    course = {
        'app': 'letter',
        'made': 'scripts/track-course.py',
        'files': [
            dict(id='everyday', file='everyday.docx', **everyday()),
            dict(id='heavy', file='heavy.docx', **report('heavy', 2, 16)),
            dict(id='extreme', file='extreme.docx', **report('extreme', 3, 99)),
        ],
    }
    with open(os.path.join(OUT, 'course.json'), 'w', encoding='utf-8') as f:
        json.dump(course, f, indent=1)
        f.write('\n')
    for item in course['files']:
        print(f"{item['file']}: {item['bytes']} bytes, {item['words']} words, {item['tables']} tables, {item['pictures']} pictures")
    return 0


if __name__ == '__main__':
    sys.exit(main())
