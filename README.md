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

### Comunicación entre Servicios
- **Service Discovery**: Netflix Eureka
- **Load Balancing**: Spring Cloud LoadBalancer
- **API Gateway**: Spring Cloud Gateway
- **Security**: OAuth2 Resource Server con JWT

---

## 🛠️ Tecnologías Utilizadas

### Backend

| Tecnología | Versión | Uso |
|------------|---------|-----|
| Java | 21 | Lenguaje principal |
| Spring Boot | 3.5.7 | Framework backend |
| Spring Cloud | 2025.0.0 | Microservicios |
| Spring Security | 3.5.x | Autenticación OAuth2 |
| Netflix Eureka | Latest | Service Discovery |
| MySQL | 8.0 | Base de datos |
| JPA/Hibernate | Latest | ORM |
| Maven | Latest | Gestión de dependencias |

### Frontend

| Tecnología | Versión | Uso |
|------------|---------|-----|
| React | 18.3.1 | Framework UI |
| Vite | 6.0 | Build tool |
| Axios | Latest | HTTP Client |
| React Router | Latest | Routing |
| Tailwind CSS | Latest | Estilos |

### Herramientas de Desarrollo

- **Testing**: JUnit 5, Mockito, MockMvc
- **Documentation**: Swagger/OpenAPI
- **Version Control**: Git & GitHub
- **IDE**: IntelliJ IDEA, VS Code

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

Java JDK 21+
java -version

Node.js 18+ y npm
node -v
npm -v

MySQL 8.0+
mysql --version

Git
git --version

---

## 👥 Equipo de Desarrollo

| Rol | Nombre | Email | GitHub |
|-----|--------|-------|--------|
| **Product Owner** | Richard Quispe Idme | - | - |
| **Scrum Master** | Deyvi Molloco Quispe | - | [@deyviM1230](https://github.com/deyviM1230) |
| **Developer** | Diego Elbert Soncco Calla | - | [@deDiegoSC](https://github.com/deDiegoSC) |
| **Asesor Técnico** | Johnny Tomás Astete Llerena | - | - |

### Universidad
**Universidad Tecnologica del Peru**  
Facultad de Ingeniería - Ingeniería de Sistemas e Informática  
Curso: Integrador 2 Sistemas  
**Septiembre 2025**

---

## 📊 Metodología

El proyecto sigue la metodología **SCRUM** con:
- 🔄 **Sprints de 2 semanas**
- 📅 **Daily Standups**
- 📈 **Sprint Reviews y Retrospectives**
- 📋 **Product Backlog priorizado**

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 📞 Contacto

**UNITEC Topografía**  
📍 Caylloma - Majes - Pedregal, Arequipa, Perú  
📱 959 896 851  
🆔 RUC: 10293356055

---

## 🙏 Agradecimientos

- Universidad Tecnologica del Peru - Sede Arequipa
- UNITEC Topografía por facilitar el caso de estudio
- Comunidad de Spring Boot y React

---

<div align="center">

**⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub ⭐**

Hecho con ❤️ por el equipo de UNITEC

</div>

