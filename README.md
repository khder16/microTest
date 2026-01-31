# NestJS Microservices E-Commerce Backend

A scalable e-commerce backend built with NestJS Microservices, Event-Driven Architecture, RabbitMQ, GraphQL, and PostgreSQL.

## Architecture Overview

```
                    ┌─────────────────┐
                    │   GraphQL API   │
                    │   (Gateway)     │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │    RabbitMQ     │
                    │  Message Broker │
                    └────────┬────────┘
            ┌────────────────┼────────────────┐
            │                │                │
    ┌───────▼──────┐ ┌───────▼──────┐ ┌───────▼──────┐
    │ Auth Service │ │Product Service│ │Image Service │
    └───────┬──────┘ └───────┬──────┘ └───────┬──────┘
            │                │                │
            └────────────────┼────────────────┘
                    ┌────────▼────────┐
                    │   PostgreSQL    │
                    └─────────────────┘
```

## Features

### Authentication
- User registration with role (Merchant/Customer)
- JWT-based authentication
- Password hashing with bcrypt
- Token expiration

### Product Management
- CRUD operations for products
- Multiple images per product (max 5)
- Image ordering and reordering
- Only product owner (Merchant) can edit

### Event-Driven Architecture
- Asynchronous communication via RabbitMQ
- Event patterns for all operations
- Scalable microservices architecture

## Tech Stack

- **NestJS** - Progressive Node.js framework
- **GraphQL** - API query language
- **RabbitMQ** - Message broker
- **PostgreSQL** - Database
- **TypeORM** - ORM for database operations
- **JWT** - Authentication
- **Docker** - Containerization

## Project Structure

```
backend-task/
├── apps/
│   ├── api-gateway/          # GraphQL API Gateway
│   ├── auth-service/         # Authentication Microservice
│   ├── product-service/      # Product Management Microservice
│   └── image-service/        # Image Processing Microservice
├── libs/
│   ├── common/               # Shared utilities, decorators, guards
│   ├── database/             # Database configuration
│   ├── rabbitmq/             # RabbitMQ configuration
│   └── contracts/            # Shared DTOs and Interfaces
├── docker-compose.yml
└── package.json
```

## Getting Started
- Node.js >= 18
- Docker and Docker Compose
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd backend-task
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

#### Option 1: Docker Compose (Recommended)

Start all services with a single command:

```bash
docker-compose up
```

This will build and start all services:
- **PostgreSQL** - Database (port 5432)
- **RabbitMQ** - Message broker (ports 5672, 15672 for management UI)
- **API Gateway** - GraphQL endpoint (port 3000)
- **Auth Service** - Authentication microservice (port 3001)
- **Product Service** - Product management microservice (port 3002)
- **Image Service** - Image processing microservice (port 3003)

To run in detached mode (background):
```bash
docker-compose up -d
```

To stop all services:
```bash
docker-compose down
```

To rebuild and start (after code changes):
```bash
docker-compose up --build
```

#### Option 2: Development Mode (Manual)

For development with hot-reload, start infrastructure first, then run services individually:

1. Start infrastructure services (PostgreSQL & RabbitMQ):
```bash
npm run docker:up
```

2. Start all microservices (in separate terminals):

```bash
# Terminal 1: API Gateway
npm run start:gateway:dev

# Terminal 2: Auth Service
npm run start:auth:dev

# Terminal 3: Product Service
npm run start:product:dev

# Terminal 4: Image Service
npm run start:image:dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=ecommerce

# RabbitMQ Configuration
RABBITMQ_URL=amqp://guest:guest@localhost:5672
RABBITMQ_QUEUE_AUTH=auth_queue
RABBITMQ_QUEUE_PRODUCT=product_queue
RABBITMQ_QUEUE_IMAGE=image_queue

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=24h

# Application Configuration
API_GATEWAY_PORT=3000
AUTH_SERVICE_PORT=3001
PRODUCT_SERVICE_PORT=3002
IMAGE_SERVICE_PORT=3003

# Image Upload Configuration
MAX_IMAGE_SIZE=5242880
MAX_IMAGES_PER_PRODUCT=5
UPLOAD_PATH=./uploads
```

## Git Branching Strategy

This project follows a structured branching workflow:

| Branch | Purpose | Deployment |
|--------|---------|------------|
| `develop` | Active development branch. All new features and fixes are merged here first. | Development environment |
| `staging` | Pre-production testing. Code is promoted here from `develop` for QA and integration testing. | Staging environment |
| `main` | Production-ready code. Only stable, tested code from `staging` is merged here. | Production environment |

### Workflow

1. **Feature Development**: Create feature branches from `develop` (e.g., `feature/add-payment`)
2. **Code Review**: Submit pull requests to `develop` for review
3. **Testing**: Once `develop` is stable, merge to `staging` for QA testing
4. **Production Release**: After successful staging tests, merge `staging` to `main`

```
feature/* ──► develop ──► staging ──► main
                │            │          │
                ▼            ▼          ▼
              Dev Env    Staging    Production
```

---

## GraphQL API Reference

### GraphQL Playground

Access the GraphQL Playground at: `http://localhost:3000/graphql`

---

## Authentication Operations

### 1. Register (تسجيل مستخدم جديد)

```graphql
mutation Register {
  register(input: {
    email: "merchant@example.com"
    password: "password123"
    role: MERCHANT
  }) {
    accessToken
    user {
      id
      email
      role
      createdAt
      updatedAt
    }
  }
}
```

**Available Roles:** `MERCHANT` or `CUSTOMER`

---

### 2. Login (تسجيل الدخول)

```graphql
mutation Login {
  login(input: {
    email: "merchant@example.com"
    password: "password123"
  }) {
    accessToken
    user {
      id
      email
      role
      createdAt
      updatedAt
    }
  }
}
```

---

### 3. Get Current User (الحصول على بيانات المستخدم الحالي)

```graphql
query Me {
  me {
    id
    email
    role
    createdAt
    updatedAt
  }
}
```

**Note:** Requires `Authorization: Bearer <token>` in Headers

---

## Product Operations

### 4. Get All Products (جلب جميع المنتجات) - Public

```graphql
query GetAllProducts {
  products {
    id
    merchantId
    name
    description
    price
    stock
    images {
      id
      url
      orderIndex
      fileSize
      createdAt
    }
    createdAt
    updatedAt
  }
}
```

---

### 5. Get Single Product (جلب منتج واحد) - Public

```graphql
query GetProduct($id: ID!) {
  product(id: $id) {
    id
    merchantId
    name
    description
    price
    stock
    images {
      id
      url
      orderIndex
      fileSize
      createdAt
    }
    createdAt
    updatedAt
  }
}
```

**Variables:**
```json
{
  "id": "product-uuid-here"
}
```

---

### 6. Get My Products (جلب منتجات التاجر) - Merchants Only

```graphql
query MyProducts {
  myProducts {
    id
    merchantId
    name
    description
    price
    stock
    images {
      id
      url
      orderIndex
      fileSize
      createdAt
    }
    createdAt
    updatedAt
  }
}
```

**Note:** Requires `Authorization` and `MERCHANT` role

---

### 7. Create Product (إنشاء منتج) - Merchants Only

```graphql
mutation CreateProduct {
  createProduct(input: {
    name: "iPhone 15 Pro"
    description: "أحدث هاتف من Apple مع كاميرا احترافية"
    price: 1199.99
    stock: 50
  }) {
    id
    merchantId
    name
    description
    price
    stock
    images {
      id
      url
      orderIndex
    }
    createdAt
    updatedAt
  }
}
```

**Note:** Requires `Authorization` and `MERCHANT` role

---

### 8. Update Product (تحديث منتج) - Merchants Only

```graphql
mutation UpdateProduct($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) {
    id
    merchantId
    name
    description
    price
    stock
    images {
      id
      url
      orderIndex
    }
    createdAt
    updatedAt
  }
}
```

**Variables - Update name and price:**
```json
{
  "id": "product-uuid-here",
  "input": {
    "name": "iPhone 15 Pro Max",
    "price": 1299.99
  }
}
```

**Variables - Update stock only:**
```json
{
  "id": "product-uuid-here",
  "input": {
    "stock": 100
  }
}
```

**Variables - Delete specific images:**
```json
{
  "id": "product-uuid-here",
  "input": {
    "imagesToDelete": ["image-uuid-1", "image-uuid-2"]
  }
}
```

**Variables - Reorder images:**
```json
{
  "id": "product-uuid-here",
  "input": {
    "imageOrder": [
      { "imageId": "image-uuid-1", "newIndex": 0 },
      { "imageId": "image-uuid-2", "newIndex": 1 },
      { "imageId": "image-uuid-3", "newIndex": 2 }
    ]
  }
}
```

**Note:** Requires `Authorization` and `MERCHANT` role + user must be the product owner

---

### 9. Delete Product (حذف منتج) - Merchants Only

```graphql
mutation DeleteProduct($id: ID!) {
  deleteProduct(id: $id)
}
```

**Variables:**
```json
{
  "id": "product-uuid-here"
}
```

**Note:** Requires `Authorization` and `MERCHANT` role + user must be the product owner

---

## HTTP Headers for Protected Operations

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## Operations Summary

| Operation | Type | Protection | Required Role |
|-----------|------|------------|---------------|
| `register` | Mutation | Public | - |
| `login` | Mutation | Public | - |
| `me` | Query | Protected | Any authenticated user |
| `products` | Query | Public | - |
| `product(id)` | Query | Public | - |
| `myProducts` | Query | Protected | MERCHANT |
| `createProduct` | Mutation | Protected | MERCHANT |
| `updateProduct` | Mutation | Protected | MERCHANT (product owner) |
| `deleteProduct` | Mutation | Protected | MERCHANT (product owner) |

---

## Note on Image Uploads

Image uploads are handled via the Image Service using RabbitMQ message patterns, not directly through GraphQL. If you want to add an endpoint for uploading images via GraphQL, you can add a custom mutation using the `graphql-upload` package

## Available Scripts

### Docker Compose Commands

| Command | Description |
|---------|-------------|
| `docker-compose up` | Start all services (PostgreSQL, RabbitMQ, and all microservices) |
| `docker-compose up -d` | Start all services in detached (background) mode |
| `docker-compose up --build` | Rebuild images and start all services |
| `docker-compose down` | Stop and remove all containers |
| `docker-compose logs -f` | Follow logs from all services |
| `docker-compose logs -f api-gateway` | Follow logs from a specific service |

### NPM Scripts (Development Mode)

| Script | Description |
|--------|-------------|
| `npm run docker:up` | Start only PostgreSQL and RabbitMQ containers |
| `npm run docker:down` | Stop infrastructure containers |
| `npm run start:gateway:dev` | Start API Gateway in dev mode (hot-reload) |
| `npm run start:auth:dev` | Start Auth Service in dev mode (hot-reload) |
| `npm run start:product:dev` | Start Product Service in dev mode (hot-reload) |
| `npm run start:image:dev` | Start Image Service in dev mode (hot-reload) |
| `npm run build:all` | Build all services |
| `npm run test` | Run tests |

## Message Patterns

### Request-Response Patterns
- `auth.register` - Register new user
- `auth.login` - User login
- `auth.validate_token` - Validate JWT token
- `auth.get_user` - Get user by ID
- `product.create` - Create product
- `product.update` - Update product
- `product.delete` - Delete product
- `product.get_one` - Get single product
- `product.get_all` - Get all products
- `image.upload` - Upload images
- `image.delete` - Delete images

### Event Patterns
- `user.created` - Emitted when user is created
- `user.logged_in` - Emitted on successful login
- `product.created` - Emitted when product is created
- `product.updated` - Emitted when product is updated
- `images.uploaded` - Emitted when images are uploaded
- `images.deleted` - Emitted when images are deleted

## Security

- JWT-based authentication
- Role-based access control (MERCHANT, CUSTOMER)
- Password hashing with bcrypt
- Request validation with class-validator
- Owner-only product editing

## License

UNLICENSED
