"""Apply the question-bank migration and load one user's bank into it.

    python scripts/load-question-bank.py <question-bank.json> [--email you@example.com]

Reads POSTGRES_URL_NON_POOLING from .env.local (never prints it). Without
--email it loads into the only account in auth.users and refuses if there is
more than one. Needs psycopg2 on PYTHONPATH.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import psycopg2

REPO = Path(__file__).resolve().parent.parent
MIGRATION = REPO / 'supabase' / 'migrations' / '20261211090000_resume_question_bank.sql'


def env(name: str) -> str:
    for line in (REPO / '.env.local').read_text(encoding='utf-8').splitlines():
        key, sep, value = line.partition('=')
        if sep and key.strip() == name:
            return value.strip().strip('"').strip("'")
    raise SystemExit(f'{name} is not set in .env.local')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('bank')
    ap.add_argument('--email')
    args = ap.parse_args()
    bank = json.loads(Path(args.bank).read_text(encoding='utf-8'))

    url = env('POSTGRES_URL_NON_POOLING').replace('&supa=base-pooler.x', '')
    with psycopg2.connect(url) as conn, conn.cursor() as cur:
        cur.execute("select to_regclass('public.resume_question_bank')")
        if cur.fetchone()[0] is None:
            cur.execute(MIGRATION.read_text(encoding='utf-8'))
            print('migration applied')
        else:
            print('table already exists')

        if args.email:
            cur.execute('select id from auth.users where lower(email) = lower(%s)', (args.email,))
        else:
            cur.execute('select id from auth.users')
        rows = cur.fetchall()
        if len(rows) != 1:
            raise SystemExit(f'expected exactly one matching account, found {len(rows)}; pass --email')

        cur.execute(
            'insert into public.resume_question_bank (user_id, bank) values (%s, %s) '
            'on conflict (user_id) do update set bank = excluded.bank, updated_at = now()',
            (rows[0][0], json.dumps(bank, ensure_ascii=False)),
        )
        questions = sum(len(g.get('questions', [])) for g in bank['groups'])
        print(f'loaded {questions} questions in {len(bank["groups"])} groups for 1 account')


if __name__ == '__main__':
    sys.exit(main())
