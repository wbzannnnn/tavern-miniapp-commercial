
-- Idempotency receipts: same member + request key always resolves to one committed order.
CREATE TABLE IF NOT EXISTS tavern_order_request (
  member_id BIGINT NOT NULL,
  request_key VARCHAR(80) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  order_id VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (member_id, request_key)
);
