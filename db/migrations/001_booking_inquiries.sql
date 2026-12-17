CREATE TABLE IF NOT EXISTS booking_inquiries (
  id BIGSERIAL PRIMARY KEY,
  sport TEXT NOT NULL,
  preferred_date DATE,
  time_slots TEXT,
  players TEXT,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
