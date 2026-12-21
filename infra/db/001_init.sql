-- Initial PostgreSQL schema. Run once before starting the API.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS study_spaces (
  id varchar(36) PRIMARY KEY, name varchar(100) NOT NULL DEFAULT '',
  locale varchar(2) NOT NULL DEFAULT 'ar', daily_goal integer NOT NULL DEFAULT 5,
  bookmarks json NOT NULL DEFAULT '[]', created_at timestamp NOT NULL
);
CREATE TABLE IF NOT EXISTS lectures (
  id varchar(36) PRIMARY KEY, space_id varchar(36) NOT NULL REFERENCES study_spaces(id),
  name varchar(255) NOT NULL, fingerprint varchar(64) NOT NULL,
  embedding_provider varchar(40) NOT NULL, pages json NOT NULL,
  file_data bytea NOT NULL, created_at timestamp NOT NULL,
  UNIQUE (space_id, fingerprint, embedding_provider)
);
CREATE INDEX IF NOT EXISTS ix_lectures_space_id ON lectures(space_id);
CREATE TABLE IF NOT EXISTS lecture_chunks (
  id serial PRIMARY KEY, lecture_id varchar(36) NOT NULL REFERENCES lectures(id),
  page integer NOT NULL, text text NOT NULL, embedding vector(768) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_lecture_chunks_lecture_id ON lecture_chunks(lecture_id);
CREATE TABLE IF NOT EXISTS quizzes (
  id varchar(36) PRIMARY KEY, space_id varchar(36) NOT NULL REFERENCES study_spaces(id),
  lecture_id varchar(36) NOT NULL REFERENCES lectures(id),
  questions json NOT NULL, created_at timestamp NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_quizzes_space_id ON quizzes(space_id);
CREATE TABLE IF NOT EXISTS reviews (
  id serial PRIMARY KEY, space_id varchar(36) NOT NULL REFERENCES study_spaces(id),
  lecture_id varchar(36) NOT NULL REFERENCES lectures(id), quiz_id varchar(36) NOT NULL REFERENCES quizzes(id),
  question_index integer NOT NULL, page integer NOT NULL, correct boolean NOT NULL,
  elapsed_hours double precision NOT NULL DEFAULT 0, prior_attempts integer NOT NULL DEFAULT 0,
  prior_accuracy double precision NOT NULL DEFAULT 0, reviewed_at timestamp NOT NULL,
  UNIQUE (quiz_id, question_index)
);
CREATE INDEX IF NOT EXISTS ix_reviews_space_id ON reviews(space_id);
