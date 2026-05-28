-- Follows
CREATE TABLE IF NOT EXISTS story_follows (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, story_id)
);

CREATE INDEX idx_story_follows_user_id ON story_follows(user_id);
CREATE INDEX idx_story_follows_story_id ON story_follows(story_id);

-- Ratings
CREATE TABLE IF NOT EXISTS story_ratings (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, story_id)
);

CREATE INDEX idx_story_ratings_story_id ON story_ratings(story_id);
