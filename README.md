# 🗺️ UNITEC Topografía - Sistema Administrativo Web

<div align="center">

![UNITEC Logo](https://img.shields.io/badge/UNITEC-Topografía-blue?style=for-the-badge)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.7-brightgreen?style=for-the-badge&logo=springboot)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Sistema administrativo web para la gestión empresarial en UNITEC Topografía**

[Características](#características) • [Arquitectura](#arquitectura) • [Instalación](#instalación) • [API Documentation](#api-documentation) • [Contribuir](#contribuir)

</div>

---

## Tabla de Contenidos

- [Descripción del Proyecto](#descripción-del-proyecto)
- [Características Principales](#características-principales)
- [Arquitectura del Sistema](#arquitectura-del-sistema)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Seguridad](#seguridad)
- [Pruebas](#pruebas)
- [Equipo de Desarrollo](#equipo-de-desarrollo)
- [Licencia](#licencia)

---

## Descripción del Proyecto

Sistema web desarrollado para **UNITEC Topografía** (Unión de Técnicos en Topografía) que automatiza y optimiza los procesos administrativos de la empresa, incluyendo:

- **Gestión de Ventas y Boletas**
- **Programación de Citas a Campo**
- **Control de Inventario**
- **Administración de Clientes y Empleados**
- **Reportes Financieros**

### Problemática Resuelta

La empresa enfrentaba dificultades operativas debido a procesos manuales que generaban:
- ❌ Pérdida de control en los ingresos
- ❌ Desabastecimiento o exceso de recursos
- ❌ Falta de reportes financieros
- ❌ Dificultades en la atención al cliente

---

## Características Principales

### Autenticación y Autorización
- Login con **OAuth 2.0 + JWT**
- Roles diferenciados: `ADMIN`, `BOSS`, `USER`
- Recuperación de contraseña por correo electrónico

### Gestión de Usuarios
- CRUD completo de clientes y empleados
- Asignación de roles y permisos
- Filtrado por tipo de rol (usuarios normales, admins, boss)

### Punto de Venta
- Registro de ventas en tiempo real
- Generación automática de boletas
- Control de inventario automático tras cada venta

### Sistema de Citas
- Programación de citas a campo por parte de clientes
- Aprobación y gestión por parte del topógrafo
- Estados: `IN_REVIEW`, `APPROVED`, `PAID`, `COMPLETED`, `REJECTED`
- Sistema de pago con código de verificación

### Control de Inventario
- Alertas de stock bajo
- Actualización automática post-venta
- Gestión de productos y recursos

### Reportes Financieros
- Reportes diarios y mensuales
- Exportación en PDF/Excel
- Dashboard con métricas clave

---

## 🏗️ Arquitectura del Sistema

### Arquitectura de Microservicios
<img src="./assets/ArchSoftware_UNITEC.gif" alt="Demo del Sistema" width="800"/>

