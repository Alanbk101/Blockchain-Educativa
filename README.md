# ⛓️ Blockchain Lab - Simulador Educativo

Un simulador interactivo de blockchain construido con React que permite aprender los conceptos fundamentales de blockchain haciendo: minando bloques, validando cadenas, y experimentando con la inmutabilidad.

![Blockchain Lab](https://img.shields.io/badge/React-18-blue) ![SHA-256](https://img.shields.io/badge/SHA--256-Real-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 Qué es esto?

Blockchain Lab es una herramienta educativa que simula una blockchain real con:

- **SHA-256 real** usando `crypto.subtle` del navegador (no es simulado)
- **Minería Proof of Work** con dificultad ajustable (1-5 ceros)
- **Validación de cadena** que detecta alteraciones
- **Prueba de inmutabilidad** para demostrar cómo se rompe la cadena al modificar datos

## 🚀 Demo

El simulador tiene 4 secciones:

| Sección | Qué hace |
|---------|----------|
| **Blockchain** | Visualiza la cadena completa. Toca cualquier bloque para ver detalles (hash, nonce, prev hash) |
| **Minar** | Crea transacciones y mina bloques en tiempo real con dificultad ajustable |
| **Validar** | Valida la integridad de la cadena Y permite alterar datos para ver cómo se rompe |
| **Aprender** | 5 lecciones: Bloques, Hashes, Minería, Cadena, Consenso |

## 📦 Instalación

```bash
# Clonar el repo
git clone https://github.com/TU_USERNAME/blockchain-educativa.git
cd blockchain-educativa

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Build para producción
npm run build
```

## 🛠️ Stack Tecnológico

- **React 18** - UI reactiva con hooks
- **Vite** - Build tool ultra-rápido
- **Web Crypto API** - SHA-256 nativo del navegador
- **CSS-in-JS** - Estilos inline con tema dark/crypto

## 📖 Conceptos que Enseña

### 1. Qué es un Bloque
Un contenedor de datos con index, timestamp, data, previous hash, hash propio, y nonce.

### 2. Qué es un Hash
Una huella digital determinista, única e irreversible generada por SHA-256.

### 3. Qué es la Minería (Proof of Work)
El proceso de encontrar un nonce que produce un hash con cierta cantidad de ceros al inicio.

### 4. Qué es la Cadena
El enlace criptográfico entre bloques que hace la blockchain inmutable.

### 5. Consenso y Descentralización
Cómo miles de nodos se ponen de acuerdo sobre la cadena válida.

## 🧪 Experimenta

1. **Mina bloques** con dificultad 1 (rápido) y luego con 4-5 (lento) para sentir el Proof of Work
2. **Altera un bloque** en la pestaña "Validar" y luego valida la cadena para ver cómo se detecta
3. **Inspecciona los hashes** tocando cualquier bloque para ver cómo un cambio mínimo genera un hash completamente diferente

## 📄 Licencia

MIT License - Usa este proyecto como quieras.

## 🏗️ Contexto

Construido como herramienta educativa para el ecosistema Web3 LATAM. Parte del proyecto RemesaBot para el Solana Hackathon 2025.

---

**Hecho con ⛏️ por CriptoBanndit**
