# Despliegue en un VPS (Docker Compose + HTTPS)

Arquitectura de producción: **Caddy** (80/443, HTTPS automático) → `/api/*` al gateway y el resto al frontend.
MySQL, Eureka y los microservicios quedan **internos** (sin puertos publicados).

## Requisitos
- VPS Linux con **4 GB de RAM mínimo** (Hetzner, DigitalOcean, Contabo u Oracle Cloud Free ARM).
- Un **dominio** con registro `A` apuntando a la IP del servidor (ej. `unitec.midominio.com`).
- Puertos 80 y 443 abiertos.

## 1. Preparar el servidor (Ubuntu/Debian)
```bash
curl -fsSL https://get.docker.com | sh
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
```
> Con 4 GB ayuda añadir swap: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`

## 2. Clonar y configurar
```bash
git clone https://github.com/deDiegoSC/AdministrativeApp_UNITEC.git unitec && cd unitec
cp .env.prod.example .env
nano .env        # DOMAIN, DB_PASSWORD, MAIL_PASSWORD, DEFAULT_ADMIN_*
```
Las variables adicionales (`MAIL_*`, `DB_*`) están en `.env.example`; añádelas al `.env` si cambian.

## 3. Levantar
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```
El primer build tarda varios minutos. Abre `https://TU_DOMINIO` e inicia sesión con el admin de `.env`
(se crea solo en el primer arranque, rol BOSS).

## 4. Después del primer arranque
- Pon `JPA_DDL_AUTO=validate` en `.env` y reinicia: `docker compose ... up -d`.
- Cambia la contraseña del admin si dejaste la de ejemplo.

## 5. Operación
```bash
# Logs de un servicio
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f user-service
# Actualizar a la última versión
git pull && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
# Respaldo de la BD (diario con cron)
docker exec unitec-mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --all-databases' | gzip > backup_$(date +%F).sql.gz
```

## Problemas frecuentes
- **Caddy no emite certificado:** revisa que el DNS ya apunte al servidor y que 80/443 estén abiertos.
- **Servicios reiniciándose / OOM:** sube RAM o swap, o baja `JAVA_OPTS` (`-Xmx256m`).
- **Login falla por CORS:** `DOMAIN` debe ser exactamente el host con el que entras (sin barra final).
- **Correos de verificación con enlace incorrecto:** `FRONTEND_URL` se fija a `https://DOMAIN` en el compose de producción.

## Alternativa: frontend en Vercel/Netlify
Despliega `FRONTEND` con `VITE_API_URL=https://api.midominio.com`, expón el gateway con Caddy en ese subdominio
y define `CORS_ALLOWED_ORIGINS=https://tu-app.vercel.app` en el gateway.
