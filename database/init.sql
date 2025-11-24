-- Create database if not exists
CREATE DATABASE IF NOT EXISTS sales_db;
USE sales_db;

-- Sales data table
CREATE TABLE IF NOT EXISTS sales_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity_sold INT DEFAULT 0,
    revenue FLOAT DEFAULT 0.0,
    weather VARCHAR(50),
    price FLOAT,
    day_of_week INT,
    month INT,
    year INT,
    is_holiday INT DEFAULT 0,
    promotion INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    INDEX idx_product (product_name),
    INDEX idx_weather (weather)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample data
INSERT INTO sales_data (date, product_name, quantity_sold, revenue, weather, price) VALUES
('2024-07-16', 'Chanh Muối', 3, 60000.0, 'Mưa', 20000.0),
('2024-07-16', 'Cà Phê Sữa Đá', 5, 125000.0, 'Mưa', 25000.0),
('2024-07-16', 'Hồng Trà Trân Châu', 8, 160000.0, 'Mưa', 20000.0),
('2024-07-17', 'Trà Sữa', 12, 360000.0, 'Nắng', 30000.0),
('2024-07-17', 'Cà Phê Sữa Đá', 10, 250000.0, 'Nắng', 25000.0),
('2024-07-18', 'Chanh Muối', 6, 120000.0, 'Âm u', 20000.0),
('2024-07-18', 'Trà Đào', 15, 450000.0, 'Âm u', 30000.0);