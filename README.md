# ☕ ÉTER Café — Interactive Digital Coffee Shop

<p align="center">
  <img src="public/assets/logo/logoeter.png" alt="ÉTER Café Logo" width="180"/>
</p>

<h3 align="center">A personalized digital coffee shop experience.</h3>

<p align="center">
  An interactive web application that allows customers to explore a digital menu, customize their favorite beverages, and place orders directly through WhatsApp.
</p>

<p align="center">
  <a href="https://eter-cafe.vercel.app/">Live Demo</a> ·
  <a href="https://github.com/alejandrapereznunez210-png/eter-cafe">Repository</a>
</p>

---

## 📌 Overview

**ÉTER Café** is an interactive web application designed to bring a traditional coffee shop experience into the digital world.

The platform provides customers with a simple and intuitive way to browse beverages, personalize their orders according to their preferences, and complete the ordering process through WhatsApp.

Unlike a static digital menu, this application incorporates an interactive customization experience and a connected backend that stores customer orders, creating a more complete digital ordering workflow.

The project was developed as part of the digital transformation of ÉTER Café, with the goal of improving customer interaction, simplifying order management, and creating a foundation for future business growth.

## 🎯 Project Objectives

- Develop an interactive digital menu accessible through a public URL or QR code.
- Allow customers to personalize beverages before ordering.
- Simplify the purchasing process without requiring customer registration.
- Integrate WhatsApp to facilitate direct communication and order submission.
- Connect the frontend to a backend API for order processing and storage.
- Create a scalable foundation for future digital business services.

## ✨ Key Features

### 1. Interactive Digital Menu

- Browse available beverages through an organized digital catalog.
- View product names, descriptions, and prices.
- Explore different coffee, matcha, chocolate, tea, and specialty beverage options.
- Access the menu from mobile devices or desktop browsers.
- Use a shareable public link or QR code.

### 2. Beverage Customization

Customers can personalize their beverages before placing an order.

Customization options include:

- **Sweetness:** Regular, extra sweet, or sugar-free.
- **Temperature:** Hot or iced.
- **Special instructions:** Additional notes and individual preferences.

The customization interface allows customers to create an order that better matches their personal taste.

### 3. Online Ordering System

The application provides a streamlined checkout experience.

Customers can:

- Enter their name.
- Select pickup or delivery.
- Choose a payment method (cash or bank transfer).
- Add optional order notes.
- Share their delivery location when necessary.
- Review their selections before submitting the order.

No customer account or membership registration is required.

### 4. WhatsApp Integration

The application connects the ordering experience with WhatsApp.

Once the customer confirms an order:

1. The application prepares the order information.
2. The order is registered through the backend API.
3. A WhatsApp message is generated with the order details.
4. The customer is redirected to WhatsApp to send the order.

This integration makes communication between the customer and the business more direct and convenient.

### 5. Backend Integration and Order Persistence

The application communicates with a backend service responsible for processing and storing orders.

Key capabilities:

- REST API communication.
- Order submission and processing.
- Persistent order storage.
- Unique order folios.
- Integration with a PostgreSQL database.
- Separation between frontend and backend responsibilities.

This allows the business to maintain an organized record of incoming orders instead of relying exclusively on WhatsApp conversations.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type safety and maintainable code |
| Vite | Frontend development and build tooling |
| CSS | Interface styling and responsive presentation |
| Python | Backend development |
| FastAPI | REST API and HTTP endpoints |
| SQLAlchemy | Database interaction and ORM |
| PostgreSQL (Neon) | Persistent data storage |
| WhatsApp Integration | Customer order communication |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Git & GitHub | Version control and project management |

## 🏗️ System Architecture

The application follows a frontend-backend architecture.

```text
             CUSTOMER
                 |
                 v
       INTERACTIVE WEB MENU
          React + TypeScript
                 |
        Beverage Customization
                 |
          Checkout Process
                 |
                 v
            BACKEND API
              FastAPI
                 |
          Order Processing
                 |
                 v
          PostgreSQL DB
                 |
          Order Persistence
                 |
                 v
          WHATSAPP INTEGRATION
                 |
                 v
        CUSTOMER ORDER MESSAGE
```

**Frontend:** Handles the visual experience, product selection, customization, and checkout interface.

**Backend:** Receives requests, validates and processes order information, and communicates with the database.

**Database:** Stores customer orders and their associated information.

**WhatsApp:** Provides the communication channel through which customers submit their prepared orders.

## 📂 Project Structure

The public frontend and backend are maintained in separate repositories.

### Frontend — `eter-cafe`

```text
eter-cafe/
│
├── public/
│   ├── assets/
│   │   └── logo/
│   └── img/
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── ...
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### Backend — `eter-cafe-backend`

```text
eter-cafe-backend/
│
├── backend/
│   └── main.py
│
├── render.yaml
├── requirements.txt
└── README.md
```

## ⚙️ Local Installation

### Prerequisites

- Node.js and npm.
- Python 3.10 or later.
- Git.
- Access to the backend API and its database configuration.

### 1. Clone the frontend repository

```bash
git clone https://github.com/alejandrapereznunez210-png/eter-cafe.git

cd eter-cafe
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:8000
```

Replace the URL with the appropriate backend address when necessary.

### 4. Start the development server

```bash
npm run dev
```

The application will be available at the local URL provided by Vite.

### 5. Backend configuration

Clone the backend repository separately:

```bash
git clone https://github.com/alejandrapereznunez210-png/eter-cafe-backend.git
```

Configure the required environment variables, database connection, and backend dependencies according to the backend repository documentation.

---

## 🌐 Deployment

The application is deployed using cloud services.

| Component | Platform | URL |
|---|---|---|
| Public frontend | Vercel | https://eter-cafe.vercel.app/ |
| Backend API | Render | https://eter-cafe-api.onrender.com |
| API documentation | FastAPI / Swagger | https://eter-cafe-api.onrender.com/docs |
| Database | Neon PostgreSQL | Private configuration |

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

## 🎨 UI/UX Design Philosophy

The visual identity of ÉTER Café is based on a minimalist and welcoming aesthetic.

The interface incorporates:

- Warm neutral colors.
- Ivory and champagne tones.
- Soft matcha-inspired green accents.
- Clean typography.
- Clear visual hierarchy.
- Simple navigation and intuitive interactions.

The main design objective is to make digital ordering feel as approachable and enjoyable as visiting a coffee shop.

The application prioritizes usability, visual consistency, and a frictionless customer journey.

## 🔮 Future Improvements

Potential improvements include:

- Advanced order tracking for customers.
- Additional payment integrations.
- Customer order history.
- Personalized recommendations.
- Loyalty and rewards features.
- Advanced inventory synchronization.
- Business analytics and sales reporting.
- Progressive Web App (PWA) capabilities.

## 💡 What I Learned

Developing ÉTER Café allowed me to work on a complete software solution that connects the customer experience with real business operations.

Throughout this project, I strengthened my knowledge of:

- Frontend development with React and TypeScript.
- Backend development with Python and FastAPI.
- REST API integration.
- Relational database management.
- Environment variable configuration.
- Cloud deployment and production environments.
- Git and GitHub version control.
- User-centered interface design.
- Integration between independent software components.
- Solving practical problems through software engineering.

One of the most valuable aspects of this project was understanding how different technologies work together to transform a business process into a functional digital experience.

---

## 👩‍💻 Developer

**Alejandra Pérez Núñez**

Computer Science Engineering Student  
Instituto Tecnológico de Durango

Interested in software development, interactive applications, UI/UX design, and building complete digital solutions that combine functionality, usability, and business value.

<p align="center">
  <strong>ÉTER Café</strong><br/>
  <i>A space to enjoy and take a pause.</i>
</p>
