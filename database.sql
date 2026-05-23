CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  real_name VARCHAR(50) NOT NULL,
  role VARCHAR(30) NOT NULL,
  phone VARCHAR(30),
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE suppliers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  supplier_name VARCHAR(100) NOT NULL,
  contact_name VARCHAR(50),
  phone VARCHAR(30),
  remark TEXT,
  created_by BIGINT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_suppliers_name (supplier_name)
);

CREATE TABLE purchase_batches (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  batch_no VARCHAR(50) NOT NULL UNIQUE,
  supplier_id BIGINT NOT NULL,
  purchase_date DATE NOT NULL,
  material_name VARCHAR(50) NOT NULL DEFAULT '牛二层皮胚',
  leather_origin VARCHAR(100),
  inbound_humidity_percent DECIMAL(8, 3),
  purchase_method VARCHAR(30) NOT NULL,
  purchase_quantity DECIMAL(18, 3) NOT NULL,
  purchase_unit VARCHAR(20) NOT NULL,
  purchase_amount DECIMAL(18, 2) NOT NULL,
  handled_by VARCHAR(50),
  created_by BIGINT NOT NULL,
  batch_status VARCHAR(30) NOT NULL,
  remark TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_purchase_batches_supplier (supplier_id),
  INDEX idx_purchase_batches_status (batch_status),
  INDEX idx_purchase_batches_date (purchase_date)
);

CREATE TABLE raw_inventory (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  batch_id BIGINT NOT NULL,
  supplier_id BIGINT NOT NULL,
  material_name VARCHAR(50) NOT NULL,
  leather_origin VARCHAR(100),
  inbound_humidity_percent DECIMAL(8, 3),
  quantity DECIMAL(18, 3) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  weight_kg DECIMAL(18, 3),
  area_sqft DECIMAL(18, 2),
  amount DECIMAL(18, 2) NOT NULL,
  warehouse_name VARCHAR(50) NOT NULL DEFAULT '原料暂存仓',
  status VARCHAR(30) NOT NULL,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_raw_inventory_batch (batch_id),
  INDEX idx_raw_inventory_status (status)
);

CREATE TABLE sorting_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  batch_id BIGINT NOT NULL,
  sorting_round INT NOT NULL DEFAULT 1,
  sorting_date DATE NOT NULL,
  sorting_worker VARCHAR(50),
  created_by BIGINT NOT NULL,
  status VARCHAR(30) NOT NULL,
  is_batch_finished BOOLEAN NOT NULL DEFAULT FALSE,
  remark TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_sorting_records_batch (batch_id)
);

CREATE TABLE sorting_record_items (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  sorting_record_id BIGINT NOT NULL,
  batch_id BIGINT NOT NULL,
  spec_category VARCHAR(50) NOT NULL,
  weight_kg DECIMAL(18, 3),
  quantity DECIMAL(18, 3),
  unit VARCHAR(20),
  remark TEXT,
  INDEX idx_sorting_items_record (sorting_record_id),
  INDEX idx_sorting_items_batch_spec (batch_id, spec_category)
);

CREATE TABLE measuring_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  batch_id BIGINT NOT NULL,
  sorting_item_id BIGINT NOT NULL,
  spec_category VARCHAR(50) NOT NULL,
  measure_method VARCHAR(30) NOT NULL DEFAULT '全量测量',
  total_weight_kg DECIMAL(18, 3),
  total_quantity DECIMAL(18, 3),
  sqft_per_kg DECIMAL(18, 6),
  actual_area_sqft DECIMAL(18, 2),
  final_area_sqft DECIMAL(18, 2) NOT NULL,
  measure_worker VARCHAR(50),
  created_by BIGINT NOT NULL,
  measure_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_measuring_records_batch (batch_id),
  INDEX idx_measuring_records_sorting_item (sorting_item_id),
  INDEX idx_measuring_records_status (status)
);

CREATE TABLE finished_inventory (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  inventory_no VARCHAR(50) NOT NULL UNIQUE,
  measuring_record_id BIGINT,
  batch_id BIGINT NOT NULL,
  supplier_id BIGINT NOT NULL,
  material_name VARCHAR(50) NOT NULL DEFAULT '牛二层皮',
  spec_category VARCHAR(50) NOT NULL,
  weight_kg DECIMAL(18, 3),
  available_weight_kg DECIMAL(18, 3),
  sqft_per_kg DECIMAL(18, 6),
  total_area_sqft DECIMAL(18, 2) NOT NULL,
  available_area_sqft DECIMAL(18, 2) NOT NULL,
  unit_cost_per_sqft DECIMAL(18, 4),
  cost_remark VARCHAR(255),
  cost_confirmed_by BIGINT,
  cost_confirmed_at DATETIME,
  warehouse_name VARCHAR(50) NOT NULL DEFAULT '分选库存仓',
  location VARCHAR(100),
  status VARCHAR(30) NOT NULL,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_finished_inventory_batch (batch_id),
  INDEX idx_finished_inventory_supplier (supplier_id),
  INDEX idx_finished_inventory_spec (spec_category),
  INDEX idx_finished_inventory_status (status)
);

CREATE TABLE inventory_transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  transaction_no VARCHAR(50) NOT NULL UNIQUE,
  inventory_type VARCHAR(30) NOT NULL,
  inventory_id BIGINT,
  batch_id BIGINT,
  transaction_type VARCHAR(50),
  action_type VARCHAR(50) NOT NULL,
  leather_type VARCHAR(50),
  direction VARCHAR(20) NOT NULL,
  weight_change_kg DECIMAL(18, 3),
  area_change_sqft DECIMAL(18, 2),
  before_area_sqft DECIMAL(18, 2),
  after_area_sqft DECIMAL(18, 2),
  before_weight_kg DECIMAL(18, 3),
  after_weight_kg DECIMAL(18, 3),
  related_order_type VARCHAR(50),
  related_order_id BIGINT,
  before_data JSON,
  after_data JSON,
  operated_by BIGINT NOT NULL,
  operator_id BIGINT,
  operated_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  remark TEXT,
  INDEX idx_transactions_batch (batch_id),
  INDEX idx_transactions_inventory (inventory_type, inventory_id),
  INDEX idx_transactions_operated_at (operated_at)
);

CREATE TABLE chemical_materials (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  chemical_code VARCHAR(50) NOT NULL UNIQUE,
  chemical_name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  spec_model VARCHAR(100),
  default_unit VARCHAR(20) NOT NULL,
  safety_stock DECIMAL(18, 3) NOT NULL DEFAULT 0,
  remark TEXT,
  status VARCHAR(20) NOT NULL DEFAULT '启用',
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_chemical_materials_name (chemical_name),
  INDEX idx_chemical_materials_category (category)
);

CREATE TABLE chemical_inbound_orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  receipt_no VARCHAR(50) NOT NULL UNIQUE,
  supplier_name VARCHAR(100) NOT NULL,
  chemical_material_id BIGINT NOT NULL,
  lot_no VARCHAR(80) NOT NULL,
  inbound_date DATE NOT NULL,
  quantity DECIMAL(18, 3) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  unit_price DECIMAL(18, 4) NOT NULL,
  total_amount DECIMAL(18, 2) NOT NULL,
  expiry_date DATE,
  warehouse_location VARCHAR(100),
  inbound_by VARCHAR(50),
  remark TEXT,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  INDEX idx_chemical_inbound_material (chemical_material_id),
  INDEX idx_chemical_inbound_date (inbound_date)
);

CREATE TABLE chemical_inventory (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  chemical_material_id BIGINT NOT NULL UNIQUE,
  current_quantity DECIMAL(18, 3) NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  average_unit_price DECIMAL(18, 4) NOT NULL DEFAULT 0,
  warehouse_location VARCHAR(100),
  status VARCHAR(30) NOT NULL DEFAULT '可用',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE chemical_inventory_transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  transaction_no VARCHAR(50) NOT NULL UNIQUE,
  chemical_inventory_id BIGINT,
  chemical_material_id BIGINT NOT NULL,
  action_type VARCHAR(50) NOT NULL,
  direction VARCHAR(20) NOT NULL,
  quantity_change DECIMAL(18, 3) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  amount_change DECIMAL(18, 2) NOT NULL DEFAULT 0,
  before_data JSON,
  after_data JSON,
  operated_by BIGINT NOT NULL,
  operated_at DATETIME NOT NULL,
  remark TEXT,
  INDEX idx_chemical_transactions_material (chemical_material_id),
  INDEX idx_chemical_transactions_operated_at (operated_at)
);

CREATE TABLE audit_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  user_name VARCHAR(50),
  module_name VARCHAR(50) NOT NULL,
  action VARCHAR(30) NOT NULL,
  target_table VARCHAR(50),
  target_id BIGINT,
  before_data JSON,
  after_data JSON,
  ip_address VARCHAR(50),
  created_at DATETIME NOT NULL,
  INDEX idx_audit_logs_user (user_id),
  INDEX idx_audit_logs_target (target_table, target_id),
  INDEX idx_audit_logs_created_at (created_at)
);

CREATE TABLE production_orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(50) NOT NULL UNIQUE,
  product_name VARCHAR(100) NOT NULL,
  production_worker VARCHAR(50),
  workshop VARCHAR(100),
  purpose VARCHAR(255),
  leather_material_cost DECIMAL(18, 2) NOT NULL DEFAULT 0,
  labor_cost DECIMAL(18, 2) NOT NULL DEFAULT 0,
  processing_fee DECIMAL(18, 2) NOT NULL DEFAULT 0,
  packaging_fee DECIMAL(18, 2) NOT NULL DEFAULT 0,
  other_fee DECIMAL(18, 2) NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE leather_issue_orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  issue_no VARCHAR(50) NOT NULL UNIQUE,
  production_order_id BIGINT NOT NULL,
  inventory_id BIGINT NOT NULL,
  batch_id BIGINT NOT NULL,
  supplier_id BIGINT NOT NULL,
  leather_type VARCHAR(50) NOT NULL,
  issued_area_sqft DECIMAL(18, 2) NOT NULL,
  issued_weight_kg DECIMAL(18, 3) NOT NULL,
  sqft_per_kg DECIMAL(18, 6) NOT NULL,
  cost_per_sqft DECIMAL(18, 4) NOT NULL,
  material_cost DECIMAL(18, 2) NOT NULL,
  production_worker VARCHAR(50),
  workshop VARCHAR(100),
  purpose VARCHAR(255),
  received_by VARCHAR(50),
  issued_by VARCHAR(50),
  created_by BIGINT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remark TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_leather_issue_production (production_order_id),
  INDEX idx_leather_issue_inventory (inventory_id),
  INDEX idx_leather_issue_batch (batch_id)
);

CREATE TABLE production_chemical_issues (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  issue_no VARCHAR(50) NOT NULL UNIQUE,
  production_order_id BIGINT NOT NULL,
  chemical_material_id BIGINT NOT NULL,
  issued_quantity DECIMAL(18, 3) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  current_average_unit_price DECIMAL(18, 4) NOT NULL,
  issue_cost DECIMAL(18, 2) NOT NULL,
  receiver_name VARCHAR(50),
  operator_name VARCHAR(50),
  issued_at DATETIME NOT NULL,
  remark TEXT,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  INDEX idx_production_chemical_issues_order (production_order_id),
  INDEX idx_production_chemical_issues_material (chemical_material_id)
);

CREATE TABLE production_returns (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  return_no VARCHAR(50) NOT NULL UNIQUE,
  production_order_id BIGINT NOT NULL,
  returned_area_sqft DECIMAL(18, 2) NOT NULL,
  returned_by_name VARCHAR(50) NOT NULL,
  returned_at DATETIME NOT NULL,
  remark TEXT,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL
);

CREATE TABLE production_loss_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  production_order_id BIGINT NOT NULL,
  issued_area_sqft DECIMAL(18, 2) NOT NULL,
  returned_area_sqft DECIMAL(18, 2) NOT NULL,
  loss_area_sqft DECIMAL(18, 2) NOT NULL,
  loss_rate DECIMAL(10, 6) NOT NULL,
  created_at DATETIME NOT NULL
);
