CREATE DATABASE IF NOT EXISTS real_estate_agent;
USE real_estate_agent;

CREATE TABLE IF NOT EXISTS properties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  property_type ENUM('Apartment', 'Villa', 'House', 'Plot') NOT NULL,
  city VARCHAR(100) NOT NULL,
  locality VARCHAR(120) NOT NULL,
  address VARCHAR(255) NOT NULL,
  price DECIMAL(14,2) NOT NULL,
  bedrooms TINYINT UNSIGNED NOT NULL DEFAULT 0,
  bathrooms TINYINT UNSIGNED NOT NULL DEFAULT 0,
  area_sqft INT UNSIGNED NOT NULL,
  description TEXT,
  status ENUM('Available', 'Under Offer', 'Sold') NOT NULL DEFAULT 'Available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_properties_city (city),
  INDEX idx_properties_price (price),
  INDEX idx_properties_status (status)
);

CREATE TABLE IF NOT EXISTS leads (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(180) NULL,
  phone VARCHAR(30) NULL,
  budget DECIMAL(14,2) NULL,
  preferred_location VARCHAR(160) NULL,
  requirements TEXT NULL,
  source VARCHAR(80) NOT NULL DEFAULT 'Website Agent',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS property_visits (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lead_id INT NOT NULL,
  property_id INT NOT NULL,
  visit_datetime DATETIME NOT NULL,
  notes VARCHAR(500) NULL,
  status ENUM('Scheduled', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_visits_lead FOREIGN KEY (lead_id) REFERENCES leads(id),
  CONSTRAINT fk_visits_property FOREIGN KEY (property_id) REFERENCES properties(id),
  INDEX idx_visits_datetime (visit_datetime)
);

INSERT INTO properties
(title, property_type, city, locality, address, price, bedrooms, bathrooms, area_sqft, description, status)
VALUES
('Lakeview Residency 2BHK', 'Apartment', 'Hyderabad', 'Kondapur', 'Kondapur, Hyderabad, Telangana', 7800000, 2, 2, 1180, 'Apartment with balcony, lift, power backup, and covered parking.', 'Available'),
('Green Park Family Apartment', 'Apartment', 'Hyderabad', 'Miyapur', 'Miyapur, Hyderabad, Telangana', 6200000, 2, 2, 1050, 'Family apartment close to metro access, schools, and supermarkets.', 'Available'),
('Skyline Premium 3BHK', 'Apartment', 'Hyderabad', 'Gachibowli', 'Gachibowli, Hyderabad, Telangana', 11200000, 3, 3, 1680, 'Large apartment in a gated community with gym and swimming pool.', 'Available'),
('Palm Grove Independent Villa', 'Villa', 'Bengaluru', 'Sarjapur Road', 'Sarjapur Road, Bengaluru, Karnataka', 14800000, 3, 3, 2100, 'Independent villa with small garden, parking, and community security.', 'Available'),
('City Nest 1BHK', 'Apartment', 'Bengaluru', 'Electronic City', 'Electronic City, Bengaluru, Karnataka', 4900000, 1, 1, 720, 'Compact apartment suitable for first-time buyers.', 'Available'),
('Sunrise Family House', 'House', 'Chennai', 'Pallikaranai', 'Pallikaranai, Chennai, Tamil Nadu', 8900000, 3, 2, 1450, 'Residential house near schools and daily conveniences.', 'Available'),
('Marina Heights 2BHK', 'Apartment', 'Chennai', 'Thoraipakkam', 'Thoraipakkam, Chennai, Tamil Nadu', 7200000, 2, 2, 1125, 'Well-maintained apartment with balcony and reserved parking.', 'Available'),
('Green Acres Residential Plot', 'Plot', 'Hyderabad', 'Shamshabad', 'Shamshabad, Hyderabad, Telangana', 3600000, 0, 0, 1800, 'Residential plot in a developing layout. Verify approvals independently.', 'Available');
