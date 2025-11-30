# Banking System POC

A Proof of Concept (POC) of a simplified banking system demonstrating two-tier transaction processing, card range-based routing, secure PIN authentication, and role-based web interfaces.

## Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React UI  │ ──────> │ System 1    │ ──────> │ System 2    │
│  (Port 5173)│         │  Gateway    │         │ Core Banking│
│             │         │ (Port 8081) │         │ (Port 8082) │
└─────────────┘         └─────────────┘         └─────────────┘
```

## Features

- ✅ Two-tier transaction processing (System 1 → System 2)
- ✅ Card range-based routing (only cards starting with '4' are accepted)
- ✅ Secure PIN authentication using SHA-256 hashing
- ✅ In-memory H2 database for cards and transactions
- ✅ Role-based web interface:
  - **Customer**: View balance, transaction history, and perform top-ups
  - **Super Admin**: Monitor all transactions in the system
- ✅ REST APIs for transaction processing
- ✅ Secure practices: Never store or log plain-text PINs

## Prerequisites

- **JDK 17 or higher** - [Download](https://adoptium.net/)
- **Node.js 18+ and npm/yarn** - [Download](https://nodejs.org/)
- **Maven 3.6+** - Usually comes with IDE or [Download](https://maven.apache.org/)
- **IntelliJ IDEA Community** (recommended) or **VS Code**

## Project Structure

```
banking-system-poc/
├── system1-gateway/          → Spring Boot (Transaction Entry API)
├── system2-corebank/         → Spring Boot (Card Validation & Processing)
└── banking-ui/               → React.js (Customer + Admin Dashboard)
```

## Setup Instructions

### Step 1: Start System 2 (Core Banking)

1. Navigate to System 2 directory:
   ```bash
   cd system2-corebank
   ```

2. Build and run using Maven:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

   Or using your IDE:
   - Open `CoreBankApplication.java`
   - Run the main method

3. System 2 will start on **http://localhost:8082**

4. Verify it's running:
   ```bash
   curl http://localhost:8082/api/transactions
   ```

### Step 2: Start System 1 (Gateway)

1. Open a new terminal and navigate to System 1 directory:
   ```bash
   cd system1-gateway
   ```

2. Build and run using Maven:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

   Or using your IDE:
   - Open `GatewayApplication.java`
   - Run the main method

3. System 1 will start on **http://localhost:8081**

4. Verify it's running:
   ```bash
   curl http://localhost:8081/api/transaction
   ```

### Step 3: Start React UI

1. Open a new terminal and navigate to UI directory:
   ```bash
   cd banking-ui
   ```

2. Install dependencies (if not already done):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. The UI will start on **http://localhost:5173**

## Initial Data

The system is pre-seeded with the following card:

- **Card Number**: `4123456789012345`
- **PIN**: `1234`
- **Balance**: `$1000.00`
- **Customer Name**: `John Doe`

**Note**: The PIN is stored as SHA-256 hash, never in plain text.

## Login Credentials

### Customer Login
- **Username**: `cust1`
- **Password**: `pass`

### Super Admin Login
- **Username**: `admin`
- **Password**: `admin`

## API Endpoints

### System 1 (Gateway) - Port 8081

#### Process Transaction
```http
POST /api/transaction
Content-Type: application/json

{
  "cardNumber": "4123456789012345",
  "pin": "1234",
  "amount": 50.00,
  "type": "withdraw"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SUCCESS",
  "status": "SUCCESS",
  "reason": "Transaction completed",
  "balance": 950.00,
  "transactionId": 1
}
```

### System 2 (Core Banking) - Port 8082

#### Process Transaction (Internal)
```http
POST /api/process
Content-Type: application/json

{
  "cardNumber": "4123456789012345",
  "pin": "1234",
  "amount": 100.00,
  "type": "topup"
}
```

#### Get Transaction History
```http
GET /api/transactions/{cardNumber}
```

#### Get All Transactions (Admin)
```http
GET /api/transactions
```

#### Get Card Details
```http
GET /api/card/{cardNumber}
```

## cURL Examples

### 1. Process a Withdrawal
```bash
curl -X POST http://localhost:8081/api/transaction \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4123456789012345",
    "pin": "1234",
    "amount": 50,
    "type": "withdraw"
  }'
```

### 2. Process a Top-Up
```bash
curl -X POST http://localhost:8081/api/transaction \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4123456789012345",
    "pin": "1234",
    "amount": 100,
    "type": "topup"
  }'
```

### 3. Test Card Range Validation (Should Fail)
```bash
curl -X POST http://localhost:8081/api/transaction \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "5123456789012345",
    "pin": "1234",
    "amount": 50,
    "type": "withdraw"
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "message": "FAILED",
  "status": "FAILED",
  "reason": "Card range not supported. Only cards starting with '4' are accepted."
}
```

### 4. Test Invalid PIN (Should Fail)
```bash
curl -X POST http://localhost:8081/api/transaction \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4123456789012345",
    "pin": "9999",
    "amount": 50,
    "type": "withdraw"
  }'
```

### 5. Get Transaction History
```bash
curl http://localhost:8082/api/transactions/4123456789012345
```

### 6. Get All Transactions (Admin)
```bash
curl http://localhost:8082/api/transactions
```

### 7. Get Card Details
```bash
curl http://localhost:8082/api/card/4123456789012345
```

## Security Features

1. **PIN Hashing**: All PINs are hashed using SHA-256 before storage
2. **No Plain-Text Storage**: PINs are never stored or logged in plain text
3. **Card Range Validation**: Only cards starting with '4' are accepted
4. **Transaction Logging**: All transactions are logged with status and reason

## Testing the System

### Test Scenarios

1. **Valid Withdrawal**
   - Card: `4123456789012345`
   - PIN: `1234`
   - Amount: `50`
   - Expected: Success, balance decreases

2. **Valid Top-Up**
   - Card: `4123456789012345`
   - PIN: `1234`
   - Amount: `100`
   - Expected: Success, balance increases

3. **Invalid Card Range**
   - Card: `5123456789012345` (starts with 5)
   - Expected: Rejected by System 1

4. **Invalid PIN**
   - Card: `4123456789012345`
   - PIN: `9999`
   - Expected: Rejected by System 2

5. **Insufficient Balance**
   - Card: `4123456789012345`
   - PIN: `1234`
   - Amount: `10000` (more than balance)
   - Expected: Rejected by System 2

## Troubleshooting

### Port Already in Use
If port 8081 or 8082 is already in use:
1. Change the port in `application.properties`:
   ```properties
   server.port=8083
   ```
2. Update the corresponding URLs in other services

### CORS Issues
If you encounter CORS errors:
- Ensure both backend services have CORS enabled (already configured)
- Check that the React app is running on port 5173

### System 2 Not Responding
- Ensure System 2 is running before System 1
- Check System 2 logs for errors
- Verify H2 database is initialized

## Development Notes

- **H2 Console**: Available at `http://localhost:8082/h2-console`
  - JDBC URL: `jdbc:h2:mem:bankdb`
  - Username: `sa`
  - Password: (empty)

- **Hot Reload**: 
  - Spring Boot: Use Spring Boot DevTools (optional)
  - React: Vite provides hot module replacement by default

## Next Steps (Future Enhancements)

- [ ] Add JWT authentication
- [ ] Implement proper password hashing (bcrypt instead of SHA-256)
- [ ] Add database persistence (PostgreSQL/MySQL)
- [ ] Add transaction limits and fraud detection
- [ ] Implement proper logging and monitoring
- [ ] Add unit and integration tests
- [ ] Dockerize the applications
- [ ] Add API documentation (Swagger/OpenAPI)

## License

This is a POC project for educational purposes.

