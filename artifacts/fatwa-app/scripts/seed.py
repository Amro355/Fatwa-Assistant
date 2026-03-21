import os
import sys
import gzip
import psycopg2

def main():
    db_url = os.environ.get("DATABASE_URL")
    if not db_url:
        print("ERROR: DATABASE_URL not set", file=sys.stderr)
        sys.exit(1)

    conn = psycopg2.connect(db_url)
    conn.autocommit = False
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM articles")
    count = cur.fetchone()[0]
    if count > 0:
        print(f"SEED_SKIPPED: database already has {count} articles")
        conn.close()
        return

    seed_dir = os.path.join(os.path.dirname(__file__), "../seed")
    files = [
        ("settings.sql.gz", "settings"),
        ("categories.sql.gz", "categories"),
        ("research.sql.gz", "research_documents"),
        ("articles.sql.gz", "articles"),
    ]

    for fname, table in files:
        fpath = os.path.join(seed_dir, fname)
        if not os.path.exists(fpath):
            print(f"WARN: seed file not found: {fpath}", file=sys.stderr)
            continue
        print(f"Seeding {table}...")
        with gzip.open(fpath, "rt", encoding="utf-8") as f:
            sql = f.read()
        try:
            cur.execute(sql)
            conn.commit()
            cur.execute(f"SELECT COUNT(*) FROM {table}")
            n = cur.fetchone()[0]
            print(f"  Inserted {n} rows into {table}")
        except Exception as e:
            conn.rollback()
            print(f"ERROR seeding {table}: {e}", file=sys.stderr)
            conn.close()
            sys.exit(1)

    conn.close()
    print("SEED_DONE")

if __name__ == "__main__":
    main()
