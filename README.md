# 🏫 Portal Web Institucional - COBAEM Plantel 54
🌐 **Demo en vivo:** [https://kruzzito.github.io/portal-web-cobaem54/](https://kruzzito.github.io/portal-web-cobaem54/)

Plataforma web institucional responsiva diseñada y desarrollada para el **Colegio de Bachilleres del Estado de México (COBAEM) - Plantel 54, Teoloyucan**, como proyecto de estadía profesional.

## 🎯 Objetivo del Proyecto
Brindar a la comunidad académica (estudiantes, docentes y aspirantes) un canal digital moderno, accesible y de fácil navegación para consultar información institucional, trámites y oferta educativa.

## ✨ Características Principales
* **Arquitectura Dinámica Basada en Datos (`data.json`):** Separación de contenido y lógica de presentación; la información institucional se renderiza dinámicamente desde un archivo JSON centralizado.
* **Carrusel Multimedia Dinámico:** Galería alimentada automáticamente desde `assets/carrusel`.
* **Diseño Responsivo (Mobile-First):** Adaptable a dispositivos móviles, tabletas y computadoras de escritorio sin dependencias de frameworks externos.

## 🛠️ Tecnologías Utilizadas
* **Frontend:** HTML5, CSS3, JavaScript (ES6+ / Vanilla JS)
* **Arquitectura:** Componentes modulares reutilizables
* **Despliegue / Hosting:** Google Firebase

## 📂 Estructura del Proyecto
```text
├── index.html          # Estructura principal
├── ztyle.css           # Hojas de estilo y diseño responsivo
├── app.js              # Lógica, renderizado dinámico y componentes modulares
├── data.json           # Base de datos centralizada del contenido del portal
└── assets/             # Recursos multimedia, logotipos y carpeta carrusel/
