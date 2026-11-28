CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  phone_e164 VARCHAR(16) NOT NULL UNIQUE,
  email VARCHAR(254) NULL UNIQUE,
  display_name VARCHAR(120) NULL,
  locale VARCHAR(5) NOT NULL DEFAULT 'en',
  status ENUM('active','suspended','deleted') NOT NULL DEFAULT 'active',
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  deleted_at DATETIME(3) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS otp_challenges (
  id CHAR(36) PRIMARY KEY,
  phone_e164 VARCHAR(16) NOT NULL,
  client_ip_hash CHAR(64) NULL,
  code_hash CHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  consumed_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL,
  INDEX idx_otp_phone_created (phone_e164, created_at),
  INDEX idx_otp_ip_created (client_ip_hash, created_at),
  INDEX idx_otp_expiry (expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS auth_sessions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  refresh_token_hash CHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  revoked_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_sessions_user (user_id, revoked_at),
  INDEX idx_sessions_expiry (expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS roles (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
  id CHAR(36) PRIMARY KEY,
  permission_key VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id CHAR(36) NOT NULL,
  role_id CHAR(36) NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id CHAR(36) NOT NULL,
  permission_id CHAR(36) NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles(id),
  CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id CHAR(36) PRIMARY KEY,
  actor_user_id CHAR(36) NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  reason VARCHAR(500) NULL,
  request_id CHAR(36) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id),
  INDEX idx_audit_entity (entity_type, entity_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exam_categories (
  id CHAR(36) PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exams (
  id CHAR(36) PRIMARY KEY,
  category_id CHAR(36) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  sort_order SMALLINT NOT NULL DEFAULT 0,
  CONSTRAINT fk_exams_category FOREIGN KEY (category_id) REFERENCES exam_categories(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS subjects (
  id CHAR(36) PRIMARY KEY,
  exam_id CHAR(36) NOT NULL,
  slug VARCHAR(120) NOT NULL,
  name VARCHAR(180) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  CONSTRAINT fk_subjects_exam FOREIGN KEY (exam_id) REFERENCES exams(id),
  UNIQUE KEY uq_subject_exam_slug (exam_id, slug)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS chapters (
  id CHAR(36) PRIMARY KEY,
  subject_id CHAR(36) NOT NULL,
  parent_id CHAR(36) NULL,
  slug VARCHAR(120) NOT NULL,
  name VARCHAR(180) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  CONSTRAINT fk_chapters_subject FOREIGN KEY (subject_id) REFERENCES subjects(id),
  CONSTRAINT fk_chapters_parent FOREIGN KEY (parent_id) REFERENCES chapters(id),
  UNIQUE KEY uq_chapter_subject_slug (subject_id, slug)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS questions (
  id CHAR(36) PRIMARY KEY,
  subject_id CHAR(36) NOT NULL,
  chapter_id CHAR(36) NULL,
  type ENUM('single_select') NOT NULL DEFAULT 'single_select',
  difficulty ENUM('easy','medium','hard') NOT NULL DEFAULT 'medium',
  status ENUM('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_questions_subject FOREIGN KEY (subject_id) REFERENCES subjects(id),
  CONSTRAINT fk_questions_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id),
  INDEX idx_questions_subject_status (subject_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS question_versions (
  id CHAR(36) PRIMARY KEY,
  question_id CHAR(36) NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  marks_correct DECIMAL(8,3) NOT NULL DEFAULT 1,
  marks_wrong DECIMAL(8,3) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_question_versions_question FOREIGN KEY (question_id) REFERENCES questions(id),
  UNIQUE KEY uq_question_version (question_id, version_no)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS question_translations (
  id CHAR(36) PRIMARY KEY,
  question_version_id CHAR(36) NOT NULL,
  locale VARCHAR(5) NOT NULL,
  prompt TEXT NOT NULL,
  explanation TEXT NULL,
  CONSTRAINT fk_question_translation_version FOREIGN KEY (question_version_id) REFERENCES question_versions(id),
  UNIQUE KEY uq_question_translation_locale (question_version_id, locale)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS question_options (
  id CHAR(36) PRIMARY KEY,
  question_version_id CHAR(36) NOT NULL,
  option_key VARCHAR(40) NOT NULL,
  sort_order SMALLINT NOT NULL,
  text_en TEXT NOT NULL,
  text_hi TEXT NULL,
  CONSTRAINT fk_question_options_version FOREIGN KEY (question_version_id) REFERENCES question_versions(id),
  UNIQUE KEY uq_question_option (question_version_id, option_key),
  UNIQUE KEY uq_question_option_order (question_version_id, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS question_answers (
  question_version_id CHAR(36) PRIMARY KEY,
  correct_answer JSON NOT NULL,
  CONSTRAINT fk_question_answer_version FOREIGN KEY (question_version_id) REFERENCES question_versions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS test_series (
  id CHAR(36) PRIMARY KEY,
  exam_id CHAR(36) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  published_at DATETIME(3) NULL,
  CONSTRAINT fk_series_exam FOREIGN KEY (exam_id) REFERENCES exams(id)
) ENGINE=InnoDB;

ALTER TABLE test_series ADD COLUMN IF NOT EXISTS is_trending BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS tests (
  id CHAR(36) PRIMARY KEY,
  test_series_id CHAR(36) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  access_type ENUM('free','paid') NOT NULL DEFAULT 'free',
  status ENUM('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  available_from DATETIME(3) NULL,
  available_until DATETIME(3) NULL,
  CONSTRAINT fk_tests_series FOREIGN KEY (test_series_id) REFERENCES test_series(id),
  INDEX idx_tests_series_status (test_series_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS test_versions (
  id CHAR(36) PRIMARY KEY,
  test_id CHAR(36) NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  duration_seconds INT UNSIGNED NOT NULL,
  marks_correct_default DECIMAL(8,3) NOT NULL DEFAULT 1,
  marks_wrong_default DECIMAL(8,3) NOT NULL DEFAULT 0,
  result_visibility ENUM('after_submit','after_close','hidden') NOT NULL DEFAULT 'after_submit',
  published_at DATETIME(3) NULL,
  CONSTRAINT fk_test_versions_test FOREIGN KEY (test_id) REFERENCES tests(id),
  UNIQUE KEY uq_test_version (test_id, version_no)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS test_version_questions (
  test_version_id CHAR(36) NOT NULL,
  question_version_id CHAR(36) NOT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  marks_correct_override DECIMAL(8,3) NULL,
  marks_wrong_override DECIMAL(8,3) NULL,
  PRIMARY KEY (test_version_id, question_version_id),
  UNIQUE KEY uq_test_question_position (test_version_id, position),
  CONSTRAINT fk_test_question_test_version FOREIGN KEY (test_version_id) REFERENCES test_versions(id),
  CONSTRAINT fk_test_question_question_version FOREIGN KEY (question_version_id) REFERENCES question_versions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id CHAR(36) PRIMARY KEY,
  slug VARCHAR(140) NOT NULL UNIQUE,
  product_type ENUM('series') NOT NULL DEFAULT 'series',
  target_id CHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  price_paise BIGINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  validity_days INT UNSIGNED NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  INDEX idx_product_target (target_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  subtotal_paise BIGINT UNSIGNED NOT NULL,
  discount_paise BIGINT UNSIGNED NOT NULL DEFAULT 0,
  tax_paise BIGINT UNSIGNED NOT NULL DEFAULT 0,
  total_paise BIGINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status ENUM('pending_payment','paid','failed','cancelled','refunded') NOT NULL DEFAULT 'pending_payment',
  idempotency_key VARCHAR(100) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE KEY uq_order_idempotency (user_id, idempotency_key),
  INDEX idx_orders_user_created (user_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  order_id CHAR(36) NOT NULL,
  product_id CHAR(36) NOT NULL,
  unit_price_paise BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  provider VARCHAR(40) NOT NULL,
  provider_order_id VARCHAR(120) NULL,
  provider_payment_id VARCHAR(120) NULL,
  amount_paise BIGINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL,
  status ENUM('created','authorized','captured','failed','refunded') NOT NULL DEFAULT 'created',
  verified_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id),
  UNIQUE KEY uq_provider_payment (provider, provider_payment_id),
  UNIQUE KEY uq_provider_order (provider, provider_order_id),
  INDEX idx_payments_order (order_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id CHAR(36) PRIMARY KEY,
  provider VARCHAR(40) NOT NULL,
  provider_event_id VARCHAR(160) NOT NULL,
  status ENUM('received','processed','failed') NOT NULL DEFAULT 'received',
  received_at DATETIME(3) NOT NULL,
  processed_at DATETIME(3) NULL,
  UNIQUE KEY uq_webhook_event (provider, provider_event_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS entitlements (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  product_id CHAR(36) NOT NULL,
  source_order_id CHAR(36) NULL,
  valid_from DATETIME(3) NOT NULL,
  valid_until DATETIME(3) NULL,
  revoked_at DATETIME(3) NULL,
  CONSTRAINT fk_entitlement_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_entitlement_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_entitlement_order FOREIGN KEY (source_order_id) REFERENCES orders(id),
  UNIQUE KEY uq_entitlement_order_product (source_order_id, product_id),
  INDEX idx_entitlement_user (user_id, valid_from, valid_until)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attempts (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  test_id CHAR(36) NOT NULL,
  test_version_id CHAR(36) NOT NULL,
  status ENUM('in_progress','submitted','timed_out','evaluated') NOT NULL DEFAULT 'in_progress',
  idempotency_key VARCHAR(100) NOT NULL,
  started_at DATETIME(3) NOT NULL,
  deadline_at DATETIME(3) NOT NULL,
  submitted_at DATETIME(3) NULL,
  submitted_reason VARCHAR(30) NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_attempt_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_attempt_test FOREIGN KEY (test_id) REFERENCES tests(id),
  CONSTRAINT fk_attempt_version FOREIGN KEY (test_version_id) REFERENCES test_versions(id),
  INDEX idx_attempt_user (user_id, created_at),
  UNIQUE KEY uq_attempt_idempotency (user_id, idempotency_key),
  INDEX idx_attempt_cohort (test_version_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attempt_answers (
  id CHAR(36) PRIMARY KEY,
  attempt_id CHAR(36) NOT NULL,
  question_version_id CHAR(36) NOT NULL,
  answer_payload JSON NOT NULL,
  is_marked_review BOOLEAN NOT NULL DEFAULT FALSE,
  saved_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_attempt_answer (attempt_id, question_version_id),
  CONSTRAINT fk_attempt_answer_attempt FOREIGN KEY (attempt_id) REFERENCES attempts(id),
  CONSTRAINT fk_attempt_answer_question FOREIGN KEY (question_version_id) REFERENCES question_versions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attempt_results (
  attempt_id CHAR(36) PRIMARY KEY,
  score DECIMAL(10,3) NOT NULL,
  correct_count SMALLINT UNSIGNED NOT NULL,
  wrong_count SMALLINT UNSIGNED NOT NULL,
  unanswered_count SMALLINT UNSIGNED NOT NULL,
  accuracy DECIMAL(6,2) NOT NULL,
  time_taken_seconds INT UNSIGNED NOT NULL,
  eligible_count INT UNSIGNED NOT NULL DEFAULT 0,
  rank_position INT UNSIGNED NULL,
  percentile DECIMAL(6,2) NULL,
  evaluated_at DATETIME(3) NOT NULL,
  algorithm_version VARCHAR(30) NOT NULL,
  CONSTRAINT fk_result_attempt FOREIGN KEY (attempt_id) REFERENCES attempts(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS materials (
  id CHAR(36) PRIMARY KEY,
  exam_id CHAR(36) NOT NULL,
  subject_id CHAR(36) NULL,
  title VARCHAR(220) NOT NULL,
  locale VARCHAR(5) NOT NULL,
  storage_key VARCHAR(500) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes BIGINT UNSIGNED NOT NULL,
  checksum CHAR(64) NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  published_at DATETIME(3) NULL,
  CONSTRAINT fk_material_exam FOREIGN KEY (exam_id) REFERENCES exams(id),
  CONSTRAINT fk_material_subject FOREIGN KEY (subject_id) REFERENCES subjects(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS current_affairs_items (
  id CHAR(36) PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  locale VARCHAR(5) NOT NULL,
  title VARCHAR(240) NOT NULL,
  summary TEXT NOT NULL,
  body MEDIUMTEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  published_at DATETIME(3) NULL,
  updated_at DATETIME(3) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS support_tickets (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  category VARCHAR(80) NOT NULL,
  status ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
  subject VARCHAR(200) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_ticket_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS support_messages (
  id CHAR(36) PRIMARY KEY,
  ticket_id CHAR(36) NOT NULL,
  sender_user_id CHAR(36) NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT fk_message_ticket FOREIGN KEY (ticket_id) REFERENCES support_tickets(id),
  CONSTRAINT fk_message_sender FOREIGN KEY (sender_user_id) REFERENCES users(id)
) ENGINE=InnoDB;

INSERT IGNORE INTO roles (id, name) VALUES
  ('00000000-0000-4000-8000-000000000001', 'student'),
  ('00000000-0000-4000-8000-000000000002', 'admin'),
  ('00000000-0000-4000-8000-000000000003', 'owner');

INSERT IGNORE INTO exam_categories (id, slug, name, sort_order) VALUES
  ('10000000-0000-4000-8000-000000000001', 'civil-services', 'Civil Services', 1),
  ('10000000-0000-4000-8000-000000000002', 'ssc-railways', 'SSC & Railways', 2),
  ('10000000-0000-4000-8000-000000000003', 'banking', 'Banking', 3),
  ('10000000-0000-4000-8000-000000000004', 'defence', 'Defence', 4),
  ('10000000-0000-4000-8000-000000000005', 'teaching', 'Teaching', 5),
  ('10000000-0000-4000-8000-000000000006', 'state-police', 'State & Police', 6);

INSERT IGNORE INTO exams (id, category_id, slug, name, sort_order) VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'upsc', 'UPSC Civil Services', 1),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'ssc-cgl', 'SSC CGL', 2),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'sbi-po', 'SBI PO', 3),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'nda', 'NDA', 4),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', 'ctet', 'CTET', 5),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006', 'state-pcs', 'State PCS', 6);

INSERT IGNORE INTO subjects (id, exam_id, slug, name) VALUES
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'polity', 'Polity'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'governance', 'Governance');

INSERT IGNORE INTO questions (id, subject_id, type, difficulty, status, created_at, updated_at) VALUES
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'single_select', 'easy', 'published', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3)),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', 'single_select', 'medium', 'published', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3)),
  ('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000002', 'single_select', 'easy', 'published', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3));

INSERT IGNORE INTO question_versions (id, question_id, version_no, marks_correct, marks_wrong, created_at) VALUES
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 1, 2, 0.5, UTC_TIMESTAMP(3)),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000002', 1, 2, 0.5, UTC_TIMESTAMP(3)),
  ('50000000-0000-4000-8000-000000000003', '40000000-0000-4000-8000-000000000003', 1, 2, 0.5, UTC_TIMESTAMP(3));

INSERT IGNORE INTO question_translations (id, question_version_id, locale, prompt, explanation) VALUES
  ('51000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'en', 'Which part of the Indian Constitution deals with Fundamental Rights?', 'Fundamental Rights are contained in Part III of the Constitution of India.'),
  ('51000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', 'en', 'The idea of a written Constitution is most closely associated with which feature?', 'A written Constitution sets out governing principles and institutional rules in a formal document.'),
  ('51000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000003', 'en', 'Which body is responsible for conducting elections to the Lok Sabha?', 'The Election Commission of India conducts elections to Parliament and state legislatures.'),
  ('51000000-0000-4000-8000-000000000004', '50000000-0000-4000-8000-000000000001', 'hi', 'भारतीय संविधान का कौन-सा भाग मौलिक अधिकारों से संबंधित है?', 'मौलिक अधिकार भारतीय संविधान के भाग III में दिए गए हैं।'),
  ('51000000-0000-4000-8000-000000000005', '50000000-0000-4000-8000-000000000002', 'hi', 'लिखित संविधान का विचार किस विशेषता से सबसे अधिक जुड़ा है?', 'लिखित संविधान शासन के सिद्धांतों और संस्थागत नियमों को औपचारिक दस्तावेज़ में रखता है।'),
  ('51000000-0000-4000-8000-000000000006', '50000000-0000-4000-8000-000000000003', 'hi', 'लोकसभा के चुनाव कराने की जिम्मेदारी किस संस्था की है?', 'भारत निर्वाचन आयोग संसद और राज्य विधानसभाओं के चुनाव कराता है।');

INSERT IGNORE INTO question_options (id, question_version_id, option_key, sort_order, text_en) VALUES
  ('52000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'a', 1, 'Part II'),
  ('52000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000001', 'b', 2, 'Part III'),
  ('52000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000001', 'c', 3, 'Part IV'),
  ('52000000-0000-4000-8000-000000000004', '50000000-0000-4000-8000-000000000001', 'd', 4, 'Part V'),
  ('52000000-0000-4000-8000-000000000005', '50000000-0000-4000-8000-000000000002', 'a', 1, 'A codified set of governing rules'),
  ('52000000-0000-4000-8000-000000000006', '50000000-0000-4000-8000-000000000002', 'b', 2, 'An unwritten convention only'),
  ('52000000-0000-4000-8000-000000000007', '50000000-0000-4000-8000-000000000002', 'c', 3, 'A temporary executive order'),
  ('52000000-0000-4000-8000-000000000008', '50000000-0000-4000-8000-000000000002', 'd', 4, 'A local administrative circular'),
  ('52000000-0000-4000-8000-000000000009', '50000000-0000-4000-8000-000000000003', 'a', 1, 'Union Public Service Commission'),
  ('52000000-0000-4000-8000-000000000010', '50000000-0000-4000-8000-000000000003', 'b', 2, 'Election Commission of India'),
  ('52000000-0000-4000-8000-000000000011', '50000000-0000-4000-8000-000000000003', 'c', 3, 'Finance Commission'),
  ('52000000-0000-4000-8000-000000000012', '50000000-0000-4000-8000-000000000003', 'd', 4, 'NITI Aayog');

UPDATE question_options SET text_hi = CASE option_key
  WHEN 'a' THEN 'भाग II' WHEN 'b' THEN 'भाग III' WHEN 'c' THEN 'भाग IV' WHEN 'd' THEN 'भाग V'
END WHERE question_version_id = '50000000-0000-4000-8000-000000000001';
UPDATE question_options SET text_hi = CASE option_key
  WHEN 'a' THEN 'शासन नियमों का संहिताबद्ध दस्तावेज़' WHEN 'b' THEN 'केवल अलिखित परंपरा'
  WHEN 'c' THEN 'अस्थायी कार्यकारी आदेश' WHEN 'd' THEN 'स्थानीय प्रशासनिक परिपत्र'
END WHERE question_version_id = '50000000-0000-4000-8000-000000000002';
UPDATE question_options SET text_hi = CASE option_key
  WHEN 'a' THEN 'संघ लोक सेवा आयोग' WHEN 'b' THEN 'भारत निर्वाचन आयोग'
  WHEN 'c' THEN 'वित्त आयोग' WHEN 'd' THEN 'नीति आयोग'
END WHERE question_version_id = '50000000-0000-4000-8000-000000000003';

INSERT IGNORE INTO question_answers (question_version_id, correct_answer) VALUES
  ('50000000-0000-4000-8000-000000000001', JSON_OBJECT('option', 'b')),
  ('50000000-0000-4000-8000-000000000002', JSON_OBJECT('option', 'a')),
  ('50000000-0000-4000-8000-000000000003', JSON_OBJECT('option', 'b'));

INSERT IGNORE INTO test_series (id, exam_id, slug, title, status, published_at) VALUES
  ('60000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'upsc-prelims-free', 'UPSC Prelims Starter Test', 'published', UTC_TIMESTAMP(3));

INSERT IGNORE INTO tests (id, test_series_id, slug, title, access_type, status) VALUES
  ('70000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', 'upsc-prelims-free', 'UPSC Prelims Starter Test', 'free', 'published');

INSERT IGNORE INTO test_versions (id, test_id, version_no, duration_seconds, marks_correct_default, marks_wrong_default, result_visibility, published_at) VALUES
  ('80000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000001', 1, 900, 2, 0.5, 'after_submit', UTC_TIMESTAMP(3));

INSERT IGNORE INTO test_version_questions (test_version_id, question_version_id, position) VALUES
  ('80000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 1),
  ('80000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002', 2),
  ('80000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000003', 3);

INSERT IGNORE INTO test_series (id, exam_id, slug, title, status, published_at) VALUES
  ('60000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'upsc-practice-pack', 'UPSC Practice Pack', 'published', UTC_TIMESTAMP(3));

INSERT IGNORE INTO tests (id, test_series_id, slug, title, access_type, status) VALUES
  ('70000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000002', 'upsc-practice-pack-test', 'UPSC Practice Pack Test', 'paid', 'published');

INSERT IGNORE INTO test_versions (id, test_id, version_no, duration_seconds, marks_correct_default, marks_wrong_default, result_visibility, published_at) VALUES
  ('80000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000002', 1, 900, 2, 0.5, 'after_submit', UTC_TIMESTAMP(3));

INSERT IGNORE INTO test_version_questions (test_version_id, question_version_id, position) VALUES
  ('80000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000001', 1),
  ('80000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', 2),
  ('80000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000003', 3);

INSERT IGNORE INTO products (id, slug, product_type, target_id, title, price_paise, currency, validity_days, status) VALUES
  ('90000000-0000-4000-8000-000000000001', 'upsc-practice-pack', 'series', '60000000-0000-4000-8000-000000000002', 'UPSC Practice Pack', 49900, 'INR', 90, 'published');
