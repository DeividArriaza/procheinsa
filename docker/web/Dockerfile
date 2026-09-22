FROM php:8.3-apache

# pdo_mysql para la API; rewrite y AllowOverride para replicar el hosting (.htaccess)
RUN docker-php-ext-install pdo_mysql \
 && a2enmod rewrite \
 && sed -ri 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf
