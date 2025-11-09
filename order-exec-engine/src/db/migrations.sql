CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text,
  token_in text,
  token_out text,
  amount numeric,
  type text,
  status text,
  selected_dex text,
  executed_price numeric,
  tx_hash text,
  error text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_orders_status ON orders(status);
