
-- On-Campus Mart Database
-- BCA 4th Semester Project
 
CREATE DATABASE IF NOT EXISTS on_campus_mart;
USE on_campus_mart;
 
-- Users Table
CREATE TABLE IF NOT EXISTS users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  session_version INT NOT NULL DEFAULT 1,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  campus VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- One-time password reset tokens
CREATE TABLE IF NOT EXISTS password_resets (
  reset_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Rate-limit password reset requests by email address and IP address
CREATE TABLE IF NOT EXISTS password_reset_attempts (
  attempt_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  email_hash CHAR(64) NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_reset_attempts_email_time (email_hash, created_at),
  INDEX idx_reset_attempts_ip_time (ip_hash, created_at)
);

-- Rate-limit failed login attempts by email address and IP address
CREATE TABLE IF NOT EXISTS login_attempts (
  attempt_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  email_hash CHAR(64) NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_login_attempts_email_time (email_hash, created_at),
  INDEX idx_login_attempts_ip_time (ip_hash, created_at)
);
 
-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  category_id INT PRIMARY KEY AUTO_INCREMENT,
  category_name VARCHAR(50) NOT NULL,
  category_icon VARCHAR(50)
);
 
-- Products Table
CREATE TABLE IF NOT EXISTS products (
  product_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  category_id INT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  `condition` VARCHAR(20) NOT NULL,
  image VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  buyer_id INT NULL,
  sold_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (category_id) REFERENCES categories(category_id)
);
 
-- Insert Default Categories
INSERT INTO categories (category_name, category_icon) VALUES
('📚 Books', '📚'),
('📝 Notes & Study Material', '📝'),
('🧮 Calculators', '🧮'),
('🔬 Lab Equipment', '🔬'),
('🖊️ Stationery', '🖊️'),
('💻 Electronics', '💻'),
('🪑 Hostel Essentials', '🪑'),
('🎒 Bags & Accessories', '🎒'),
('📖 Other', '📖');
 
-- Create indexes for better performance
CREATE INDEX idx_user_id ON products(user_id);
CREATE INDEX idx_category_id ON products(category_id);
CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_status ON products(status);
CREATE INDEX idx_buyer_id ON products(buyer_id);

CREATE TABLE IF NOT EXISTS wishlists (
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS product_reports (
  report_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  reporter_user_id INT NOT NULL,
  reason ENUM('spam', 'scam', 'prohibited', 'inappropriate', 'other') NOT NULL,
  details VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_product_reporter (product_id, reporter_user_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
  FOREIGN KEY (reporter_user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS conversations (
  conversation_id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  buyer_id INT NOT NULL,
  seller_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_conversation_product_buyer (product_id, buyer_id),
  INDEX idx_conversation_seller_updated (seller_id, updated_at),
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (seller_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS messages (
  message_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  conversation_id INT NOT NULL,
  sender_id INT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_conversation (conversation_id, message_id),
  FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE
);

