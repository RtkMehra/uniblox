# UniBlox E-commerce Store

A full-stack e-commerce application with cart management, checkout functionality, and an intelligent discount code system.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation & Running

1. **Clone and navigate to project**
   ```bash
   git clone <repository-url>
   cd uniblox
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Backend runs on: `http://localhost:3000`

3. **Frontend Setup** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs on: `http://localhost:5173`

4. **Open your browser** and visit `http://localhost:5173`

## ✨ Features

### Customer Features
- 🛒 Add items to shopping cart
- ✏️ Edit item quantities directly
- 🗑️ Remove items from cart
- 🎟️ Apply discount codes (10% off)
- 💳 Checkout and place orders
- 📜 View order history

### Admin Features
- 🎁 Generate discount codes (stackable system)
- 📊 View comprehensive store statistics
- 👥 Track user purchases and redemptions
- 💰 Monitor total revenue and discounts

### Smart Discount System
- **Stackable Generation**: Earn multiple discount codes based on total orders
  - Example: With N=3, after 9 orders you can generate 3 codes
- **10% Discount**: Each code provides 10% off entire order
- **Multi-user Codes**: Same code can be used by different users
- **One-time Use**: Each user can only use a specific code once

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
npm test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

**Test Coverage:**
- ✅ Backend: 26 tests (CartService, OrderService, DiscountService, AdminService)
- ✅ Frontend: 3 tests (CartView component)

## 📁 Project Structure

```
uniblox/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API request handlers
│   │   ├── services/        # Business logic
│   │   │   ├── Store.ts           # In-memory data store
│   │   │   ├── CartService.ts     # Cart operations
│   │   │   ├── OrderService.ts    # Order processing
│   │   │   ├── DiscountService.ts # Discount logic
│   │   │   └── AdminService.ts    # Admin operations
│   │   ├── routes/          # API routes
│   │   ├── types/           # TypeScript interfaces
│   │   └── app.ts           # Express server
│   ├── tests/               # Unit tests
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CartView.tsx       # Shopping cart UI
│   │   │   └── AdminView.tsx      # Admin dashboard
│   │   ├── services/
│   │   │   └── api.ts             # API client
│   │   ├── types/           # TypeScript interfaces
│   │   └── App.tsx          # Main component
│   └── package.json
└── README.md
```

## 🔧 Configuration

Create `.env` in `backend/` directory (optional):

```env
PORT=3000
NTH_ORDER=3
```

- `PORT`: Backend server port (default: 3000)
- `NTH_ORDER`: Orders needed per discount code (default: 3)

## 📡 API Endpoints

### Cart APIs
- `POST /api/cart/items` - Add items to cart
- `PUT /api/cart/items` - Update item quantity
- `GET /api/cart?userId=<id>` - Get user's cart
- `POST /api/cart/discount` - Apply discount code
- `DELETE /api/cart/discount?userId=<id>` - Remove discount

### Checkout APIs
- `POST /api/checkout` - Process checkout
- `GET /api/checkout/orders?userId=<id>` - Get order history

### Admin APIs
- `POST /api/admin/discount/generate` - Generate discount code
- `GET /api/admin/statistics` - Get store statistics

## 💡 Usage Example

### Using the UI
1. Open `http://localhost:5173`
2. Browse products and click `+` to add to cart
3. Edit quantities directly in the cart
4. Apply discount code if available
5. Click "Checkout" to place order
6. Switch to "Admin" tab to generate codes and view stats

### Using cURL

**Add item to cart:**
```bash
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user1",
    "items": [
      {"productId": "top1", "name": "Luxury Top", "price": 150, "quantity": 1}
    ]
  }'
```

**Checkout with discount:**
```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user1",
    "discountCode": "ABC12345"
  }'
```

**Generate discount code:**
```bash
curl -X POST http://localhost:3000/api/admin/discount/generate
```

## 🎨 Tech Stack

**Backend:**
- Node.js + TypeScript
- Express.js
- Vitest (testing)
- In-memory storage

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Axios (HTTP client)
- Vitest + Testing Library (testing)

## 🏗️ Key Design Decisions

1. **In-Memory Storage**: Simple and fast for assignment demonstration
2. **Stackable Discounts**: Flexible system that doesn't lose earned codes
3. **TypeScript**: Type safety across entire stack
4. **Modular Architecture**: Clean separation of concerns
5. **Comprehensive Testing**: Unit tests for critical business logic
6. **RESTful API**: Standard HTTP methods and status codes

## 📝 Notes

- All data is stored in memory and resets on server restart
- User IDs are simple strings (e.g., "user1", "user2")
- Discount codes are 8-character alphanumeric strings
- Cart state is managed on both frontend and backend for reliability

## 👨‍💻 Assignment Submission

This project demonstrates:
- ✅ Full-stack development (Node.js + React)
- ✅ TypeScript proficiency
- ✅ RESTful API design
- ✅ State management
- ✅ Unit testing
- ✅ Clean code architecture
- ✅ Modern UI/UX design

---

Built with ❤️ for UniBlox Assignment
