"""Import the AI Engineer & FDE syllabus HTML into the app's content files.

    python -I scripts/import-syllabus.py <syllabus.html> --private-out <dir outside the repo>

Writes, under content/syllabus/:
  syllabus.json        parts, chapters, modules, topic titles and levels,
                       the overview figures, capstones, interview loop,
                       YouTube plan, job postings and interview sources
  resources.json       links per module ("1.1") and per topic ("1.1.1")
  articles/NN.json     one file per chapter: topic id -> Markdown article

The resume question bank is personal, and this repo is public, so it is
NEVER written under content/. It goes to <private-out>/question-bank.json and
is loaded into the owner-only `resume_question_bank` table by
scripts/load-question-bank.py. The script refuses a private path inside the repo.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup, Tag

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / 'content' / 'syllabus'

TRACKS = {'core': 'core', 'aie': 'aie', 'fde': 'fde'}


def text(el: Tag | None) -> str:
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).strip() if el else ''


def track_of(el: Tag) -> str:
    t = el.get('data-track', 'core')
    if t not in TRACKS:
        raise SystemExit(f'unknown track {t!r}')
    return t


def load_data(html: str) -> dict:
    m = re.search(r'<script id="content-data" type="application/json">(.*?)</script>', html, flags=re.S)
    if not m:
        raise SystemExit('no content-data script in this file')
    return json.loads(m.group(1))


def parse_timeline(soup: BeautifulSoup, data: dict) -> tuple[list, list]:
    parts: list[dict] = []
    chapters: list[dict] = []
    timeline = soup.select_one('ol.timeline')
    for li in timeline.find_all('li', recursive=False):
        classes = li.get('class', [])
        if 'milestone' in classes:
            body = li.select_one('.mbody')
            parts.append(
                {
                    'id': li.get('id'),
                    'label': text(body.select_one('.mlabel')),
                    'title': text(body.find('h2')),
                    'blurb': text(body.find('p')),
                    'meta': text(body.select_one('.mmeta')),
                    'track': track_of(li),
                    'chapters': [],
                }
            )
            continue
        if 'item' not in classes:
            continue
        n = int(li.get('id').removeprefix('ch'))
        card = li.find('article')
        header = card.find('header')
        badges = [text(b) for b in header.select('.badge')]
        priority = header.select_one('.badge.must, .badge.plus, .badge.found')
        project = card.select_one('p.build')
        if project and project.b:
            project.b.extract()
        modules = []
        for mod in card.select('details.mod'):
            mt = text(mod.select_one('.mt'))
            mid, _, mtitle = mt.partition(' ')
            topics = []
            for t in mod.select('ul.topics li'):
                tid = t['data-id']
                meta = data['meta'][tid]
                topics.append({'id': tid, 'title': meta[2], 'level': 'adv' if meta[3] == 'adv' else 'core'})
            modules.append({'id': mid, 'title': mtitle, 'topics': topics})
        episodes = next((b for b in badges if b.startswith('~')), '')
        chapters.append(
            {
                'n': n,
                'title': data['ch'][str(n)],
                'track': track_of(li),
                'priority': text(priority) if priority else '',
                'episodes': episodes,
                'evidence': text(header.select_one('p.evidence')),
                'project': text(project),
                'modules': modules,
            }
        )
        parts[-1]['chapters'].append(n)
    return parts, chapters


def parse_bars(chart: Tag) -> list:
    rows = []
    for row in chart.select('.crow'):
        values = [text(b.find('b')) for b in row.select('.cbar')]
        rows.append({'label': text(row.select_one('.clabel')), 'values': values})
    return rows


def parse_overview(soup: BeautifulSoup) -> dict:
    hero = soup.select_one('header.hero')
    findings = [
        {'figure': text(f.find('b')), 'text': text(f.find('p'))} for f in soup.select('.findings .finding')
    ]
    sk = soup.find('h2', id='sk').find_parent('section')
    ivq = soup.find('h2', id='ivq').find_parent('section')
    loops = []
    for chart in ivq.select('.ivgrid .chart'):
        loops.append(
            {
                'title': text(chart.find('h3')),
                'track': 'fde' if chart.select_one('.sw.fde') else 'aie',
                'rows': parse_bars(chart),
            }
        )
    ov = soup.find('h2', id='ov').find_parent('section')
    sy = soup.find('h2', id='sy').find_parent('section')
    stepper = [
        {
            'id': li.find('a')['href'].lstrip('#'),
            'href': li.find('a')['href'],
            'step': text(li.select_one('.dot')),
            'title': text(li.select_one('.sttext b')),
            'subtitle': text(li.select_one('.sttext small')),
            'track': track_of(li),
        }
        for li in ov.select('.stepper li')
    ]
    priority_key = []
    for b in sy.select('.key .badge'):
        cls = [c for c in b.get('class', []) if c in ('must', 'plus', 'diff', 'found')]
        priority_key.append({'kind': cls[0] if cls else 'found', 'label': text(b)})
    footer_el = soup.find('footer')
    return {
        'title': text(hero.find('h1')),
        'eyebrow': text(hero.select_one('.eyebrow')),
        'lede': text(hero.select_one('p.lead')),
        'stats': [{'figure': text(s.find('b')), 'label': text(s.find('span'))} for s in hero.select('.stat')],
        'stepperIntro': text(ov.select_one('.shead p')),
        'stepper': stepper,
        'timelineIntro': text(sy.select_one('.shead p')),
        'priorityKey': priority_key,
        'levelNote': text(sy.select_one('.lvnote')),
        'footerNote': text(footer_el) if footer_el else '',
        'findings': findings,
        'skills': {
            'intro': text(sk.select_one('.shead p')),
            'legend': [text(s) for s in sk.select('.legend span')],
            'rows': parse_bars(sk),
            'note': text(sk.select_one('p.note')),
        },
        'interviews': {
            'intro': text(ivq.select_one('.shead p')),
            'loops': loops,
            'note': text(ivq.select_one('p.note')),
        },
    }


def parse_htl(section: Tag) -> list:
    steps = []
    for li in section.select('ol.htl > li'):
        steps.append(
            {
                'n': text(li.select_one('.hdot')),
                'title': text(li.find('b')),
                'text': text(li.find('p')),
                'note': text(li.find('small')),
                'track': track_of(li) if li.get('data-track') else 'core',
            }
        )
    return steps


def parse_finish(soup: BeautifulSoup) -> dict:
    caps = soup.find('section', id='capstones')
    iv = soup.find('h2', id='iv').find_parent('section')
    yt = soup.find('h2', id='yt').find_parent('section')
    return {
        'capstonesIntro': text(caps.select_one('.shead p')),
        'capstones': [
            {
                'n': text(c.select_one('.capn')),
                'title': text(c.find('h3')),
                'text': text(c.find('p')),
                'chapters': text(c.select_one('.chips')),
                'track': track_of(c),
            }
            for c in caps.select('article.cap')
        ],
        'loopIntro': text(iv.select_one('.shead p')),
        'loop': parse_htl(iv),
        'youtubeIntro': text(yt.select_one('.shead p')),
        'youtube': [
            {'season': text(li.find('small')), 'title': text(li.find('b')), 'text': text(li.find('p'))}
            for li in yt.select('ol.htl > li')
        ],
    }


def parse_jobs(soup: BeautifulSoup) -> dict:
    sec = soup.find('h2', id='jdh').find_parent('section')
    postings = []
    for tr in sec.select('table#jds tbody tr'):
        a = tr.find('a')
        postings.append(
            {'company': text(tr.find('td')), 'role': text(a), 'url': a['href'], 'track': track_of(tr)}
        )
    sources = []
    src = sec.select_one('details.isrc')
    for tr in src.select('tbody tr'):
        a = tr.find('a')
        badge = tr.select_one('.badge')
        cls = ' '.join(badge.get('class', [])) if badge else ''
        sources.append(
            {
                'company': text(tr.find('td')),
                'report': text(a),
                'url': a['href'],
                'track': 'fde' if 'tk-fde' in cls else 'aie' if 'tk-aie' in cls else 'core',
                'year': text(tr.select_one('.yr')),
            }
        )
    return {
        'intro': text(sec.select_one('.shead p')),
        'companies': [c.strip() for c in text(sec.select_one('p.companies')).split(',')],
        'postings': postings,
        'sources': sources,
    }


def parse_question_bank(soup: BeautifulSoup) -> dict:
    sec = soup.find('section', id='question-bank')
    head = sec.select_one('.shead')
    groups = []
    for d in sec.select('details.qsec'):
        title = text(d.select_one('.qst'))
        body = d.select_one('.qbody')
        intros = [text(p) for p in body.find_all('p', class_='qp', recursive=False) if text(p)]
        group: dict = {'title': title, 'intro': intros[0] if intros else '', 'intros': intros}
        if d.select('li.q'):
            questions = []
            section: str | None = None
            for child in body.find_all(recursive=False):
                cls = child.get('class', [])
                if child.name == 'h4' and 'qsub' in cls:
                    section = text(child)
                elif child.name == 'ul' and 'qlist' in cls:
                    for q in child.select('li.q'):
                        item = {
                            'q': text(q.select_one('.qt')).strip('"“”'),
                            'likelihood': q.get('data-lk'),
                            'round': q.get('data-rd'),
                            'notes': [
                                {'label': text(m.find('span')), 'text': text(m).removeprefix(text(m.find('span'))).strip()}
                                for m in q.select('.qm')
                            ],
                        }
                        if section:
                            item['section'] = section
                        questions.append(item)
            group['questions'] = questions
        elif body.select_one('ol.qol'):
            group['list'] = [text(li) for li in body.select('ol.qol li')]
        elif body.select_one('ul.qcheck'):
            group['checklist'] = [text(li) for li in body.select('ul.qcheck li')]
        else:
            # "How to use this": a table of rounds, likelihood legend, and practice advice.
            group['table'] = [[text(c) for c in tr.find_all(['th', 'td'])] for tr in body.select('table tr')]
            group['legend'] = [text(li) for li in body.select('ul li')]
        groups.append(group)
    return {
        'title': text(head.find('h2')).split(':')[0].strip(),
        'intro': [text(p) for p in head.find_all('p')],
        'groups': groups,
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('html')
    ap.add_argument('--private-out', required=True)
    args = ap.parse_args()

    private = Path(args.private_out).resolve()
    if private == REPO or REPO in private.parents:
        raise SystemExit('--private-out must be outside the repo: it holds resume details')

    html = Path(args.html).read_text(encoding='utf-8')
    data = load_data(html)
    soup = BeautifulSoup(html, 'html.parser')

    parts, chapters = parse_timeline(soup, data)
    ids = [t['id'] for c in chapters for m in c['modules'] for t in m['topics']]
    if ids != data['order'] or len(set(ids)) != len(ids):
        raise SystemExit('timeline topics do not match the data order')

    syllabus = {
        'overview': parse_overview(soup),
        'parts': parts,
        'chapters': chapters,
        **parse_finish(soup),
        'jobs': parse_jobs(soup),
    }

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'articles').mkdir(exist_ok=True)
    dump = lambda path, obj: path.write_text(json.dumps(obj, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    dump(OUT / 'syllabus.json', syllabus)
    dump(OUT / 'resources.json', data['res'])
    for c in chapters:
        arts = {t['id']: data['art'][t['id']] for m in c['modules'] for t in m['topics']}
        dump(OUT / 'articles' / f"{c['n']:02d}.json", arts)

    private.mkdir(parents=True, exist_ok=True)
    dump(private / 'question-bank.json', parse_question_bank(soup))

    print(f'{len(parts)} parts, {len(chapters)} chapters, {len(ids)} topics, '
          f"{sum(len(v) for v in data['res'].values())} resources")


if __name__ == '__main__':
    sys.exit(main())
