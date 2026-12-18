# ÉTER Café — Interactive Ordering Web Application

**ÉTER Café** is a customer-facing web application developed to digitalize the ordering experience of a small coffee business.

The application allows customers to explore the beverage menu, customize their drinks, add products to a shopping cart, and prepare their orders through WhatsApp.

**Live Demo:** https://eter-cafe.vercel.app



---

## Project Overview

ÉTER Café was developed to provide a simple, accessible, and visually consistent digital ordering experience.

The application combines a product catalog with interactive customization options, allowing customers to personalize their beverages before placing an order.

## Main Features

- **Product Catalog:** Browse beverages, descriptions, prices, and product images.
- **Interactive Customization:** Select beverage temperature, sweetness level, coffee or matcha intensity when applicable, and additional preferences.
- **Shopping Cart:** Review selected products, quantities, customizations, and order total.
- **WhatsApp Integration:** Generate a pre-filled order message that the customer can review and send.
- **Location Sharing:** Allow customers to share their location to facilitate delivery coordination.
- **Responsive Interface:** Designed for use on desktop and mobile devices.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- JavaScript
- Vercel

## Getting Started

### Requirements

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd eter-cafe
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the WhatsApp business number:

```env
VITE_WHATSAPP_NUMBER=YOUR_WHATSAPP_NUMBER
```

Use the international format with country code and digits only.

Do not upload your `.env` file or private credentials to GitHub.

### Run Locally

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

## Project Structure

```text
eter-cafe/
├── public/
│   └── img/
├── src/
│   ├── App.tsx
│   ├── menu.ts
│   └── index.css
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Order Flow

1. The customer explores the beverage catalog.
2. The customer opens a product detail.
3. The customer selects available customization preferences.
4. The product is added to the shopping cart.
5. The customer reviews the order and provides the required information.
6. The application prepares the order message in WhatsApp.
7. The customer reviews and manually sends the message.

**Note:** WhatsApp integration uses a pre-filled message. The application does not send messages automatically in the background or store orders in a dedicated backend database.

## Deployment

The application is deployed using Vercel.

Live application: https://eter-cafe.vercel.app

---

**Developed as a real-world digital project for ÉTER Café.**