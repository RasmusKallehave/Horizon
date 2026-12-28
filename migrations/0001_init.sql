CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, name TEXT NOT NULL, homepage TEXT NOT NULL, feed_url TEXT, kind TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)));
CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, source_id TEXT NOT NULL REFERENCES sources(id), title TEXT NOT NULL, url TEXT NOT NULL UNIQUE, excerpt TEXT, published_at TEXT NOT NULL, fetched_at TEXT NOT NULL, region TEXT, topic TEXT);
CREATE INDEX IF NOT EXISTS articles_date ON articles(published_at DESC);
CREATE TABLE IF NOT EXISTS briefings (id TEXT PRIMARY KEY, edition_at TEXT NOT NULL UNIQUE, summary TEXT NOT NULL, source_refs TEXT NOT NULL, generated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS story_clusters (id TEXT PRIMARY KEY, title TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cluster_articles (cluster_id TEXT NOT NULL REFERENCES story_clusters(id), article_id TEXT NOT NULL REFERENCES articles(id), PRIMARY KEY(cluster_id,article_id));
