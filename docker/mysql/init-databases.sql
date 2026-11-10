-- Inicialización automática de las 5 bases de datos para contenedor MySQL en Docker
CREATE DATABASE IF NOT EXISTS `db_unitec` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `citas_unitec` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `invoice_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `orders_unitec` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `sales_unitec` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
